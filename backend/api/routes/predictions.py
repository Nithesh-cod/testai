from fastapi import APIRouter, HTTPException
from db.supabase_client import get_client
from services.failure_predictor import FailurePredictor

router = APIRouter()
predictor = FailurePredictor()

@router.get("/{project_id}")
async def get_predictions(project_id: str):
    supabase = get_client()
    result = supabase.table("failure_predictions")\
        .select("*, test_cases(title, type, priority)")\
        .eq("project_id", project_id)\
        .order("failure_probability", desc=True)\
        .limit(20)\
        .execute()
    return {"predictions": result.data}

@router.post("/refresh")
async def refresh_predictions(project_id: str = None):
    if not project_id:
        raise HTTPException(status_code=400, detail="project_id query parameter is required")
    try:
        predictions = await predictor.predict_for_project(project_id)
        return {"predictions": predictions, "count": len(predictions), "message": "Predictions refreshed"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
