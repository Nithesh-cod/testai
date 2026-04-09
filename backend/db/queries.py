from db.supabase_client import get_client
from typing import List, Optional, Dict, Any

def get_project(project_id: str) -> Optional[Dict]:
    supabase = get_client()
    result = supabase.table("projects").select("*").eq("id", project_id).single().execute()
    return result.data

def get_test_cases(project_id: str, status: str = "active") -> List[Dict]:
    supabase = get_client()
    result = supabase.table("test_cases").select("*").eq("project_id", project_id)\
        .eq("status", status).order("created_at", desc=True).execute()
    return result.data

def create_test_result(run_id: str, test_case_id: str, status: str, **kwargs) -> Dict:
    supabase = get_client()
    result = supabase.table("test_results").insert({
        "run_id": run_id,
        "test_case_id": test_case_id,
        "status": status,
        **kwargs
    }).execute()
    return result.data[0]

def update_run_status(run_id: str, status: str, **kwargs) -> Dict:
    supabase = get_client()
    result = supabase.table("test_runs").update({"status": status, **kwargs}).eq("id", run_id).execute()
    return result.data[0] if result.data else {}

def get_recent_results(test_case_id: str, limit: int = 50) -> List[Dict]:
    supabase = get_client()
    result = supabase.table("test_results").select("status, duration_ms, retry_count, executed_at")\
        .eq("test_case_id", test_case_id).order("executed_at", desc=True).limit(limit).execute()
    return result.data
