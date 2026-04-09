"""CSS/XPath selector utilities for self-healing."""
import re
from typing import Optional

def simplify_css_selector(selector: str) -> str:
    """Remove overly-specific nth-child and positional parts."""
    simplified = re.sub(r':nth-child\(\d+\)', '', selector)
    simplified = re.sub(r'\s+', ' ', simplified).strip()
    return simplified

def css_to_xpath(css: str) -> str:
    """Basic CSS to XPath conversion."""
    if css.startswith('#'):
        return f"//*[@id='{css[1:]}']"
    if css.startswith('.'):
        return f"//*[contains(@class,'{css[1:]}')]"
    return f"//{css}"

def extract_text_from_selector(selector: str) -> Optional[str]:
    """Try to extract visible text from selector for text-based fallback."""
    match = re.search(r'text=["\']?([^"\'>\]]+)["\']?', selector)
    if match:
        return match.group(1)
    match = re.search(r'\[data-testid=["\']?([^"\'>\]]+)["\']?\]', selector)
    if match:
        return match.group(1).replace('-', ' ')
    return None

def generate_robust_selector(tag: str, attrs: dict) -> str:
    """Generate a robust selector from element attributes."""
    if attrs.get("data-testid"):
        return f"[data-testid='{attrs['data-testid']}']"
    if attrs.get("id"):
        return f"#{attrs['id']}"
    if attrs.get("aria-label"):
        return f"[aria-label='{attrs['aria-label']}']"
    if attrs.get("name"):
        return f"{tag}[name='{attrs['name']}']"
    if attrs.get("class"):
        classes = attrs["class"].split()[:2]
        return f"{tag}.{'.'.join(classes)}"
    return tag
