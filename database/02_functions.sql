-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER test_cases_updated_at
  BEFORE UPDATE ON public.test_cases
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to get project test stats
CREATE OR REPLACE FUNCTION public.get_project_stats(p_project_id UUID)
RETURNS JSONB AS $$
DECLARE
  result JSONB;
BEGIN
  SELECT jsonb_build_object(
    'total_tests',    COUNT(tc.id),
    'active_tests',   COUNT(tc.id) FILTER (WHERE tc.status = 'active'),
    'total_runs',     COUNT(DISTINCT tr.id),
    'last_run_at',    MAX(tr.started_at),
    'avg_pass_rate',  ROUND(AVG(
      CASE WHEN tr.total_tests > 0
        THEN tr.passed::FLOAT / tr.total_tests * 100
        ELSE 0
      END
    )::NUMERIC, 2)
  )
  INTO result
  FROM public.test_cases tc
  LEFT JOIN public.test_runs tr ON tr.project_id = tc.project_id
  WHERE tc.project_id = p_project_id;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
