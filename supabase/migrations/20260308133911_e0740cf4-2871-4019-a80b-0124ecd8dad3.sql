
-- Create a security definer function to safely get the current user's email
CREATE OR REPLACE FUNCTION public.get_auth_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email FROM auth.users WHERE id = auth.uid()
$$;

-- Fix drivers: replace direct auth.users reference
DROP POLICY IF EXISTS "Drivers can view own record" ON public.drivers;
CREATE POLICY "Drivers can view own record"
  ON public.drivers FOR SELECT
  TO authenticated
  USING (email = public.get_auth_email());

-- Fix loads: replace direct auth.users reference  
DROP POLICY IF EXISTS "Drivers can view assigned loads" ON public.loads;
CREATE POLICY "Drivers can view assigned loads"
  ON public.loads FOR SELECT
  TO authenticated
  USING (
    (driver_id IN (
      SELECT d.id FROM drivers d
      WHERE d.company_id IN (SELECT ur.user_id FROM user_roles ur WHERE ur.role = 'transport_company')
        AND d.email = public.get_auth_email()
    ))
    OR (company_id = auth.uid())
    OR has_role(auth.uid(), 'admin')
  );
