from fastapi import APIRouter, HTTPException
from db.supabase_client import get_client
from services.flaky_detector import FlakyTestDetector

router = APIRouter()
detector = FlakyTestDetector()

@router.get("/analyze/{project_id}")
async def analyze_flaky(project_id: str):
    try:
        analyses = await detector.analyze_project(project_id)
        return {"analyses": analyses, "count": len(analyses)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/list/{project_id}")
async def list_flaky(project_id: str, min_score: float = 0.1):
    supabase = get_client()
    result = supabase.table("flaky_test_analysis")\
        .select("*, test_cases(title, framework, type)")\
        .eq("project_id", project_id)\
        .gte("flakiness_score", min_score)\
        .order("flakiness_score", desc=True)\
        .execute()
    return {"flaky_tests": result.data}

@router.post("/quarantine/{test_id}")
async def quarantine_test(test_id: str):
    supabase = get_client()
    supabase.table("flaky_test_analysis").update({"is_quarantined": True}).eq("test_case_id", test_id).execute()
    supabase.table("test_cases").update({"status": "archived"}).eq("id", test_id).execute()
    return {"message": "Test quarantined", "test_id": test_id}

@router.post("/unquarantine/{test_id}")
async def unquarantine_test(test_id: str):
    supabase = get_client()
    supabase.table("flaky_test_analysis").update({"is_quarantined": False}).eq("test_case_id", test_id).execute()
    supabase.table("test_cases").update({"status": "active"}).eq("id", test_id).execute()
    return {"message": "Test unquarantined", "test_id": test_id}
