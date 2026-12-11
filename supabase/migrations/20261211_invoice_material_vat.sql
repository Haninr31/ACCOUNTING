-- Jalankan di Supabase SQL Editor untuk menambahkan fitur invoice material dan PPN.
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS taxable boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS tax_rate numeric(5,2) NOT NULL DEFAULT 11,
  ADD COLUMN IF NOT EXISTS subtotal numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_amount numeric(18,2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS items jsonb NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.transactions
SET subtotal = amount
WHERE subtotal = 0 AND amount > 0;

CREATE TABLE IF NOT EXISTS public.materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  unit text NOT NULL DEFAULT 'pcs',
  price numeric(18,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "authenticated users can read materials" ON public.materials;
DROP POLICY IF EXISTS "admin accounting manage materials" ON public.materials;

CREATE POLICY "authenticated users can read materials"
ON public.materials FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "admin accounting manage materials"
ON public.materials FOR ALL TO authenticated
USING (public.current_app_role() IN ('admin','accounting'))
WITH CHECK (public.current_app_role() IN ('admin','accounting'));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.materials TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.transactions TO authenticated;
