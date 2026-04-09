"""
AI Test Case Generator
Converts requirements text -> structured executable test cases
Falls back to rich mock generation when OpenAI quota is exceeded or key is missing.
"""
import json
import os
import re
from typing import List, Dict, Any
from db.supabase_client import get_client

try:
    import openai
    _openai_available = True
except ImportError:
    _openai_available = False


def _api_key_valid() -> bool:
    key = os.getenv("OPENAI_API_KEY", "")
    return bool(key) and key != "your-openai-api-key-here" and key.startswith("sk-")


class AITestGenerator:
    def __init__(self):
        self._use_ai = _openai_available and _api_key_valid()
        if self._use_ai:
            self.client = openai.AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        else:
            self.client = None

    async def generate_from_requirements(
        self,
        requirement_text: str,
        project_id: str,
        framework: str = "playwright",
        test_types: List[str] = None
    ):
        """Returns (List[Dict], mode: 'ai'|'demo')"""
        if test_types is None:
            test_types = ["functional", "edge_case", "negative"]

        mode = "demo"
        scenarios = []
        if self._use_ai:
            try:
                parsed = await self._parse_requirement(requirement_text)
                scenarios = await self._generate_scenarios(parsed, test_types)
                mode = "ai"
            except Exception as e:
                err = str(e)
                if "insufficient_quota" in err or "429" in err or "quota" in err.lower():
                    print(f"[AIGenerator] OpenAI quota exceeded — using built-in fallback")
                else:
                    print(f"[AIGenerator] OpenAI error ({err}) — using built-in fallback")
                scenarios = self._mock_scenarios(requirement_text, test_types)
        else:
            scenarios = self._mock_scenarios(requirement_text, test_types)

        test_cases = []
        for scenario in scenarios:
            if self._use_ai and self.client:
                try:
                    code = await self._generate_code(scenario, framework)
                except Exception:
                    code = self._mock_code(scenario, framework)
            else:
                code = self._mock_code(scenario, framework)

            test_cases.append({
                "project_id": project_id,
                "title": scenario.get("title", "Generated Test"),
                "description": scenario.get("description", ""),
                "type": scenario.get("type", "functional"),
                "priority": scenario.get("priority", "medium"),
                "framework": framework,
                "steps": scenario.get("steps", []),
                "generated_code": code,
                "ai_confidence": scenario.get("confidence", 0.85),
                "tags": scenario.get("tags", []),
                "status": "active",
                "created_by": "ai"
            })

        # Map any type values that the DB constraint may not yet include
        _DB_TYPE_MAP = {
            "edge_case": "edge_case",
            "negative": "negative",
        }
        _DB_VALID_TYPES = {"functional", "e2e", "unit", "api", "visual", "performance", "edge_case", "negative"}

        supabase = get_client()
        records = []
        for tc in test_cases:
            if tc.get("type") not in _DB_VALID_TYPES:
                tc["type"] = "functional"
            try:
                result = supabase.table("test_cases").insert(tc).execute()
                if result.data:
                    records.append(result.data[0])
            except Exception as e:
                # If DB still has old constraint, fall back to functional
                if "check constraint" in str(e).lower():
                    tc["type"] = "functional"
                    result = supabase.table("test_cases").insert(tc).execute()
                    if result.data:
                        records.append(result.data[0])
                else:
                    raise

        return records, mode

    # ─── OpenAI helpers ──────────────────────────────────────────────────────

    async def _parse_requirement(self, text: str) -> Dict:
        response = await self.client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "You are a senior QA engineer. Parse the given requirement and return JSON with fields: intent, entities, acceptance_criteria, edge_cases."},
                {"role": "user", "content": f"Parse this requirement:\n{text}"}
            ],
            response_format={"type": "json_object"}
        )
        return json.loads(response.choices[0].message.content)

    async def _generate_scenarios(self, parsed: Dict, types: List[str]) -> List[Dict]:
        response = await self.client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "Generate comprehensive test scenarios as JSON with a 'scenarios' array. Each scenario has: title, description, type, priority, steps (array of {action, target, value, assertion}), confidence, tags."},
                {"role": "user", "content": f"Generate {types} test scenarios for:\n{json.dumps(parsed)}"}
            ],
            response_format={"type": "json_object"}
        )
        data = json.loads(response.choices[0].message.content)
        return data.get("scenarios", [])

    async def _generate_code(self, scenario: Dict, framework: str) -> str:
        response = await self.client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": f"Generate {framework} test code. Return only the code."},
                {"role": "user", "content": f"Generate test code for:\n{json.dumps(scenario)}"}
            ]
        )
        return response.choices[0].message.content

    # ─── Rich mock fallback ───────────────────────────────────────────────────

    def _mock_scenarios(self, text: str, types: List[str]) -> List[Dict]:
        """Generate realistic mock scenarios by analysing the requirement text."""
        text_lower = text.lower()
        title_hint = re.sub(r'\s+', ' ', text.strip())[:60]

        # Detect common UI patterns from requirement text
        has_login = any(w in text_lower for w in ['login', 'sign in', 'authenticate', 'credentials', 'password'])
        has_form = any(w in text_lower for w in ['form', 'submit', 'input', 'field', 'fill'])
        has_nav = any(w in text_lower for w in ['navigate', 'page', 'route', 'link', 'redirect'])
        has_search = any(w in text_lower for w in ['search', 'filter', 'query', 'find'])
        has_crud = any(w in text_lower for w in ['create', 'add', 'delete', 'update', 'edit', 'save'])
        has_display = any(w in text_lower for w in ['display', 'show', 'render', 'list', 'view', 'visible'])

        scenarios = []

        if has_login:
            scenarios += [
                {
                    "title": "Valid user login with correct credentials",
                    "description": "Verify that a registered user can successfully log in with valid email and password",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "navigate", "target": "/login"},
                        {"action": "fill", "target": "[data-testid='email'], input[type='email']", "value": "testuser@example.com"},
                        {"action": "fill", "target": "[data-testid='password'], input[type='password']", "value": "ValidPass123!"},
                        {"action": "click", "target": "[data-testid='submit-btn'], button[type='submit']"},
                        {"action": "assert", "target": "url", "assertion": "contains /dashboard"}
                    ],
                    "confidence": 0.92,
                    "tags": ["auth", "login", "smoke"]
                },
                {
                    "title": "Login fails with incorrect password",
                    "description": "Verify that login is rejected when the password is incorrect",
                    "type": "negative",
                    "priority": "high",
                    "steps": [
                        {"action": "navigate", "target": "/login"},
                        {"action": "fill", "target": "input[type='email']", "value": "testuser@example.com"},
                        {"action": "fill", "target": "input[type='password']", "value": "WrongPassword!"},
                        {"action": "click", "target": "button[type='submit']"},
                        {"action": "assert", "target": ".error-message, [role='alert']", "assertion": "visible"}
                    ],
                    "confidence": 0.90,
                    "tags": ["auth", "negative", "security"]
                },
                {
                    "title": "Login form validates empty fields",
                    "description": "Verify that the login form shows validation errors when submitted empty",
                    "type": "edge_case",
                    "priority": "medium",
                    "steps": [
                        {"action": "navigate", "target": "/login"},
                        {"action": "click", "target": "button[type='submit']"},
                        {"action": "assert", "target": "input[type='email']:invalid, .field-error", "assertion": "visible"}
                    ],
                    "confidence": 0.88,
                    "tags": ["auth", "validation", "edge-case"]
                },
            ]

        if has_form:
            scenarios += [
                {
                    "title": "Form submits successfully with valid data",
                    "description": "Verify that the form accepts and submits all valid required fields",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "fill", "target": "input[name='name'], #name", "value": "Test User"},
                        {"action": "fill", "target": "input[name='email'], #email", "value": "test@example.com"},
                        {"action": "click", "target": "button[type='submit']"},
                        {"action": "assert", "target": ".success-message, [role='status']", "assertion": "visible"}
                    ],
                    "confidence": 0.89,
                    "tags": ["form", "submit", "functional"]
                },
                {
                    "title": "Form rejects invalid email format",
                    "description": "Verify that the email field rejects malformed email addresses",
                    "type": "negative",
                    "priority": "medium",
                    "steps": [
                        {"action": "fill", "target": "input[type='email']", "value": "not-an-email"},
                        {"action": "click", "target": "button[type='submit']"},
                        {"action": "assert", "target": "input[type='email']:invalid", "assertion": "present"}
                    ],
                    "confidence": 0.86,
                    "tags": ["form", "validation", "negative"]
                },
            ]

        if has_search:
            scenarios += [
                {
                    "title": "Search returns relevant results for valid query",
                    "description": "Verify that typing a query in the search field returns matching results",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "fill", "target": "input[type='search'], [placeholder*='Search']", "value": "test query"},
                        {"action": "press", "target": "input[type='search']", "value": "Enter"},
                        {"action": "assert", "target": ".search-results, [data-testid='results']", "assertion": "visible"}
                    ],
                    "confidence": 0.87,
                    "tags": ["search", "functional"]
                },
                {
                    "title": "Search shows no results for unmatched query",
                    "description": "Verify that the search shows an empty state for a query with no matches",
                    "type": "edge_case",
                    "priority": "low",
                    "steps": [
                        {"action": "fill", "target": "input[type='search']", "value": "zzznomatch999"},
                        {"action": "press", "target": "input[type='search']", "value": "Enter"},
                        {"action": "assert", "target": ".no-results, [data-testid='empty-state']", "assertion": "visible"}
                    ],
                    "confidence": 0.84,
                    "tags": ["search", "edge-case", "empty-state"]
                },
            ]

        if has_crud:
            scenarios += [
                {
                    "title": "Create new item successfully",
                    "description": "Verify that a new record can be created through the UI",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "click", "target": "[data-testid='create-btn'], button:has-text('New'), button:has-text('Add')"},
                        {"action": "fill", "target": "input[name='title'], input[name='name']", "value": "New Test Item"},
                        {"action": "click", "target": "button[type='submit'], [data-testid='save-btn']"},
                        {"action": "assert", "target": "text=New Test Item", "assertion": "visible"}
                    ],
                    "confidence": 0.88,
                    "tags": ["crud", "create", "functional"]
                },
                {
                    "title": "Delete item removes it from the list",
                    "description": "Verify that deleting an item removes it from the displayed list",
                    "type": "functional",
                    "priority": "medium",
                    "steps": [
                        {"action": "click", "target": "[data-testid='delete-btn']:first, button:has-text('Delete'):first"},
                        {"action": "click", "target": "[data-testid='confirm-delete'], button:has-text('Confirm')"},
                        {"action": "assert", "target": ".empty-state, text=No items", "assertion": "visible"}
                    ],
                    "confidence": 0.85,
                    "tags": ["crud", "delete", "functional"]
                },
            ]

        if has_display or has_nav:
            scenarios += [
                {
                    "title": "Page loads and renders key content",
                    "description": "Verify that the page loads without errors and displays expected elements",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "navigate", "target": "/"},
                        {"action": "assert", "target": "h1, [data-testid='page-title']", "assertion": "visible"},
                        {"action": "assert", "target": "nav, header", "assertion": "visible"}
                    ],
                    "confidence": 0.95,
                    "tags": ["smoke", "render", "functional"]
                },
            ]

        # Always add at least one generic scenario
        if not scenarios:
            scenarios = [
                {
                    "title": f"Functional test: {title_hint}",
                    "description": f"Verify the core behaviour described in: {text[:100]}",
                    "type": "functional",
                    "priority": "high",
                    "steps": [
                        {"action": "navigate", "target": "/"},
                        {"action": "assert", "target": "body", "assertion": "visible"},
                        {"action": "assert", "target": "h1, main", "assertion": "visible"}
                    ],
                    "confidence": 0.80,
                    "tags": ["auto-generated", "functional"]
                },
                {
                    "title": f"Edge case: {title_hint} with boundary values",
                    "description": "Verify behaviour at input boundaries and edge conditions",
                    "type": "edge_case",
                    "priority": "medium",
                    "steps": [
                        {"action": "navigate", "target": "/"},
                        {"action": "assert", "target": "body", "assertion": "visible"}
                    ],
                    "confidence": 0.75,
                    "tags": ["auto-generated", "edge-case"]
                },
            ]

        # Filter to requested types
        requested = set(types)
        filtered = [s for s in scenarios if s["type"] in requested]
        return filtered if filtered else scenarios

    def _mock_code(self, scenario: Dict, framework: str) -> str:
        title = scenario.get("title", "Generated Test")
        steps = scenario.get("steps", [])

        if framework == "playwright":
            lines = [
                "import { test, expect } from '@playwright/test';",
                "",
                f"test('{title}', async ({{ page }}) => {{",
            ]
            for step in steps:
                action = step.get("action", "")
                target = step.get("target", "body")
                value = step.get("value", "")
                assertion = step.get("assertion", "visible")

                if action == "navigate":
                    lines.append(f"  await page.goto('{target}');")
                elif action == "fill":
                    lines.append(f"  await page.locator('{target}').fill('{value}');")
                elif action == "click":
                    lines.append(f"  await page.locator('{target}').click();")
                elif action == "press":
                    lines.append(f"  await page.locator('{target}').press('{value}');")
                elif action == "assert":
                    if assertion == "visible":
                        lines.append(f"  await expect(page.locator('{target}')).toBeVisible();")
                    elif assertion == "present":
                        lines.append(f"  await expect(page.locator('{target}')).toHaveCount(1);")
                    elif "contains" in assertion:
                        val = assertion.split("contains ")[-1]
                        lines.append(f"  await expect(page).toHaveURL(/{val}/);")
            lines.append("});")
            return "\n".join(lines)

        elif framework == "cypress":
            lines = [f"describe('{title}', () => {{", f"  it('should pass', () => {{"]
            for step in steps:
                action = step.get("action", "")
                target = step.get("target", "body")
                value = step.get("value", "")
                assertion = step.get("assertion", "visible")
                if action == "navigate":
                    lines.append(f"    cy.visit('{target}');")
                elif action == "fill":
                    lines.append(f"    cy.get('{target}').type('{value}');")
                elif action == "click":
                    lines.append(f"    cy.get('{target}').click();")
                elif action == "assert":
                    lines.append(f"    cy.get('{target}').should('be.visible');")
            lines += ["  });", "});"]
            return "\n".join(lines)

        elif framework == "jest":
            lines = [
                "const { Builder, By, until } = require('selenium-webdriver');",
                "",
                f"describe('{title}', () => {{",
                "  let driver;",
                "  beforeAll(async () => { driver = await new Builder().forBrowser('chrome').build(); });",
                "  afterAll(async () => { await driver.quit(); });",
                "",
                "  test('should pass', async () => {",
            ]
            for step in steps:
                action = step.get("action", "")
                target = step.get("target", "body")
                value = step.get("value", "")
                if action == "navigate":
                    lines.append(f"    await driver.get('http://localhost:3000{target}');")
                elif action == "fill":
                    lines.append(f"    const el = await driver.findElement(By.css('{target}')); await el.sendKeys('{value}');")
                elif action == "click":
                    lines.append(f"    await driver.findElement(By.css('{target}')).click();")
                elif action == "assert":
                    lines.append(f"    const el = await driver.findElement(By.css('{target}')); expect(await el.isDisplayed()).toBe(true);")
            lines += ["  });", "});"]
            return "\n".join(lines)

        return f"// Generated test for {framework}\n// {title}"
