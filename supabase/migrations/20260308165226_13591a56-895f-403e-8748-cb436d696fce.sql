
-- 1. Driver location tracking table
CREATE TABLE public.driver_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE CASCADE,
  lat numeric NOT NULL,
  lng numeric NOT NULL,
  speed numeric DEFAULT 0,
  heading numeric DEFAULT 0,
  accuracy numeric,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint so we only store latest location per user
CREATE UNIQUE INDEX driver_locations_user_id_idx ON public.driver_locations(user_id);

ALTER TABLE public.driver_locations ENABLE ROW LEVEL SECURITY;

-- Drivers can upsert their own location
CREATE POLICY "Drivers can upsert own location" ON public.driver_locations
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Transport companies can view locations of their drivers
CREATE POLICY "Companies can view driver locations" ON public.driver_locations
  FOR SELECT TO authenticated
  USING (
    driver_id IN (
      SELECT d.id FROM drivers d WHERE d.company_id = auth.uid()
    )
    OR has_role(auth.uid(), 'admin'::app_role)
  );

-- Business users can view locations for their active bookings' drivers
CREATE POLICY "Business can view booked driver locations" ON public.driver_locations
  FOR SELECT TO authenticated
  USING (
    driver_id IN (
      SELECT l.driver_id FROM loads l
      JOIN bookings b ON b.free_space_id IS NOT NULL
      WHERE b.business_id = auth.uid()
      AND b.status IN ('confirmed', 'picked_up', 'in_transit')
      AND l.driver_id IS NOT NULL
    )
  );

-- Enable realtime for driver_locations
ALTER PUBLICATION supabase_realtime ADD TABLE public.driver_locations;

-- 2. Carrier scores table (materialized/cached scores)
CREATE TABLE public.carrier_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL UNIQUE,
  overall_score numeric NOT NULL DEFAULT 50,
  on_time_rate numeric DEFAULT 0,
  cancellation_rate numeric DEFAULT 0,
  avg_review_rating numeric DEFAULT 0,
  total_deliveries integer DEFAULT 0,
  total_bookings integer DEFAULT 0,
  total_reviews integer DEFAULT 0,
  response_time_hours numeric DEFAULT 24,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.carrier_scores ENABLE ROW LEVEL SECURITY;

-- Everyone can view carrier scores (public reputation)
CREATE POLICY "Anyone can view carrier scores" ON public.carrier_scores
  FOR SELECT TO authenticated
  USING (true);

-- Only system (service role) updates scores, but allow companies to see their own
CREATE POLICY "Companies can view own score" ON public.carrier_scores
  FOR ALL TO authenticated
  USING (company_id = auth.uid())
  WITH CHECK (company_id = auth.uid());

-- 3. Price suggestions table (cached pricing data per route)
CREATE TABLE public.route_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  origin_city text NOT NULL,
  destination_city text NOT NULL,
  avg_price numeric DEFAULT 0,
  min_price numeric DEFAULT 0,
  max_price numeric DEFAULT 0,
  demand_score numeric DEFAULT 50,
  supply_count integer DEFAULT 0,
  booking_count integer DEFAULT 0,
  suggested_price_low numeric DEFAULT 0,
  suggested_price_high numeric DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(origin_city, destination_city)
);

ALTER TABLE public.route_pricing ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can view route pricing
CREATE POLICY "Anyone can view route pricing" ON public.route_pricing
  FOR SELECT TO authenticated
  USING (true);

-- Admins can manage route pricing
CREATE POLICY "Admins can manage route pricing" ON public.route_pricing
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
