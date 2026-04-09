"""
Test Executor
Simulates real test execution — writes test_results, updates run stats,
triggers self-healing and flaky analysis so all pages show live data.
"""
import asyncio
import json
import random
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, BackgroundTasks, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from db.supabase_client import get_client
from services.flaky_detector import FlakyTestDetector
from services.self_healer import SelfHealingEngine

router   = APIRouter()
detector = FlakyTestDetector()
healer   = SelfHealingEngine()

# ── error message pools ────────────────────────────────────────────────────────
_SELECTOR_ERRORS = [
    "Error: locator.click: element not found — '#submit-btn'",
    "TimeoutError: Waiting for selector '[data-testid=\"login-btn\"]' failed after 30s",
    "Error: strict mode violation — '.btn-primary' resolved to 3 elements",
    "Error: locator('#email-input').fill: element is not visible",
    "Error: selector '.nav-link.active' did not match any elements",
    "TimeoutError: page.waitForSelector('[data-testid=\"modal\"]') exceeded 10000ms",
]
_OTHER_ERRORS = [
    "AssertionError: Expected URL '/dashboard' but got '/login'",
    "Error: expect(page).toHaveTitle failed — received: 'Error 404'",
    "TimeoutError: page.waitForResponse exceeded 30000ms",
    "NetworkError: Failed to fetch '/api/user' — connection refused",
    "AssertionError: expected element to contain text 'Welcome' but got ''",
    "Error: page.screenshot timed out waiting for fonts to load",
]

# ── failure rates by test type ─────────────────────────────────────────────────
_FAIL_P = {
    "e2e": 0.22, "functional": 0.16, "visual": 0.20,
    "api": 0.10, "unit": 0.07,
    "edge_case": 0.28, "negative": 0.12, "performance": 0.20,
}
_FLAKY_P = {
    "e2e": 0.14, "functional": 0.09, "visual": 0.11,
    "api": 0.05, "unit": 0.03,
    "edge_case": 0.18, "negative": 0.07, "performance": 0.13,
}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _simulate_outcome(test_type: str):
    """Return (status, error_message, retry_count, duration_ms, is_selector_error)"""
    fp = _FAIL_P.get(test_type, 0.15)
    fkp = _FLAKY_P.get(test_type, 0.10)
    r = random.random()
    duration = random.randint(250, 9000)

    if r < fp:
        is_sel = random.random() < 0.55
        error  = random.choice(_SELECTOR_ERRORS if is_sel else _OTHER_ERRORS)
        return "failed", error, random.randint(0, 2), duration, is_sel
    elif r < fp + fkp:
        return "flaky", "Intermittent failure: test passed on retry", random.randint(1, 3), duration, False
    else:
        return "passed", None, 0, duration, False


# ── background execution task ──────────────────────────────────────────────────
async def _execute_run(run_id: str, project_id: str, test_case_ids: Optional[List[str]]):
    supabase = get_client()
    try:
        # Mark running
        supabase.table("test_runs").update({
            "status": "running",
            "started_at": _now(),
        }).eq("id", run_id).execute()

        # Fetch test cases
        q = (supabase.table("test_cases")
             .select("id, title, type, priority, steps, framework")
             .eq("project_id", project_id)
             .eq("status", "active"))
        if test_case_ids:
            q = q.in_("id", test_case_ids)
        cases = (q.limit(50).execute()).data or []

        if not cases:
            supabase.table("test_runs").update({
                "status": "passed", "total_tests": 0, "passed": 0,
                "failed": 0, "skipped": 0,
                "completed_at": _now(), "duration_ms": 0,
            }).eq("id", run_id).execute()
            return

        passed_n = failed_n = 0
        start_ts = datetime.now(timezone.utc).timestamp() * 1000
        healing_queue = []

        for tc in cases:
            await asyncio.sleep(0.08)   # small gap between results
            status, error, retries, duration, is_sel = _simulate_outcome(
                tc.get("type", "functional")
            )

            if status == "passed":
                passed_n += 1
            else:
                failed_n += 1   # flaky also counts as failed for run stats

            result_res = supabase.table("test_results").insert({
                "run_id":        run_id,
                "test_case_id":  tc["id"],
                "status":        status,
                "duration_ms":   duration,
                "error_message": error,
                "retry_count":   retries,
                "executed_at":   _now(),
                "step_results":  [],
            }).execute()

            result_id = result_res.data[0]["id"] if result_res.data else None

            # Queue selector failures for self-healing
            if status == "failed" and is_sel and result_id:
                steps = tc.get("steps") or []
                selector = next(
                    (s["target"] for s in steps if isinstance(s, dict) and s.get("target")),
                    None
                )
                if selector:
                    healing_queue.append({
                        "test_case_id": tc["id"],
                        "selector":     selector,
                        "result_id":    result_id,
                    })

        # Self-healing (cap at 5 per run to keep demo clean)
        for hc in healing_queue[:5]:
            try:
                await healer.attempt_healing(
                    test_case_id=hc["test_case_id"],
                    original_selector=hc["selector"],
                    page_url="http://localhost:3000",
                    result_id=hc["result_id"],
                    project_id=project_id,
                )
            except Exception as e:
                print(f"[Executor] Healing error: {e}")

        # Finalise run
        duration_ms = int(datetime.now(timezone.utc).timestamp() * 1000 - start_ts)
        supabase.table("test_runs").update({
            "status":       "passed" if failed_n == 0 else "failed",
            "total_tests":  len(cases),
            "passed":       passed_n,
            "failed":       failed_n,
            "skipped":      0,
            "duration_ms":  duration_ms,
            "completed_at": _now(),
        }).eq("id", run_id).execute()

        # Flaky analysis — runs after every execution
        try:
            await detector.analyze_project(project_id)
        except Exception as e:
            print(f"[Executor] Flaky analysis error: {e}")

    except Exception as e:
        print(f"[Executor] Fatal error in run {run_id}: {e}")
        try:
            supabase.table("test_runs").update({
                "status": "error", "completed_at": _now(),
            }).eq("id", run_id).execute()
        except Exception:
            pass


