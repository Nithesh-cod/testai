from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
from services.ai_generator import AITestGenerator
from db.supabase_client import get_client

router = APIRouter()
generator = AITestGenerator()

class GenerateFromTextRequest(BaseModel):
    requirement_text: str
    project_id: str
    framework: str = "playwright"
    test_types: List[str] = ["functional", "edge_case", "negative"]

class GenerateFromFileRequest(BaseModel):
    project_id: str
    framework: str = "playwright"

@router.post("/from-requirements")
async def generate_from_requirements(req: GenerateFromTextRequest):
    try:
        test_cases, mode = await generator.generate_from_requirements(
            requirement_text=req.requirement_text,
            project_id=req.project_id,
            framework=req.framework,
            test_types=req.test_types
        )
        return {"test_cases": test_cases, "count": len(test_cases), "mode": mode}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/test-cases/{project_id}")
async def list_test_cases(project_id: str, status: Optional[str] = None):
    supabase = get_client()
    query = supabase.table("test_cases").select("*").eq("project_id", project_id)
    if status:
        query = query.eq("status", status)
    result = query.order("created_at", desc=True).execute()
    return {"test_cases": result.data}

@router.get("/test-cases/{test_id}/code")
async def get_test_code(test_id: str):
    supabase = get_client()
    result = supabase.table("test_cases").select("generated_code, framework, title").eq("id", test_id).single().execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Test case not found")
    return result.data

@router.delete("/test-cases/{test_id}")
async def delete_test_case(test_id: str):
    supabase = get_client()
    supabase.table("test_cases").delete().eq("id", test_id).execute()
    return {"message": "Test case deleted"}
