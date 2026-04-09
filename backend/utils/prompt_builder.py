"""Prompt templates for LLM test generation."""
import json
from typing import Any

def build_test_generation_prompt(stage: str, data: Any, extra: Any = None) -> str:
    if stage == "parse":
        return f"""Parse the following software requirement and extract:
1. Core intent / user goal
2. Key entities and actions
3. Acceptance criteria
4. Potential edge cases and boundary conditions
5. Negative scenarios

Requirement:
{data}

Return JSON with: intent, entities, acceptance_criteria, edge_cases, negative_scenarios"""

    elif stage == "scenarios":
        test_types = extra or ["functional"]
        return f"""Generate comprehensive test scenarios for the following parsed requirement.
Create scenarios for these test types: {', '.join(test_types)}

Parsed Requirement:
{json.dumps(data, indent=2)}

Return JSON with a 'scenarios' array. Each scenario must have:
- title: descriptive test name
- description: what the test verifies
- type: one of (functional, edge_case, negative, performance)
- priority: one of (critical, high, medium, low)
- steps: array of {{ action, target, value?, assertion? }}
- confidence: float 0.0-1.0
- tags: array of relevant tags"""

    elif stage == "code":
        framework = extra or "playwright"
        return f"""Generate a complete, executable {framework} test for this scenario.
Return ONLY the code, no explanation.

Scenario:
{json.dumps(data, indent=2)}"""

    return str(data)
