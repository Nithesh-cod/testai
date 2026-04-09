# Database Schema — AI Testing Automation System

## Entity Relationship Diagram

```
auth.users
    │
    └──► profiles (1:1)
              │
              └──► projects (1:N)
                        │
                        ├──► requirements (1:N)
                        │         │
                        │         └──► test_cases (1:N)
                        │                   │
                        ├──► test_suites ◄──┘
                        │         │
                        └──► test_runs (1:N)
                                  │
                                  └──► test_results (1:N)
                                            │
                                            └──► healing_events (1:N)

                        projects ──► flaky_test_analysis (1:N)
                        projects ──► failure_predictions (1:N)
                        projects ──► audit_logs (1:N)
```

## Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| profiles | User profiles extending auth.users | id, role, organization |
| projects | Test projects / applications | name, base_url, platform |
| requirements | Source requirements for AI generation | content, format, embedding |
| test_cases | AI-generated test cases | steps, generated_code, ai_confidence |
| test_suites | Collections of test cases | test_case_ids, schedule |
| test_runs | Execution sessions | status, browser, environment |
| test_results | Per-test outcomes | status, error_message, screenshot_url |
| healing_events | Self-healing audit records | original_selector, healed_selector |
| flaky_test_analysis | Statistical flakiness data | flakiness_score, root_cause_tags |
| failure_predictions | ML-predicted failures | failure_probability, confidence |
| audit_logs | System audit trail | action, entity_type, payload |
