"""
Flaky Test Detector
Uses statistical analysis of historical test_results rows.
"""
import pandas as pd
import numpy as np
from typing import List, Dict
from db.supabase_client import get_client


class FlakyTestDetector:

    async def analyze_project(self, project_id: str) -> List[Dict]:
        supabase = get_client()

        runs = supabase.table("test_runs").select("id").eq("project_id", project_id).execute()
        if not runs.data:
            return []

        run_ids = [r["id"] for r in runs.data]
        results = (supabase.table("test_results")
                   .select("test_case_id, status, duration_ms, retry_count, executed_at")
                   .in_("run_id", run_ids)
                   .execute())

        if not results.data:
            return []

        df = pd.DataFrame(results.data)
        analyses = []

        for test_id, group in df.groupby("test_case_id"):
            analysis = self._analyze_test(str(test_id), group)
            analyses.append(analysis)

            # Upsert: update if exists, insert if not
            existing = (supabase.table("flaky_test_analysis")
                        .select("id")
                        .eq("test_case_id", test_id)
                        .execute())

            row = {**analysis, "project_id": project_id, "last_analyzed": "now()"}

            if existing.data:
                (supabase.table("flaky_test_analysis")
                 .update(row)
                 .eq("test_case_id", test_id)
                 .execute())
            else:
                supabase.table("flaky_test_analysis").insert(row).execute()

        return sorted(analyses, key=lambda x: x["flakiness_score"], reverse=True)

    def _analyze_test(self, test_id: str, group: pd.DataFrame) -> Dict:
        total  = len(group)
        passed = int((group["status"] == "passed").sum())
        failed = int((group["status"] == "failed").sum())
        flaky  = int((group["status"] == "flaky").sum())

        inconsistency = (flaky + (failed if passed > 0 else 0)) / max(total, 1)

        variance_factor = 0.0
        avg_dur = 0.0
        std_dev = 0.0
        if total > 2 and "duration_ms" in group.columns:
            durations = group["duration_ms"].dropna()
            if len(durations) > 1:
                std_dev = float(durations.std())
                avg_dur = float(durations.mean())
                variance_factor = min(std_dev / max(avg_dur, 1), 1.0) * 0.2

        retry_factor = 0.0
        if "retry_count" in group.columns:
            retry_factor = min(float(group["retry_count"].mean()), 1.0) / 3.0 * 0.2

        flakiness_score = min(inconsistency + variance_factor + retry_factor, 1.0)

        return {
            "test_case_id":    test_id,
            "flakiness_score": round(flakiness_score, 4),
            "total_runs":      total,
            "pass_count":      passed,
            "fail_count":      failed,
            "flaky_count":     flaky,
            "avg_duration_ms": int(avg_dur),
            "std_dev_ms":      round(std_dev, 2),
            "root_cause":      self._infer_root_cause(flakiness_score, variance_factor, retry_factor),
            "root_cause_tags": self._get_tags(flakiness_score, variance_factor, retry_factor),
            "recommendation":  self._recommendation(flakiness_score, variance_factor, retry_factor),
        }

    def _infer_root_cause(self, score: float, variance: float, retry: float) -> str:
        if retry > 0.15:
            return "High retry rate — likely race condition or async timing issue."
        if variance > 0.15:
            return "High duration variance — environment or network instability."
        if score > 0.5:
            return "Frequent pass/fail alternation — selector or shared state dependency."
        return "Low-level instability detected. Monitor for patterns."

    def _recommendation(self, score: float, variance: float, retry: float) -> str:
        if score >= 0.7:
            return "Quarantine this test and investigate selector stability or test isolation."
        if retry > 0.15:
            return "Add explicit waits or use waitForSelector before interactions."
        if variance > 0.15:
            return "Check for external dependencies (network, DB) and mock them in tests."
        if score >= 0.3:
            return "Review test setup/teardown for shared state leaking between runs."
        return "Monitor — currently within acceptable flakiness threshold."

    def _get_tags(self, score: float, variance: float, retry: float) -> List[str]:
        tags = []
        if retry > 0.1:    tags.append("timing")
        if variance > 0.1: tags.append("environment")
        if score > 0.4:    tags.append("selector")
        if score > 0.6:    tags.append("critical")
        return tags
