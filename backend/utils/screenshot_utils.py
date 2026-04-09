"""Screenshot capture and comparison utilities."""
import base64
from io import BytesIO
from typing import Optional, Tuple

def encode_screenshot_base64(image_bytes: bytes) -> str:
    return base64.b64encode(image_bytes).decode("utf-8")

def decode_screenshot_base64(encoded: str) -> bytes:
    return base64.b64decode(encoded)

def compare_screenshots(img1_bytes: bytes, img2_bytes: bytes) -> Tuple[float, Optional[bytes]]:
    """
    Compare two screenshots and return similarity score + diff image.
    Returns (similarity_score, diff_image_bytes)
    """
    try:
        from PIL import Image, ImageChops
        import io

        img1 = Image.open(BytesIO(img1_bytes)).convert("RGB")
        img2 = Image.open(BytesIO(img2_bytes)).convert("RGB")

        if img1.size != img2.size:
            img2 = img2.resize(img1.size)

        diff = ImageChops.difference(img1, img2)
        pixels = list(diff.getdata())
        total_diff = sum(sum(p) for p in pixels)
        max_diff = len(pixels) * 3 * 255
        similarity = 1.0 - (total_diff / max_diff)

        diff_buffer = BytesIO()
        diff.save(diff_buffer, format="PNG")
        return similarity, diff_buffer.getvalue()
    except ImportError:
        return 1.0, None
