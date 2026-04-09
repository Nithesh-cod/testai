import pytest
from unittest.mock import patch, MagicMock
from services.failure_predictor import FailurePredictor

@pytest.fixture
def predictor():
    pred = FailurePredictor()
    pred.model = None  # Use heuristic fallback
    return pred

def test_heuristic_prediction_range(predictor):
    features = [0.5, 0.3, 0, 30, 7, 0, 5000.0, 0.2]
    prob = predictor._predict(features)
    assert 0.0 <= prob <= 1.0

def test_high_fail_rate_predicts_high_prob(predictor):
    features = [0.9, 0.8, 0, 30, 1, 0, 1000.0, 0.5]
    prob = predictor._predict(features)
    assert prob > 0.5
