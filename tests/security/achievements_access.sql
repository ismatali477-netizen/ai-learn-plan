-- Read-only regression checks; run through the Lovable Cloud query tool.
-- Each check raises division-by-zero if the access rule regresses.
SELECT 1 / CASE WHEN
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.achievements'::regclass)
  AND NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'achievements'
      AND cmd IN ('SELECT', 'ALL')
      AND roles && ARRAY['public', 'anon']::name[]
  )
THEN 1 ELSE 0 END AS signed_out_access_blocked;

SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM pg_policies
  WHERE schemaname = 'public' AND tablename = 'achievements'
    AND policyname = 'achievements_read_all'
    AND cmd = 'SELECT' AND roles = ARRAY['authenticated']::name[]
    AND qual = '(( SELECT auth.uid() AS uid) IS NOT NULL)'
) AND (SELECT count(*) FROM public.achievements) > 0
THEN 1 ELSE 0 END AS signed_in_catalog_policy_preserved;