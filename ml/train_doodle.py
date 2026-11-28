"""Local fine-tuning / training script for DoodleGenerator.

Place paired training images with matching filename stems in:
  ml/dataset/photos/<name>.jpg (or .png/.webp)
  ml/dataset/doodles/<name>.png (black ink doodle on white background)

Then run:
  python ml/train_doodle.py --epochs 20
"""

import argparse
import random
import time
from pathlib import Path

from PIL import Image, ImageOps
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader, Dataset
import torchvision.transforms.functional as TF

from doodle_model import DoodleGenerator, ensure_checkpoint

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_PHOTOS_DIR = BASE_DIR / "dataset" / "photos"
DEFAULT_DOODLES_DIR = BASE_DIR / "dataset" / "doodles"
DEFAULT_PRETRAINED = BASE_DIR / "checkpoints" / "lineart" / "sk_model.pth"
DEFAULT_OUTPUT_CKPT = BASE_DIR / "checkpoints" / "custom" / "netG_A_latest.pth"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}


class PairedDoodleDataset(Dataset[tuple[torch.Tensor, torch.Tensor]]):
    """Dataset of paired (photo, doodle) images matched by filename stem."""

    def __init__(self, photos_dir: Path, doodles_dir: Path, image_size: int, augment: bool = True):
        if not photos_dir.is_dir():
            raise FileNotFoundError(f"Photos directory not found: {photos_dir}")
        if not doodles_dir.is_dir():
            raise FileNotFoundError(f"Doodles directory not found: {doodles_dir}")

        doodle_by_stem = {
            p.stem: p for p in sorted(doodles_dir.iterdir()) if p.is_file() and p.suffix.lower() in IMAGE_EXTS
        }
        self.pairs: list[tuple[Path, Path]] = []
        for photo_path in sorted(photos_dir.iterdir()):
            if photo_path.is_file() and photo_path.suffix.lower() in IMAGE_EXTS:
                doodle_path = doodle_by_stem.get(photo_path.stem)
                if doodle_path is not None:
                    self.pairs.append((photo_path, doodle_path))

        if not self.pairs:
            raise ValueError(
                f"No matching photo/doodle pairs found between {photos_dir} and {doodles_dir}. "
                "Give matching filename stems (e.g. sample01.jpg and sample01.png)."
            )

        # Model downsamples 2x twice; spatial size must be divisible by 4
        self.image_size = max(64, (image_size // 4) * 4)
        self.augment = augment

    def __len__(self) -> int:
        return len(self.pairs)

    def __getitem__(self, idx: int) -> tuple[torch.Tensor, torch.Tensor]:
        photo_path, doodle_path = self.pairs[idx]

        photo = ImageOps.exif_transpose(Image.open(photo_path)).convert("RGB")
        doodle = ImageOps.exif_transpose(Image.open(doodle_path)).convert("L")

        target_hw = [self.image_size, self.image_size]
        photo = TF.resize(photo, target_hw, interpolation=TF.InterpolationMode.BICUBIC)
        doodle = TF.resize(doodle, target_hw, interpolation=TF.InterpolationMode.BICUBIC)

        if self.augment:
            if random.random() < 0.5:
                photo = TF.hflip(photo)
                doodle = TF.hflip(doodle)
            # Mild color/exposure jitter on input photo improves generalization across lighting
            brightness = random.uniform(0.90, 1.10)
            contrast = random.uniform(0.90, 1.12)
            photo = TF.adjust_brightness(photo, brightness)
            photo = TF.adjust_contrast(photo, contrast)

        return TF.to_tensor(photo), TF.to_tensor(doodle)


def compute_sobel_gradients(img: torch.Tensor) -> torch.Tensor:
    kx = torch.tensor([[-1.0, 0.0, 1.0], [-2.0, 0.0, 2.0], [-1.0, 0.0, 1.0]], device=img.device).view(1, 1, 3, 3)
    ky = torch.tensor([[-1.0, -2.0, -1.0], [0.0, 0.0, 0.0], [1.0, 2.0, 1.0]], device=img.device).view(1, 1, 3, 3)
    gx = F.conv2d(img, kx, padding=1)
    gy = F.conv2d(img, ky, padding=1)
    return torch.cat([gx, gy], dim=1)


def ink_aware_loss(pred: torch.Tensor, target: torch.Tensor) -> torch.Tensor:
    """Weighted L1 + Sobel gradient loss so sparse black strokes aren't averaged to white."""
    # Up-weight dark ink pixels (target near 0) relative to white background (target near 1)
    ink_weight = 1.0 + 4.0 * (1.0 - target)
    pixel_loss = (torch.abs(pred - target) * ink_weight).mean()
    grad_loss = F.l1_loss(compute_sobel_gradients(pred), compute_sobel_gradients(target))
    return pixel_loss + 0.5 * grad_loss


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Train or fine-tune the local PyTorch DoodleGenerator model.")
    parser.add_argument("--photos-dir", type=Path, default=DEFAULT_PHOTOS_DIR, help="Directory of input photos")
    parser.add_argument("--doodles-dir", type=Path, default=DEFAULT_DOODLES_DIR, help="Directory of target B&W doodles")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT_CKPT, help="Where to save trained .pth checkpoint")
    parser.add_argument("--resume", type=Path, default=DEFAULT_PRETRAINED, help="Checkpoint to fine-tune from")
    parser.add_argument("--from-scratch", action="store_true", help="Initialize random weights instead of --resume")
    parser.add_argument("--epochs", type=int, default=20, help="Number of training epochs (default: 20)")
    parser.add_argument("--batch-size", type=int, default=2, help="Training batch size (default: 2)")
    parser.add_argument("--lr", type=float, default=1e-4, help="AdamW learning rate (default: 1e-4)")
    parser.add_argument("--size", type=int, default=384, help="Square training resolution (default: 384)")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    dataset = PairedDoodleDataset(args.photos_dir, args.doodles_dir, image_size=args.size, augment=True)
    batch_size = min(args.batch_size, len(dataset))
    loader = DataLoader(dataset, batch_size=batch_size, shuffle=True, drop_last=False)

    model: nn.Module = DoodleGenerator(input_nc=3, output_nc=1, n_residual_blocks=3).to(device)
    if not args.from_scratch:
        resume_path = ensure_checkpoint(args.resume.expanduser().resolve())
        if not resume_path.is_file():
            raise FileNotFoundError(f"Resume checkpoint not found: {resume_path}")
        state = torch.load(resume_path, map_location=device, weights_only=True)
        if isinstance(state, dict) and "model_state_dict" in state:
            state = state["model_state_dict"]
        model.load_state_dict(state)
        print(f"Fine-tuning from: {resume_path}")
    else:
        print("Training DoodleGenerator from scratch.")

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=max(1, args.epochs))

    out_path = args.output.expanduser().resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)
    best_loss = float("inf")

    print(
        f"Dataset: {len(dataset)} pairs | Device: {device.type} | Size: {dataset.image_size}x{dataset.image_size} | "
        f"Epochs: {args.epochs} | Batch: {batch_size}"
    )

    for epoch in range(1, args.epochs + 1):
        t0 = time.perf_counter()
        model.train()
        total_loss = 0.0
        steps = 0

        for photos, doodles in loader:
            photos = photos.to(device)
            doodles = doodles.to(device)

            optimizer.zero_grad(set_to_none=True)
            preds = model(photos)
            loss = ink_aware_loss(preds, doodles)
            loss.backward()
            optimizer.step()

            total_loss += float(loss.item())
            steps += 1

        scheduler.step()
        avg_loss = total_loss / max(1, steps)
        elapsed = time.perf_counter() - t0
        lr_now = optimizer.param_groups[0]["lr"]
        print(f"Epoch {epoch:03d}/{args.epochs:03d} | loss={avg_loss:.4f} | lr={lr_now:.2e} | {elapsed:.2f}s")

        if avg_loss <= best_loss:
            best_loss = avg_loss
            torch.save(model.state_dict(), out_path)

    print(f"Saved best checkpoint ({best_loss:.4f} loss) to: {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
