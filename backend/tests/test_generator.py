import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from services.ai_generator import AITestGenerator

@pytest.fixture
def generator():
    gen = AITestGenerator()
    gen.client = None  # Use mock mode
    return gen

@pytest.mark.asyncio
async def test_generate_returns_list(generator):
    with patch("services.ai_generator.get_client") as mock_client:
        mock_supabase = MagicMock()
        mock_supabase.table.return_value.insert.return_value.execute.return_value.data = [
            {"id": "test-id", "title": "Test", "status": "active"}
        ]
        mock_client.return_value = mock_supabase

        results = await generator.generate_from_requirements(
            requirement_text="User should be able to log in",
            project_id="proj-123"
        )
        assert isinstance(results, list)
        assert len(results) > 0

@pytest.mark.asyncio
async def test_mock_scenarios_generated(generator):
    scenarios = generator._mock_scenarios("Test login feature", ["functional"])
    assert len(scenarios) == 1
    assert "title" in scenarios[0]
    assert "steps" in scenarios[0]
