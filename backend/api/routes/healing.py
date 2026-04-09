from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from db.supabase_client import get_client

router = APIRouter()

@router.get("/events/{project_id}")
async def list_healing_events(project_id: str, status: Optional[str] = None):
    supabase = get_client()
    query = supabase.table("healing_events").select("*").eq("project_id", project_id)
    if status:
        query = query.eq("status", status)
    result = query.order("created_at", desc=True).execute()
    return {"events": result.data}

@router.post("/approve/{event_id}")
async def approve_healing(event_id: str):
    supabase = get_client()
    supabase.table("healing_events").update({
        "status": "approved"
    }).eq("id", event_id).execute()
    return {"message": "Healing event approved", "event_id": event_id}

@router.post("/reject/{event_id}")
async def reject_healing(event_id: str):
    supabase = get_client()
    supabase.table("healing_events").update({"status": "rejected"}).eq("id", event_id).execute()
    return {"message": "Healing event rejected", "event_id": event_id}

@router.get("/stats/{project_id}")
async def healing_stats(project_id: str):
    supabase = get_client()
    all_events = supabase.table("healing_events").select("status, confidence_score").eq("project_id", project_id).execute()
    events = all_events.data
    total = len(events)
    approved = sum(1 for e in events if e["status"] == "approved")
    pending = sum(1 for e in events if e["status"] == "pending")
    avg_confidence = sum(e.get("confidence_score", 0) or 0 for e in events) / max(total, 1)
    return {
        "total": total,
        "approved": approved,
        "pending": pending,
        "success_rate": round(approved / max(total, 1) * 100, 1),
        "avg_confidence": round(avg_confidence * 100, 1)
    }
