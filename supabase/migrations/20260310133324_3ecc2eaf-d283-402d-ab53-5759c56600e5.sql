
-- Fix: Replace direct user_roles subquery with has_role() SECURITY DEFINER function
-- This prevents RLS recursion where drivers can't see other users' roles in user_roles table

-- Drop existing policies
DROP POLICY IF EXISTS "Drivers can view assigned loads" ON public.loads;
DROP POLICY IF EXISTS "Drivers can update assigned loads" ON public.loads;

-- Recreate SELECT policy using has_role() function
CREATE POLICY "Drivers can view assigned loads"
ON public.loads
FOR SELECT
TO authenticated
USING (
  (driver_id IN (
    SELECT d.id
    FROM drivers d
    WHERE has_role(d.company_id, 'transport_company')
      AND d.email = get_auth_email()
  ))
  OR (company_id = auth.uid())
  OR has_role(auth.uid(), 'admin')
);

-- Recreate UPDATE policy using has_role() function
CREATE POLICY "Drivers can update assigned loads"
ON public.loads
FOR UPDATE
TO authenticated
USING (
  driver_id IN (
    SELECT d.id
    FROM drivers d
    WHERE has_role(d.company_id, 'transport_company')
      AND d.email = get_auth_email()
  )
)
WITH CHECK (
  driver_id IN (
    SELECT d.id
    FROM drivers d
    WHERE has_role(d.company_id, 'transport_company')
      AND d.email = get_auth_email()
  )
);
