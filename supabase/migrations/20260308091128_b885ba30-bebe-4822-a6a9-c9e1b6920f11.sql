-- Drivers table (managed by transport companies)
CREATE TABLE public.drivers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  full_name text NOT NULL,
  email text,
  phone text,
  license_type text DEFAULT 'C',
  license_expiry date,
  adr_certified boolean DEFAULT false,
  cpc_expiry date,
  medical_expiry date,
  status text NOT NULL DEFAULT 'active',
  avatar_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trucks table
CREATE TABLE public.trucks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  plate_number text NOT NULL,
  model text NOT NULL,
  year integer,
  truck_type text NOT NULL DEFAULT 'standard',
  capacity_kg numeric DEFAULT 0,
  capacity_cbm numeric DEFAULT 0,
  fuel_type text DEFAULT 'diesel',
  status text NOT NULL DEFAULT 'available',
  mileage numeric DEFAULT 0,
  insurance_expiry date,
  next_service_date date,
  assigned_driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Free spaces (capacity marketplace listings)
CREATE TABLE public.free_spaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  truck_id uuid REFERENCES public.trucks(id) ON DELETE SET NULL,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  origin_city text NOT NULL,
  origin_address text,
  origin_lat numeric,
  origin_lng numeric,
  destination_city text NOT NULL,
  destination_address text,
  destination_lat numeric,
  destination_lng numeric,
  departure_date date NOT NULL,
  arrival_date date,
  available_capacity_kg numeric DEFAULT 0,
  available_capacity_cbm numeric DEFAULT 0,
  cargo_type text DEFAULT 'general',
  temperature_controlled boolean DEFAULT false,
  temp_min numeric,
  temp_max numeric,
  price_per_kg numeric,
  price_flat numeric,
  currency text DEFAULT 'EUR',
  status text NOT NULL DEFAULT 'available',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trucks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.free_spaces ENABLE ROW LEVEL SECURITY;

-- RLS: Companies can manage their own drivers
CREATE POLICY "Companies can view own drivers" ON public.drivers FOR SELECT TO authenticated USING (company_id = auth.uid());
CREATE POLICY "Companies can insert own drivers" ON public.drivers FOR INSERT TO authenticated WITH CHECK (company_id = auth.uid());
CREATE POLICY "Companies can update own drivers" ON public.drivers FOR UPDATE TO authenticated USING (company_id = auth.uid());
CREATE POLICY "Companies can delete own drivers" ON public.drivers FOR DELETE TO authenticated USING (company_id = auth.uid());

-- RLS: Companies can manage their own trucks
CREATE POLICY "Companies can view own trucks" ON public.trucks FOR SELECT TO authenticated USING (company_id = auth.uid());
CREATE POLICY "Companies can insert own trucks" ON public.trucks FOR INSERT TO authenticated WITH CHECK (company_id = auth.uid());
CREATE POLICY "Companies can update own trucks" ON public.trucks FOR UPDATE TO authenticated USING (company_id = auth.uid());
CREATE POLICY "Companies can delete own trucks" ON public.trucks FOR DELETE TO authenticated USING (company_id = auth.uid());

-- RLS: Companies can manage their own free spaces, everyone can view available ones
CREATE POLICY "Companies can manage own spaces" ON public.free_spaces FOR ALL TO authenticated USING (company_id = auth.uid());
CREATE POLICY "Anyone can view available spaces" ON public.free_spaces FOR SELECT TO authenticated USING (status = 'available');

-- Admins can view everything
CREATE POLICY "Admins can view all drivers" ON public.drivers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can view all trucks" ON public.trucks FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can view all spaces" ON public.free_spaces FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Updated_at triggers
CREATE TRIGGER update_drivers_updated_at BEFORE UPDATE ON public.drivers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_trucks_updated_at BEFORE UPDATE ON public.trucks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_free_spaces_updated_at BEFORE UPDATE ON public.free_spaces FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();