import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps
import torch
import torchvision.transforms as transforms

from doodle_model import Anime2SketchGenerator, DoodleGenerator, ensure_checkpoint

BASE_DIR = Path(__file__).resolve().parent
CUSTOM_CHECKPOINT = BASE_DIR / "checkpoints" / "custom" / "netG_A_latest.pth"
ANIME2SKETCH_CHECKPOINT = BASE_DIR / "checkpoints" / "anime2sketch" / "improved.bin"
LINEART_CHECKPOINT = BASE_DIR / "checkpoints" / "lineart" / "sk_model.pth"


def open_rgb(image_path: Path) -> Image.Image:
    """Load an image in RGB, respecting EXIF orientation and white-compositing alpha."""
    img = Image.open(image_path)
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        background = Image.new("RGB", img.size, (255, 255, 255))
        rgba = img.convert("RGBA")
        background.paste(rgba, mask=rgba.split()[3])
        return background
    return img.convert("RGB")


def compute_target_size(orig_w: int, orig_h: int, max_size: int) -> tuple[int, int]:
    """Scale preserving aspect ratio; upscale small captures so fine text and lines resolve cleanly."""
    scale = min(1.0, max_size / float(max(orig_w, orig_h)))
    min_long_side = min(900, max_size)
    if max(orig_w, orig_h) < min_long_side:
        scale = min(max_size / float(max(orig_w, orig_h)), min_long_side / float(max(orig_w, orig_h)))
        scale = min(scale, 2.8)

    target_w = max(32, int(round(orig_w * scale)))
    target_h = max(32, int(round(orig_h * scale)))
    return target_w, target_h


def preprocess_for_detail(rgb_img: Image.Image) -> tuple[Image.Image, np.ndarray, np.ndarray]:
    """Clean compression artifacts and recover dark shadow contrast without blowing bright paper."""
    rgb = np.array(rgb_img)
    h, w = rgb.shape[:2]
    clean_rgb = cv2.bilateralFilter(rgb, d=5, sigmaColor=22, sigmaSpace=22)

    f = clean_rgb.astype(np.float32) / 255.0
    sigma = max(12.0, min(w, h) * 0.04)
    blur_l = cv2.GaussianBlur(f, (0, 0), sigmaX=sigma)
    retinex_ratio = np.clip(f / np.maximum(blur_l, 0.08), 0.0, 1.8) / 1.8
    shadow_lifted = np.clip(f + 0.62 * f * np.power(1.0 - f, 2.0), 0.0, 1.0)

    lum = cv2.cvtColor(clean_rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    dark_mask = np.clip((0.55 - lum) / 0.55, 0.0, 1.0)[..., None]
    enhanced_f = np.clip(shadow_lifted * (1.0 - 0.35 * dark_mask) + retinex_ratio * (0.35 * dark_mask), 0.0, 1.0)

    hsv = cv2.cvtColor((enhanced_f * 255.0).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.22, 0.0, 255.0)
    boosted_rgb = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB)
    return Image.fromarray(boosted_rgb), lum, rgb


def extract_chromatic_lines(rgb: np.ndarray) -> np.ndarray:
    """Extract thin crisp color-opponent boundaries (e.g. painted courts, signs on foliage)."""
    lab = cv2.bilateralFilter(cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32), 5, 18, 18)
    gx_a = cv2.Sobel(lab[:, :, 1], cv2.CV_32F, 1, 0, ksize=3)
    gy_a = cv2.Sobel(lab[:, :, 1], cv2.CV_32F, 0, 1, ksize=3)
    gx_b = cv2.Sobel(lab[:, :, 2], cv2.CV_32F, 1, 0, ksize=3)
    gy_b = cv2.Sobel(lab[:, :, 2], cv2.CV_32F, 0, 1, ksize=3)
    ab_grad = np.sqrt(gx_a * gx_a + gy_a * gy_a + gx_b * gx_b + gy_b * gy_b)

    # Keep only local gradient peaks along color transitions so lines remain thin (~1-2px)
    dilated = cv2.dilate(ab_grad, np.ones((3, 3), dtype=np.uint8))
    peak_mask = (ab_grad >= dilated * 0.88).astype(np.float32)
    thinned = ab_grad * peak_mask
    return 1.0 - np.clip((thinned - 22.0) / 50.0, 0.0, 0.72)


