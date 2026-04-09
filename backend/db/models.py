from pydantic import BaseModel, UUID4
from typing import Optional, List, Any, Dict
from datetime import datetime

class Profile(BaseModel):
    id: UUID4
    full_name: Optional[str]
    avatar_url: Optional[str]
    role: str = "developer"
    organization: Optional[str]
    created_at: Optional[datetime]

class Project(BaseModel):
    id: Optional[UUID4]
    owner_id: Optional[UUID4]
    name: str
    description: Optional[str]
    base_url: Optional[str]
    platform: str = "web"
    tech_stack: Optional[List[str]]
    status: str = "active"
    settings: Optional[Dict[str, Any]] = {}

class TestCase(BaseModel):
    id: Optional[UUID4]
    project_id: UUID4
    requirement_id: Optional[UUID4]
    title: str
    description: Optional[str]
    type: str = "functional"
    priority: str = "medium"
    framework: str = "playwright"
    steps: List[Dict[str, Any]]
    generated_code: Optional[str]
    tags: Optional[List[str]]
    status: str = "active"
    ai_confidence: float = 0.0
    created_by: str = "ai"

class TestRun(BaseModel):
    id: Optional[UUID4]
    project_id: UUID4
    suite_id: Optional[UUID4]
    browser: str = "chromium"
    environment: str = "staging"
    status: str = "queued"
    total_tests: int = 0
    passed: int = 0
    failed: int = 0
    skipped: int = 0

class TestResult(BaseModel):
    id: Optional[UUID4]
    run_id: UUID4
    test_case_id: UUID4
    status: str
    duration_ms: Optional[int]
    error_message: Optional[str]
    retry_count: int = 0
