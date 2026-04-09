"""
Evaluate a trained model.
Usage: python evaluate.py [model_path] [test_data_path]
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from ml.model_evaluator import evaluate_model

if __name__ == '__main__':
    model = sys.argv[1] if len(sys.argv) > 1 else \
        os.path.join(os.path.dirname(__file__), '..', '..', 'backend', 'ml', 'models', 'failure_model.pkl')
    data = sys.argv[2] if len(sys.argv) > 2 else \
        os.path.join(os.path.dirname(__file__), '..', 'data', 'processed', 'features.csv')
    evaluate_model(model, data)
