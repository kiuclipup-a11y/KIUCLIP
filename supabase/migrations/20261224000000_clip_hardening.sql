-- Hardening RLS para CLIP
-- Aplicar con: supabase db push (o ejecutar manualmente)

-- 1. referral_earnings: quitar insert/update por cliente
DROP POLICY IF EXISTS "referral_earnings_insert_own" ON public.referral_earnings;
DROP POLICY IF EXISTS "referral_earnings_update_own" ON public.referral_earnings;

-- 2. payout_requests: solo lectura propia; escritura solo server (service role)
DROP POLICY IF EXISTS "payout_requests_insert_own" ON public.payout_requests;
DROP POLICY IF EXISTS "payout_requests_update_own" ON public.payout_requests;

-- 3. profiles: evitar que el cliente cambie referred_by y campos sensibles
-- (Se recomienda mover referred_by a RPC server-side; aquí solo documentamos.)
-- Crear función segura para setear referred_by:
CREATE OR REPLACE FUNCTION public.bind_referral_code(p_code text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND referred_by IS NOT NULL) THEN
    RAISE EXCEPTION 'Ya tiene un referido asignado';
  END IF;
  UPDATE public.profiles
  SET referred_by = (SELECT id FROM public.profiles WHERE referral_code = p_code)
  WHERE id = auth.uid();
END;
$$;

-- 4. social_oauth_states: restringir lectura al propietario
DROP POLICY IF EXISTS "social_oauth_states_select_all" ON public.social_oauth_states;
DROP POLICY IF EXISTS "social_oauth_states_select_own" ON public.social_oauth_states;
CREATE POLICY "social_oauth_states_select_own"
  ON public.social_oauth_states FOR SELECT
  USING (user_id = auth.uid());

-- 5. brand_frames: grant explícito
GRANT SELECT, INSERT, UPDATE, DELETE ON public.brand_frames TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.brand_frames TO service_role;
