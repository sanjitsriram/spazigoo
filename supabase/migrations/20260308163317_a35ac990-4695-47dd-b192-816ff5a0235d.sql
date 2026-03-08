-- Allow drivers to update status on loads assigned to them
CREATE POLICY "Drivers can update assigned loads"
ON public.loads
FOR UPDATE
TO authenticated
USING (
  driver_id IN (
    SELECT d.id FROM drivers d
    WHERE d.company_id IN (
      SELECT ur.user_id FROM user_roles ur WHERE ur.role = 'transport_company'::app_role
    )
    AND d.email = get_auth_email()
  )
)
WITH CHECK (
  driver_id IN (
    SELECT d.id FROM drivers d
    WHERE d.company_id IN (
      SELECT ur.user_id FROM user_roles ur WHERE ur.role = 'transport_company'::app_role
    )
    AND d.email = get_auth_email()
  )
);