import pytest
from unittest.mock import patch, MagicMock
from services.self_healer import SelfHealingEngine

@pytest.fixture
def healer():
    return SelfHealingEngine()

@pytest.mark.asyncio
async def test_healing_with_aria_label(healer):
    result = await healer._try_strategy("#old-button[data-label='Submit']", "aria-label")
    assert result is not None
    assert result["strategy"] == "aria-label"

@pytest.mark.asyncio
async def test_healing_logs_event(healer):
    with patch("services.self_healer.get_client") as mock_client:
        mock_supabase = MagicMock()
        mock_supabase.table.return_value.insert.return_value.execute.return_value = MagicMock()
        mock_client.return_value = mock_supabase

        await healer._log_healing_event(
            test_case_id="tc-123",
            result_id="res-456",
            project_id="proj-789",
            original_selector="#old",
            healed_selector="#new",
            healing_strategy="css",
            confidence_score=0.85
        )
        mock_supabase.table.assert_called_with("healing_events")
