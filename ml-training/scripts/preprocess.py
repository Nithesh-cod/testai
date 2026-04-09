"""
Preprocessing script: raw test execution CSV → cleaned feature dataset.
Usage: python preprocess.py [input_csv]
"""
import pandas as pd
import numpy as np
import os, sys

RAW_DIR = os.path.join(os.path.dirname(__file__), '..', 'data', 'raw')
PROCESSED_DIR = os.path.join(os.path.dirname(__file__), '..', 'data', 'processed')

def preprocess(input_file: str, output_file: str = None):
    os.makedirs(PROCESSED_DIR, exist_ok=True)
    df = pd.read_csv(input_file)
    print(f"Loaded {len(df)} rows from {input_file}")

    required = ['test_case_id', 'status', 'duration_ms', 'executed_at']
    missing = [c for c in required if c not in df.columns]
    if missing:
        raise ValueError(f"Missing columns: {missing}")

    df['executed_at'] = pd.to_datetime(df['executed_at'])
    df = df.sort_values(['test_case_id', 'executed_at'])

    features = []
    for test_id, group in df.groupby('test_case_id'):
        total  = len(group)
        passes = int((group['status'] == 'passed').sum())
        fails  = int((group['status'] == 'failed').sum())
        flakys = int((group['status'] == 'flaky').sum())

        fail_rate  = fails  / max(total, 1)
        flakiness  = (fails + flakys) / max(total, 1)

        durations = group['duration_ms'].dropna()
        avg_dur = float(durations.mean()) if len(durations) > 0 else 0.0

        retry_freq = 0.0
        if 'retry_count' in group.columns:
            retry_freq = float(group['retry_count'].fillna(0).mean())

        last_fail_rows = group[group['status'] == 'failed']
        if len(last_fail_rows) > 0:
            days_since = (pd.Timestamp.now() - last_fail_rows['executed_at'].iloc[-1]).days
        else:
            days_since = 999

        last_status = group['status'].iloc[-1]
        will_fail = 1 if last_status in ('failed', 'flaky') else 0

        features.append({
            'test_case_id': test_id,
            'historical_fail_rate': round(fail_rate, 4),
            'flakiness_score': round(flakiness, 4),
            'code_change_delta': 0,
            'test_age_days': 30,
            'days_since_last_failure': min(days_since, 999),
            'dependency_count': 0,
            'avg_duration_ms': round(avg_dur, 2),
            'retry_frequency': round(retry_freq, 4),
            'will_fail': will_fail,
        })

    out = pd.DataFrame(features)
    out_path = output_file or os.path.join(PROCESSED_DIR, 'features.csv')
    out.to_csv(out_path, index=False)
    print(f"Saved {len(out)} feature rows to {out_path}")
    return out

if __name__ == '__main__':
    inp = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAW_DIR, 'test_results.csv')
    preprocess(inp)
