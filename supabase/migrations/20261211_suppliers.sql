CREATE TABLE IF NOT EXISTS public.suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  npwp text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS suppliers_name_lower_uidx
ON public.suppliers (lower(name));

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated users can read suppliers" ON public.suppliers;
CREATE POLICY "authenticated users can read suppliers"
ON public.suppliers FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "admin accounting manage suppliers" ON public.suppliers;
CREATE POLICY "admin accounting manage suppliers"
ON public.suppliers FOR ALL TO authenticated
USING (public.current_app_role() IN ('admin','accounting'))
WITH CHECK (public.current_app_role() IN ('admin','accounting'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.suppliers TO authenticated;
