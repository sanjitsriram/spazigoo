
-- 1. Fix Driver RLS: drivers should see loads assigned to them via their driver record
DROP POLICY IF EXISTS "Drivers can view assigned loads" ON public.loads;

CREATE POLICY "Drivers can view assigned loads"
ON public.loads FOR SELECT TO authenticated
USING (
  driver_id IN (
    SELECT d.id FROM public.drivers d
    WHERE d.company_id IN (
      SELECT ur.user_id FROM public.user_roles ur WHERE ur.role = 'transport_company'
    )
    AND d.email = (SELECT email FROM auth.users WHERE id = auth.uid())
  )
  OR company_id = auth.uid()
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Drop old restrictive SELECT policies that conflict
DROP POLICY IF EXISTS "Admins can view all loads" ON public.loads;
DROP POLICY IF EXISTS "Companies can manage own loads" ON public.loads;

-- Recreate company ALL policy without SELECT (handled above)
CREATE POLICY "Companies can insert own loads"
ON public.loads FOR INSERT TO authenticated
WITH CHECK (company_id = auth.uid());

CREATE POLICY "Companies can update own loads"
ON public.loads FOR UPDATE TO authenticated
USING (company_id = auth.uid());

CREATE POLICY "Companies can delete own loads"
ON public.loads FOR DELETE TO authenticated
USING (company_id = auth.uid());

-- 2. Create bookings table for Business ↔ Free Space marketplace
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  free_space_id uuid REFERENCES public.free_spaces(id) ON DELETE CASCADE NOT NULL,
  business_id uuid NOT NULL,
  transport_company_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  cargo_description text,
  weight_kg numeric DEFAULT 0,
  volume_cbm numeric DEFAULT 0,
  pallet_count integer DEFAULT 0,
  pickup_city text,
  delivery_city text,
  special_requirements text,
  offered_price numeric,
  currency text DEFAULT 'EUR',
  notes text,
  booked_at timestamptz,
  confirmed_at timestamptz,
  rejected_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Business can create bookings
CREATE POLICY "Business can insert bookings"
ON public.bookings FOR INSERT TO authenticated
WITH CHECK (business_id = auth.uid());

-- Business can view own bookings
CREATE POLICY "Business can view own bookings"
ON public.bookings FOR SELECT TO authenticated
USING (business_id = auth.uid());

-- Business can update own pending bookings
CREATE POLICY "Business can update own bookings"
ON public.bookings FOR UPDATE TO authenticated
USING (business_id = auth.uid() AND status = 'pending');

-- Transport company can view bookings for their spaces
CREATE POLICY "Transport can view bookings"
ON public.bookings FOR SELECT TO authenticated
USING (transport_company_id = auth.uid());

-- Transport company can update bookings (accept/reject)
CREATE POLICY "Transport can update bookings"
ON public.bookings FOR UPDATE TO authenticated
USING (transport_company_id = auth.uid());

-- Admin can view all bookings
CREATE POLICY "Admin can view all bookings"
ON public.bookings FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add updated_at trigger
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 3. Also fix drivers RLS so drivers can see their own record
DROP POLICY IF EXISTS "Drivers can view own record" ON public.drivers;
CREATE POLICY "Drivers can view own record"
ON public.drivers FOR SELECT TO authenticated
USING (
  email = (SELECT email FROM auth.users WHERE id = auth.uid())
);
