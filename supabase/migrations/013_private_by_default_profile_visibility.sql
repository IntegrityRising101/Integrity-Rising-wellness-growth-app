-- Private-by-default member profile visibility.
-- Existing profiles remain private unless their owner explicitly opts in.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_public_profile boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Profiles are visible to signed-in members" ON public.profiles;

CREATE POLICY "Members read own or shared profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR is_public_profile = true);
