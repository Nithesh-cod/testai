-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- USERS (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name      TEXT,
  avatar_url     TEXT,
  role           TEXT DEFAULT 'developer' CHECK (role IN ('admin','developer','viewer')),
  organization   TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- PROJECTS
CREATE TABLE public.projects (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id       UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  description    TEXT,
  base_url       TEXT,
  platform       TEXT DEFAULT 'web' CHECK (platform IN ('web','mobile','api')),
  tech_stack     TEXT[],
  status         TEXT DEFAULT 'active' CHECK (status IN ('active','paused','archived')),
  settings       JSONB DEFAULT '{}',
  created_at     TIMESTAMPTZ DEFAULT NOW(),
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- REQUIREMENTS
CREATE TABLE public.requirements (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id     UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  content        TEXT NOT NULL,
  format         TEXT DEFAULT 'text' CHECK (format IN ('text','gherkin','jira','pdf')),
  parsed_data    JSONB,
  uploaded_by    UUID REFERENCES public.profiles(id),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- TEST CASES
CREATE TABLE public.test_cases (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  requirement_id  UUID REFERENCES public.requirements(id),
  title           TEXT NOT NULL,
  description     TEXT,
  type            TEXT DEFAULT 'functional' CHECK (type IN ('functional','e2e','unit','api','visual','performance','edge_case','negative')),
  priority        TEXT DEFAULT 'medium' CHECK (priority IN ('critical','high','medium','low')),
  framework       TEXT DEFAULT 'playwright' CHECK (framework IN ('playwright','cypress','jest','appium','selenium')),
  steps           JSONB NOT NULL,
  generated_code  TEXT,
  tags            TEXT[],
  status          TEXT DEFAULT 'active' CHECK (status IN ('active','deprecated','archived')),
  ai_confidence   FLOAT DEFAULT 0.0,
  created_by      TEXT DEFAULT 'ai',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- TEST SUITES
CREATE TABLE public.test_suites (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id     UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  test_case_ids  UUID[],
  schedule       TEXT,
  environment    TEXT DEFAULT 'staging',
  is_active      BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- TEST RUNS
CREATE TABLE public.test_runs (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id     UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  suite_id       UUID REFERENCES public.test_suites(id),
  triggered_by   UUID REFERENCES public.profiles(id),
  trigger_type   TEXT DEFAULT 'manual' CHECK (trigger_type IN ('manual','scheduled','ci','webhook')),
  environment    TEXT DEFAULT 'staging',
  browser        TEXT DEFAULT 'chromium',
  status         TEXT DEFAULT 'queued' CHECK (status IN ('queued','running','passed','failed','cancelled','error')),
  total_tests    INT DEFAULT 0,
  passed         INT DEFAULT 0,
  failed         INT DEFAULT 0,
  skipped        INT DEFAULT 0,
  duration_ms    BIGINT,
  started_at     TIMESTAMPTZ,
  completed_at   TIMESTAMPTZ,
  metadata       JSONB DEFAULT '{}'
);

-- TEST RESULTS
CREATE TABLE public.test_results (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  run_id          UUID REFERENCES public.test_runs(id) ON DELETE CASCADE,
  test_case_id    UUID REFERENCES public.test_cases(id),
  status          TEXT NOT NULL CHECK (status IN ('passed','failed','skipped','flaky')),
  duration_ms     BIGINT,
  error_message   TEXT,
  error_stack     TEXT,
  screenshot_url  TEXT,
  video_url       TEXT,
  dom_snapshot    TEXT,
  retry_count     INT DEFAULT 0,
  retry_results   JSONB DEFAULT '[]',
  step_results    JSONB DEFAULT '[]',
  executed_at     TIMESTAMPTZ DEFAULT NOW()
);

-- SELF-HEALING EVENTS
CREATE TABLE public.healing_events (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  test_case_id    UUID REFERENCES public.test_cases(id),
  result_id       UUID REFERENCES public.test_results(id),
  original_selector    TEXT NOT NULL,
  healed_selector      TEXT NOT NULL,
  healing_strategy     TEXT CHECK (healing_strategy IN ('css','xpath','aria','text','ai-vision')),
  confidence_score     FLOAT,
  dom_diff        JSONB,
  status          TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','auto-applied')),
  approved_by     UUID REFERENCES public.profiles(id),
  applied_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- FLAKY TEST ANALYSIS
CREATE TABLE public.flaky_test_analysis (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES public.projects(id),
  test_case_id    UUID REFERENCES public.test_cases(id),
  flakiness_score FLOAT NOT NULL,
  total_runs      INT DEFAULT 0,
  pass_count      INT DEFAULT 0,
  fail_count      INT DEFAULT 0,
  flaky_count     INT DEFAULT 0,
  avg_duration_ms BIGINT,
  std_dev_ms      FLOAT,
  root_cause      TEXT,
  root_cause_tags TEXT[],
  recommendation  TEXT,
  is_quarantined  BOOLEAN DEFAULT FALSE,
  last_analyzed   TIMESTAMPTZ DEFAULT NOW()
);

-- ML FAILURE PREDICTIONS
CREATE TABLE public.failure_predictions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id      UUID REFERENCES public.projects(id),
  test_case_id    UUID REFERENCES public.test_cases(id),
  predicted_at    TIMESTAMPTZ DEFAULT NOW(),
  failure_probability   FLOAT NOT NULL,
  confidence            FLOAT NOT NULL,
  feature_importance    JSONB,
  model_version         TEXT,
  prediction_horizon    TEXT,
  actual_outcome        TEXT,
  was_correct           BOOLEAN
);

-- AUDIT LOGS
CREATE TABLE public.audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES public.profiles(id),
  project_id  UUID REFERENCES public.projects(id),
  action      TEXT NOT NULL,
  entity_type TEXT,
  entity_id   UUID,
  payload     JSONB DEFAULT '{}',
  ip_address  INET,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_test_cases_project    ON public.test_cases(project_id);
CREATE INDEX idx_test_results_run      ON public.test_results(run_id);
CREATE INDEX idx_test_results_status   ON public.test_results(status);
CREATE INDEX idx_healing_events_proj   ON public.healing_events(project_id);
CREATE INDEX idx_flaky_score           ON public.flaky_test_analysis(flakiness_score DESC);
CREATE INDEX idx_predictions_prob      ON public.failure_predictions(failure_probability DESC);
CREATE INDEX idx_audit_logs_user       ON public.audit_logs(user_id, created_at DESC);