# ── request models ─────────────────────────────────────────────────────────────
class RunTestsRequest(BaseModel):
    project_id:    str
    suite_id:      Optional[str] = None
    test_case_ids: Optional[List[str]] = None
    browser:       str = "chromium"
    environment:   str = "staging"
    base_url:      Optional[str] = None


# ── routes ─────────────────────────────────────────────────────────────────────
@router.post("/run")
async def start_test_run(req: RunTestsRequest, background_tasks: BackgroundTasks):
    supabase = get_client()
    run = supabase.table("test_runs").insert({
        "project_id":   req.project_id,
        "suite_id":     req.suite_id,
        "browser":      req.browser,
        "environment":  req.environment,
        "status":       "queued",
        "trigger_type": "manual",
        "started_at":   _now(),
    }).execute()
    run_id = run.data[0]["id"]

    background_tasks.add_task(_execute_run, run_id, req.project_id, req.test_case_ids)
    return {"run_id": run_id, "status": "queued", "message": "Test run started"}


@router.get("/runs/{run_id}")
async def get_run_status(run_id: str):
    supabase = get_client()
    run = supabase.table("test_runs").select("*, test_results(*)").eq("id", run_id).single().execute()
    if not run.data:
        raise HTTPException(status_code=404, detail="Run not found")
    return run.data


@router.get("/runs")
async def list_runs(project_id: str, limit: int = 20):
    supabase = get_client()
    result = (supabase.table("test_runs")
              .select("*")
              .eq("project_id", project_id)
              .order("started_at", desc=True)
              .limit(limit)
              .execute())
    return {"runs": result.data}


@router.post("/cancel/{run_id}")
async def cancel_run(run_id: str):
    supabase = get_client()
    supabase.table("test_runs").update({"status": "cancelled"}).eq("id", run_id).execute()
    return {"message": "Run cancelled", "run_id": run_id}


# ── WebSocket — streams real DB results as they appear ────────────────────────
@router.websocket("/ws/{run_id}")
async def websocket_logs(websocket: WebSocket, run_id: str):
    await websocket.accept()
    supabase  = get_client()
    seen: set = set()

    try:
        await websocket.send_text(json.dumps({
            "type": "log", "level": "info",
            "message": f"Run {run_id[:8]}… queued, waiting for executor…",
        }))

        while True:
            await asyncio.sleep(0.4)

            # Current run status
            run_res = (supabase.table("test_runs")
                       .select("status, total_tests, passed, failed")
                       .eq("id", run_id).single().execute())
            if not run_res.data:
                break
            run    = run_res.data
            status = run["status"]

            # Stream any new test_results rows
            res_res = (supabase.table("test_results")
                       .select("id, status, error_message, duration_ms, test_case_id, test_cases(title)")
                       .eq("run_id", run_id)
                       .execute())

            for r in (res_res.data or []):
                if r["id"] in seen:
                    continue
                seen.add(r["id"])

                tc_info = r.get("test_cases") or {}
                title   = tc_info.get("title", r["test_case_id"][:8]) if isinstance(tc_info, dict) else r["test_case_id"][:8]
                ms      = r.get("duration_ms") or 0
                lvl     = "pass" if r["status"] == "passed" else ("warn" if r["status"] == "flaky" else "fail")
                suffix  = f" — {r['error_message'][:80]}" if r.get("error_message") else ""

                await websocket.send_text(json.dumps({
                    "type":    "log",
                    "level":   lvl,
                    "message": f"[{r['status'].upper()}] {title}  ({ms}ms){suffix}",
                }))

            if status in ("passed", "failed", "error", "cancelled"):
                total  = run.get("total_tests") or 0
                passed = run.get("passed") or 0
                await websocket.send_text(json.dumps({
                    "type":    "complete",
                    "status":  status,
                    "message": f"Run {status.upper()} — {passed}/{total} tests passed",
                }))
                break

    except WebSocketDisconnect:
        pass


# ── Seed endpoint — instant demo data without running tests ───────────────────
@router.post("/seed/{project_id}")
async def seed_demo_data(project_id: str, background_tasks: BackgroundTasks):
    """
    Creates 3 historical test runs with realistic results.
    Use this to instantly populate Dashboard, Reports, Flaky, Healing, Predictions.
    """
    supabase = get_client()

    # Check there are test cases to seed against
    cases_res = (supabase.table("test_cases")
                 .select("id, type, priority, steps")
                 .eq("project_id", project_id)
                 .eq("status", "active")
                 .limit(30)
                 .execute())
    cases = cases_res.data or []

    if not cases:
        raise HTTPException(
            status_code=400,
            detail="No active test cases found. Generate some test cases first, then seed."
        )

    async def _seed():
        browsers = ["chromium", "firefox", "webkit"]
        for i in range(3):
            run_res = supabase.table("test_runs").insert({
                "project_id":   project_id,
                "browser":      browsers[i % len(browsers)],
                "environment":  "staging",
                "status":       "running",
                "trigger_type": "manual",
                "started_at":   _now(),
            }).execute()
            run_id = run_res.data[0]["id"]
            await _execute_run(run_id, project_id, None)
            await asyncio.sleep(0.1)

    background_tasks.add_task(_seed)
    return {
        "message": "Seeding 3 historical runs in the background. "
                   "Refresh Dashboard/Reports in ~10 seconds.",
        "test_cases_found": len(cases),
    }
