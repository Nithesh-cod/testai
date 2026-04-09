from fastapi import APIRouter, HTTPException
from db.supabase_client import get_client
from typing import Optional
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/summary/{project_id}")
async def get_summary(project_id: str, days: int = 30):
    try:
        supabase = get_client()
        since = (datetime.utcnow() - timedelta(days=days)).isoformat()

        runs_res = supabase.table("test_runs").select("id, status, total_tests, passed, failed, started_at")\
            .eq("project_id", project_id).gte("started_at", since).execute()
        flaky_res = supabase.table("flaky_test_analysis").select("test_case_id")\
            .eq("project_id", project_id).gte("flakiness_score", 0.3).execute()
        cases_res = supabase.table("test_cases").select("id, status")\
            .eq("project_id", project_id).execute()

        run_data = runs_res.data or []
        total_runs = len(run_data)
        passed_runs = sum(1 for r in run_data if r.get("status") == "passed")
        total_tests_executed = sum(r.get("total_tests") or 0 for r in run_data)
        total_passed = sum(r.get("passed") or 0 for r in run_data)
        cases_data = cases_res.data or []

        return {
            "period_days": days,
            "total_runs": total_runs,
            "passed_runs": passed_runs,
            "run_pass_rate": round(passed_runs / max(total_runs, 1) * 100, 1),
            "total_tests_executed": total_tests_executed,
            "test_pass_rate": round(total_passed / max(total_tests_executed, 1) * 100, 1),
            "flaky_test_count": len(flaky_res.data or []),
            "total_test_cases": len(cases_data),
            "active_test_cases": sum(1 for t in cases_data if t.get("status") == "active"),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/export/{run_id}")
async def export_report(run_id: str, format: str = "json"):
    supabase = get_client()
    run = supabase.table("test_runs").select("*").eq("id", run_id).single().execute()
    results = supabase.table("test_results").select("*, test_cases(title, type)").eq("run_id", run_id).execute()
    if not run.data:
        raise HTTPException(status_code=404, detail="Run not found")
    return {"run": run.data, "results": results.data, "format": format}
