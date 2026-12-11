# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = [
#   "rembg[cpu]>=2.0.60",
#   "huggingface_hub>=0.24",
#   "numpy",
#   "pillow",
# ]
# ///
"""
Builds the hero portrait assets from one photo, entirely on your machine.

    uv run scripts/portrait.py path/to/photo.jpg

Writes to public/:
  me.png        cut-out portrait with a transparent background (shown by next/image)
  me-gl.webp    the same cut-out, compressed, used as the WebGL colour texture
  me-depth.png  depth map of the cut-out (white = nearer), drives the 2.5D effect

Steps: background removal (rembg, ISNet), edge clean-up so no backdrop tint remains in
soft edges like hair, trim, then monocular depth estimation (Depth Anything V2 Small).
Models download once into the usual caches (~/.u2net and ~/.cache/huggingface).
Use a chest-up photo with even light; a plain background gives the cleanest edges.
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download
from PIL import Image, ImageFilter
from rembg import new_session, remove

OUT = Path(__file__).resolve().parent.parent / "public"
HEADROOM_PX = 24  # space kept above the hair when trimming


def cut_out(photo: Image.Image) -> Image.Image:
    session = new_session("isnet-general-use")
    return remove(
        photo,
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=240,
        alpha_matting_background_threshold=12,
        alpha_matting_erode_size=8,
        post_process_mask=True,
    ).convert("RGBA")


def decontaminate(cut: Image.Image) -> Image.Image:
    """Replace the colour of semi-transparent edge pixels with nearby solid foreground colour."""
    rgba = np.asarray(cut).astype(np.float32) / 255.0
    rgb, alpha = rgba[..., :3], rgba[..., 3:4]
    solid = (alpha > 0.97).astype(np.float32)
    radius = 6
    blur = lambda a: np.asarray(Image.fromarray(np.uint8(np.clip(a * 255, 0, 255))).filter(ImageFilter.GaussianBlur(radius))).astype(np.float32) / 255.0
    blur_rgb = blur(rgb * solid)
    blur_w = blur(solid[..., 0])[..., None]
    estimate = np.where(blur_w > 0.02, blur_rgb / np.maximum(blur_w, 1e-4), rgb)
    edge = (alpha > 0) & (alpha < 0.97)
    rgb = np.where(edge, estimate, rgb)
    alpha = np.where(alpha < 0.04, 0.0, alpha)
    return Image.fromarray(np.uint8(np.clip(np.concatenate([rgb, alpha], -1) * 255, 0, 255)), "RGBA")


def estimate_depth(photo: Image.Image) -> np.ndarray:
    """Relative depth (larger = nearer) at the photo's resolution, from Depth Anything V2 Small."""
    model = hf_hub_download("onnx-community/depth-anything-v2-small", "onnx/model.onnx")
    session = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    # Keep the aspect ratio, short side 518, both sides multiples of 14 (the model's patch size).
    scale = 518 / min(photo.size)
    w = max(14, round(photo.width * scale / 14) * 14)
    h = max(14, round(photo.height * scale / 14) * 14)
    x = np.asarray(photo.convert("RGB").resize((w, h), Image.BICUBIC)).astype(np.float32) / 255.0
    x = (x - np.array([0.485, 0.456, 0.406])) / np.array([0.229, 0.224, 0.225])
    x = x.transpose(2, 0, 1)[None].astype(np.float32)
    depth = session.run(None, {"pixel_values": x})[0][0]
    return np.asarray(Image.fromarray(depth.astype(np.float32)).resize(photo.size, Image.BICUBIC))


def blur(a: np.ndarray, radius: int) -> np.ndarray:
    """Approximate Gaussian blur on a float array: three box-blur passes per axis."""
    out = a.astype(np.float64)
    for axis in (0, 1):
        for _ in range(3):
            pad = [(0, 0), (0, 0)]
            pad[axis] = (radius + 1, radius)
            c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis)
            hi = np.take(c, range(2 * radius + 1, c.shape[axis]), axis=axis)
            lo = np.take(c, range(0, c.shape[axis] - 2 * radius - 1), axis=axis)
            out = (hi - lo) / (2 * radius + 1)
    return out.astype(np.float32)


def depth_map(depth: np.ndarray, alpha: np.ndarray) -> Image.Image:
    """Normalise depth over the subject, extend it smoothly past the edges, and soften it."""
    subject = alpha > 0.5
    lo, hi = np.percentile(depth[subject], [2, 98])
    d = np.clip((depth - lo) / max(hi - lo, 1e-6), 0, 1)
    # Outside the subject, use a blurred copy of the subject's own depth so the edges don't
    # form a cliff (a cliff makes the parallax tear at the silhouette).
    weight = subject.astype(np.float32)
    spread = blur(d * weight, 14) / np.maximum(blur(weight, 14), 1e-4)
    d = np.where(subject, d, np.clip(spread, 0, 1))
    d = blur(d, 2)
    return Image.fromarray(np.uint8(np.clip(d, 0, 1) * 255), "L")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("usage: uv run scripts/portrait.py path/to/photo.jpg")
    photo = Image.open(sys.argv[1]).convert("RGB")
    print("photo:", photo.size)

    cut = decontaminate(cut_out(photo))
    depth = estimate_depth(photo)

    # Trim above the hair; keep the full width and the straight bottom edge.
    top = max(0, cut.getchannel("A").getbbox()[1] - HEADROOM_PX)
    cut = cut.crop((0, top, cut.width, cut.height))
    depth = depth[top:, :]
    alpha = np.asarray(cut.getchannel("A")).astype(np.float32) / 255.0

    OUT.mkdir(exist_ok=True)
    cut.save(OUT / "me.png", optimize=True)
    cut.save(OUT / "me-gl.webp", quality=88, method=6)
    depth_map(depth, alpha).save(OUT / "me-depth.png", optimize=True)
    for name in ("me.png", "me-gl.webp", "me-depth.png"):
        print(f"wrote public/{name} ({(OUT / name).stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
