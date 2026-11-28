import base64
import binascii
import hmac
import os
import re
import tempfile
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

from infer_doodle import infer_image

MAX_BYTES = 10 * 1024 * 1024
MAX_BASE64_LENGTH = ((MAX_BYTES + 2) // 3) * 4
DATA_URL_PATTERN = re.compile(
    r"^data:image/(?:png|jpeg|jpg|webp);base64,([A-Za-z0-9+/]*={0,2})$"
)

app = FastAPI(docs_url=None, redoc_url=None)


class SketchRequest(BaseModel):
    imageDataUrl: str


def require_api_key(authorization: str | None) -> None:
    expected_key = os.environ.get("SKETCH_API_KEY")
    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Sketch inference is not configured.",
        )
    if not authorization or not hmac.compare_digest(
        authorization, f"Bearer {expected_key}"
    ):
        raise HTTPException(status_code=401, detail="Unauthorized.")


def provider_label(model_type: str) -> str:
    if model_type == "custom":
        return "Custom Doodle Model (Trained)"
    if model_type == "ensemble":
        return "Anime2Sketch + Lineart AI"
    return "PyTorch Doodle AI"


@app.get("/health")
def health() -> dict[str, bool]:
    return {"ok": True}


@app.post("/sketch")
def create_sketch(
    payload: SketchRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, str]:
    require_api_key(authorization)

    match = DATA_URL_PATTERN.fullmatch(payload.imageDataUrl)
    if match is None:
        raise HTTPException(
            status_code=400,
            detail="Only PNG, JPG, JPEG, or WEBP images are supported.",
        )

    encoded_image = match.group(1)
    if not encoded_image or len(encoded_image) > MAX_BASE64_LENGTH:
        raise HTTPException(
            status_code=413,
            detail="Image must be 10 MB or less.",
        )

    try:
        image_bytes = base64.b64decode(encoded_image, validate=True)
    except (binascii.Error, ValueError) as error:
        raise HTTPException(
            status_code=400,
            detail="Malformed image data.",
        ) from error

    if len(image_bytes) > MAX_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image must be 10 MB or less.",
        )

    with tempfile.TemporaryDirectory(prefix="doodle-infer-") as temp_dir:
        input_path = Path(temp_dir) / "input"
        output_path = Path(temp_dir) / "output.png"
        input_path.write_bytes(image_bytes)

        _, _, _, model_type, _ = infer_image(
            input_path=input_path,
            output_path=output_path,
            explicit_ckpt=None,
            max_size=1152,
            ink_strength=1.0,
            shading=True,
        )

        sketch_data = base64.b64encode(output_path.read_bytes()).decode("ascii")

    return {
        "sketchDataUrl": f"data:image/png;base64,{sketch_data}",
        "provider": provider_label(model_type),
    }