def run_resnet_doodle(
    rgb_img: Image.Image,
    checkpoint_path: Path,
    device: torch.device,
) -> np.ndarray:
    w, h = rgb_img.size
    proc_w = max(16, (w // 4) * 4)
    proc_h = max(16, (h // 4) * 4)
    proc_img = rgb_img.resize((proc_w, proc_h), Image.Resampling.LANCZOS)

    model = DoodleGenerator(input_nc=3, output_nc=1, n_residual_blocks=3)
    state = torch.load(checkpoint_path, map_location=device, weights_only=True)
    if isinstance(state, dict) and "model_state_dict" in state:
        state = state["model_state_dict"]
    model.load_state_dict(state)
    model.to(device)
    model.eval()

    tensor_in = transforms.ToTensor()(proc_img).unsqueeze(0).to(device)
    with torch.inference_mode():
        pred = model(tensor_in).squeeze(0).squeeze(0).detach().cpu().numpy()

    if pred.shape != (h, w):
        pred = cv2.resize(pred, (w, h), interpolation=cv2.INTER_CUBIC)
    return pred


def run_anime2sketch(
    rgb_img: Image.Image,
    checkpoint_path: Path,
    device: torch.device,
) -> np.ndarray:
    w, h = rgb_img.size
    # 8-level U-Net requires height & width divisible by 256; white-pad instead of stretching
    pad_w = ((w + 255) // 256) * 256
    pad_h = ((h + 255) // 256) * 256
    canvas = Image.new("RGB", (pad_w, pad_h), (255, 255, 255))
    canvas.paste(rgb_img, (0, 0))

    model = Anime2SketchGenerator()
    state = torch.load(checkpoint_path, map_location=device, weights_only=True)
    model.load_state_dict(state)
    model.to(device)
    model.eval()

    norm_tf = transforms.Compose(
        [
            transforms.ToTensor(),
            transforms.Normalize((0.5, 0.5, 0.5), (0.5, 0.5, 0.5)),
        ]
    )
    tensor_in = norm_tf(canvas).unsqueeze(0).to(device)
    with torch.inference_mode():
        pred = (model(tensor_in).squeeze(0).squeeze(0).detach().cpu().numpy() + 1.0) / 2.0
    return pred[:h, :w]


def enhance_comic_ink_float(
    pred_01: np.ndarray,
    ink_strength: float = 1.0,
    white_clip: float = 0.945,
    black_clip: float = 0.34,
    gamma: float = 1.85,
) -> np.ndarray:
    """Stretch [0, 1] grayscale line predictions into crisp black strokes on white paper."""
    gray = np.clip(pred_01, 0.0, 1.0).astype(np.float32)
    w_clip = max(0.80, min(0.985, white_clip - 0.02 * (ink_strength - 1.0)))
    b_clip = max(0.05, min(0.55, black_clip + 0.05 * (ink_strength - 1.0)))
    norm = np.clip((gray - b_clip) / (w_clip - b_clip), 0.0, 1.0)
    return np.power(norm, gamma * max(0.6, ink_strength))


def apply_graphite_shading(ink_f: np.ndarray, rgb: np.ndarray) -> np.ndarray:
    """Multiply subtle 45-degree pencil hatching inside deep shadowed recesses only."""
    h, w = rgb.shape[:2]
    smooth_lum = cv2.cvtColor(cv2.bilateralFilter(rgb, 9, 40, 40), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    tone = 1.0 - 0.14 * np.clip((0.42 - smooth_lum) / 0.42, 0.0, 1.0)
    yy, xx = np.mgrid[0:h, 0:w]
    hatch = 0.96 + 0.04 * np.sin((xx + yy) * (2.0 * np.pi / 5.0))
    shading = np.where(smooth_lum < 0.42, tone * hatch, 1.0)
    return np.minimum(ink_f, ink_f * shading)


def finalize_u8(field_01: np.ndarray) -> np.ndarray:
    u8 = np.clip(field_01 * 255.0, 0.0, 255.0).astype(np.uint8)
    u8[u8 > 246] = 255
    return u8


def infer_image(
    input_path: Path,
    output_path: Path,
    explicit_ckpt: str | None,
    max_size: int,
    ink_strength: float,
    shading: bool,
) -> tuple[int, int, str, str, str]:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    img = open_rgb(input_path)
    out_w, out_h = compute_target_size(*img.size, max_size=max_size)
    resized = img.resize((out_w, out_h), Image.Resampling.LANCZOS)
    raw_rgb = np.array(resized)

    if explicit_ckpt:
        ckpt_path = Path(explicit_ckpt).expanduser().resolve()
        if not ckpt_path.is_file():
            raise FileNotFoundError(f"Checkpoint not found: {ckpt_path}")
        raw_pred = run_resnet_doodle(resized, ckpt_path, device)
        ink_f = enhance_comic_ink_float(raw_pred, ink_strength=ink_strength, white_clip=0.962, black_clip=0.34, gamma=1.60)
        model_type = "custom" if ckpt_path == CUSTOM_CHECKPOINT else "pretrained"
        ckpt_label = str(ckpt_path)
    elif CUSTOM_CHECKPOINT.is_file():
        raw_pred = run_resnet_doodle(resized, CUSTOM_CHECKPOINT, device)
        ink_f = enhance_comic_ink_float(raw_pred, ink_strength=ink_strength, white_clip=0.962, black_clip=0.34, gamma=1.60)
        model_type = "custom"
        ckpt_label = str(CUSTOM_CHECKPOINT)
    else:
        a2s_ckpt = ensure_checkpoint(ANIME2SKETCH_CHECKPOINT)
        lineart_ckpt = ensure_checkpoint(LINEART_CHECKPOINT)
        if a2s_ckpt.is_file() and lineart_ckpt.is_file():
            boosted_img, lum, _ = preprocess_for_detail(resized)
            y_a2s = run_anime2sketch(boosted_img, a2s_ckpt, device)
            y_sk = run_resnet_doodle(boosted_img, lineart_ckpt, device)
            chroma_lines = extract_chromatic_lines(raw_rgb)

            # Clean smooth background haze in Anime2Sketch while preserving thin structural lines
            bg_a2s = cv2.GaussianBlur(y_a2s.astype(np.float32), (0, 0), sigmaX=14)
            clean_a2s = 0.76 * np.clip(y_a2s / np.maximum(bg_a2s, 0.65), 0.0, 1.0) + 0.24 * y_a2s

            # Gate ControlNet Lineart: keep bright paper spotless while dark signs/scenes pull crisp detail
            cutoff = np.where(lum < 0.48, 0.90, 0.72)
            sk_strong = np.where(y_sk < cutoff, y_sk, 1.0)

            fused = np.minimum(clean_a2s, 0.14 + 0.86 * sk_strong)
            fused = np.minimum(fused, 0.28 + 0.72 * chroma_lines)
            ink_f = enhance_comic_ink_float(fused, ink_strength=ink_strength, white_clip=0.945, black_clip=0.34, gamma=1.85)
            model_type = "ensemble"
            ckpt_label = f"{a2s_ckpt.name}+{lineart_ckpt.name}"
        elif lineart_ckpt.is_file():
            boosted_img, _, _ = preprocess_for_detail(resized)
            raw_pred = run_resnet_doodle(boosted_img, lineart_ckpt, device)
            ink_f = enhance_comic_ink_float(raw_pred, ink_strength=ink_strength, white_clip=0.962, black_clip=0.34, gamma=1.60)
            model_type = "pretrained"
            ckpt_label = str(lineart_ckpt)
        else:
            raise FileNotFoundError(f"No model checkpoint found under {BASE_DIR / 'checkpoints'}.")

    if shading:
        ink_f = apply_graphite_shading(ink_f, raw_rgb)

    out_img = Image.fromarray(finalize_u8(ink_f), mode="L").convert("RGB")
    output_path.parent.mkdir(parents=True, exist_ok=True)
    out_img.save(output_path, format="PNG", optimize=True)
    return out_w, out_h, device.type, model_type, ckpt_label


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Convert a photo into crisp detailed B&W doodle art locally.")
    parser.add_argument("--input", required=True, help="Path to source photo")
    parser.add_argument("--output", required=True, help="Path to output PNG doodle")
    parser.add_argument("--checkpoint", default=None, help="Optional .pth checkpoint override")
    parser.add_argument("--max-size", type=int, default=1152, help="Maximum width or height (default: 1152)")
    parser.add_argument("--ink-strength", type=float, default=1.0, help="Stroke boldness multiplier (default: 1.0)")
    parser.add_argument("--no-shading", action="store_true", help="Disable subtle graphite recess hatching")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    input_path = Path(args.input).expanduser().resolve()
    output_path = Path(args.output).expanduser().resolve()
    if not input_path.is_file():
        print(json.dumps({"error": f"Input image not found: {input_path}"}), file=sys.stderr)
        return 1

    try:
        width, height, device_type, model_type, ckpt_label = infer_image(
            input_path=input_path,
            output_path=output_path,
            explicit_ckpt=args.checkpoint,
            max_size=args.max_size,
            ink_strength=args.ink_strength,
            shading=not args.no_shading,
        )
        print(
            json.dumps(
                {
                    "ok": True,
                    "modelType": model_type,
                    "checkpoint": ckpt_label,
                    "device": device_type,
                    "width": width,
                    "height": height,
                }
            )
        )
        return 0
    except Exception as exc:
        print(json.dumps({"error": str(exc)}), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
