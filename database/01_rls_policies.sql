-- Enable RLS on all tables
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.requirements      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_cases        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_runs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.healing_events    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flaky_test_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.failure_predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "projects_owner_all" ON public.projects
  FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "test_cases_by_project_owner" ON public.test_cases
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
  );

CREATE POLICY "test_runs_by_project_owner" ON public.test_runs
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
  );

CREATE POLICY "test_results_via_run" ON public.test_results
  FOR ALL USING (
    run_id IN (
      SELECT id FROM public.test_runs
      WHERE project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
    )
  );

CREATE POLICY "healing_by_owner" ON public.healing_events
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
  );

CREATE POLICY "flaky_by_owner" ON public.flaky_test_analysis
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
  );

CREATE POLICY "predictions_by_owner" ON public.failure_predictions
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE owner_id = auth.uid())
  );
