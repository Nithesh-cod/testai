"""
Self-Healing Selector Engine
When a test fails due to a missing/changed selector, tries multiple strategies
to produce a healed alternative and logs a healing_event for human review.
"""
import re
from typing import Optional, Dict
from db.supabase_client import get_client


class SelfHealingEngine:

    async def attempt_healing(
        self,
        test_case_id: str,
        original_selector: str,
        page_url: str,
        result_id: str,
        project_id: str,
    ) -> Optional[Dict]:
        healed = self._heal(original_selector)
        if healed:
            await self._log_event(
                test_case_id=test_case_id,
                result_id=result_id,
                project_id=project_id,
                original_selector=original_selector,
                healed_selector=healed["selector"],
                healing_strategy=healed["strategy"],
                confidence_score=healed["confidence"],
            )
        return healed

    # ── strategy dispatcher ────────────────────────────────────────────────────
    def _heal(self, original: str) -> Optional[Dict]:
        # Take only the first selector if comma-separated
        primary = original.split(",")[0].strip()

        # 1. data-testid → prefer that alone
        m = re.search(r'\[data-testid=["\']?([^"\'>\]]+)["\']?\]', primary)
        if m:
            return {
                "selector":   f'[data-testid="{m.group(1)}"]',
                "strategy":   "css",
                "confidence": 0.92,
            }

        # 2. aria-label attribute
        m = re.search(r'\[aria-label=["\']?([^"\'>\]]+)["\']?\]', primary)
        if m:
            return {
                "selector":   f'[aria-label="{m.group(1)}"]',
                "strategy":   "aria",
                "confidence": 0.85,
            }

        # 3. input type  →  more specific role selector
        m = re.search(r'input\[type=["\']?(\w+)["\']?\]', primary)
        if m:
            t = m.group(1)
            role_map = {
                "email":    '[role="textbox"][name*="email"], input[name="email"]',
                "password": 'input[name="password"], input[autocomplete="current-password"]',
                "search":   '[role="searchbox"], input[name="search"]',
                "text":     'input[type="text"]:visible',
                "submit":   'button[type="submit"], [role="button"][type="submit"]',
            }
            healed = role_map.get(t, f'input[type="{t}"]:visible')
            return {"selector": healed, "strategy": "aria", "confidence": 0.80}

        # 4. button type=submit
        if "button[type='submit']" in primary or 'button[type="submit"]' in primary:
            return {
                "selector":   'button[type="submit"], [role="button"]:has-text("Submit")',
                "strategy":   "text",
                "confidence": 0.78,
            }

        # 5. text= selector
        m = re.search(r'text=(["\']?)(.+?)\1$', primary)
        if m:
            txt = m.group(2).strip()
            return {
                "selector":   f':has-text("{txt}")',
                "strategy":   "text",
                "confidence": 0.75,
            }

        # 6. Deep CSS path → shorten to last two segments
        if ">" in primary:
            parts = [p.strip() for p in primary.split(">")]
            simplified = " > ".join(parts[-2:])
            if simplified != primary:
                return {
                    "selector":   simplified,
                    "strategy":   "css",
                    "confidence": 0.70,
                }

        # 7. ID selector → try data-id or name fallback
        m = re.match(r'^#([\w-]+)$', primary)
        if m:
            ident = m.group(1)
            return {
                "selector":   f'[id="{ident}"], [name="{ident}"], [data-id="{ident}"]',
                "strategy":   "css",
                "confidence": 0.72,
            }

        # 8. Class selector → scope to visible element
        m = re.match(r'^\.[\w-]+$', primary)
        if m:
            return {
                "selector":   f'{primary}:visible',
                "strategy":   "css",
                "confidence": 0.65,
            }

        # 9. Generic fallback — wrap in :visible
        return {
            "selector":   f'{primary}:visible',
            "strategy":   "css",
            "confidence": 0.60,
        }

    async def _log_event(self, **kwargs):
        supabase = get_client()
        supabase.table("healing_events").insert({"status": "pending", **kwargs}).execute()
