"""
Train the failure prediction model.
Usage: python train.py [features_csv]
"""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'backend'))

from ml.train_failure_model import train_model

if __name__ == '__main__':
    features = sys.argv[1] if len(sys.argv) > 1 else \
        os.path.join(os.path.dirname(__file__), '..', 'data', 'processed', 'features.csv')
    output = os.path.join(os.path.dirname(__file__), '..', '..', 'backend', 'ml', 'models', 'failure_model.pkl')
    train_model(features, output)
