
CREATE TABLE public.loads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  load_number text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  
  -- Customer / Shipper
  customer_name text,
  customer_company text,
  customer_phone text,
  customer_email text,
  reference_number text,
  
  -- Pickup
  pickup_city text NOT NULL,
  pickup_address text,
  pickup_date date NOT NULL,
  pickup_time_start text,
  pickup_time_end text,
  pickup_contact_name text,
  pickup_contact_phone text,
  pickup_notes text,
  pickup_lat numeric,
  pickup_lng numeric,
  
  -- Delivery
  delivery_city text NOT NULL,
  delivery_address text,
  delivery_date date,
  delivery_time_start text,
  delivery_time_end text,
  delivery_contact_name text,
  delivery_contact_phone text,
  delivery_notes text,
  delivery_lat numeric,
  delivery_lng numeric,
  
  -- Cargo
  cargo_description text NOT NULL,
  commodity_type text DEFAULT 'general',
  weight_kg numeric DEFAULT 0,
  volume_cbm numeric DEFAULT 0,
  pallet_count integer DEFAULT 0,
  piece_count integer DEFAULT 0,
  is_hazmat boolean DEFAULT false,
  hazmat_class text,
  is_fragile boolean DEFAULT false,
  is_stackable boolean DEFAULT false,
  temperature_controlled boolean DEFAULT false,
  temp_min numeric,
  temp_max numeric,
  requires_adr boolean DEFAULT false,
  
  -- Assignment
  truck_id uuid REFERENCES public.trucks(id) ON DELETE SET NULL,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  
  -- Pricing
  rate numeric,
  rate_currency text DEFAULT 'EUR',
  payment_terms text DEFAULT 'net_30',
  bol_number text,
  
  -- Instructions
  driver_instructions text,
  
  -- Timestamps
  assigned_at timestamptz,
  picked_up_at timestamptz,
  in_transit_at timestamptz,
  delivered_at timestamptz,
  invoiced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.loads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Companies can manage own loads"
  ON public.loads FOR ALL TO authenticated
  USING (company_id = auth.uid())
  WITH CHECK (company_id = auth.uid());

CREATE POLICY "Admins can view all loads"
  ON public.loads FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Drivers can view assigned loads"
  ON public.loads FOR SELECT TO authenticated
  USING (driver_id IN (
    SELECT id FROM public.drivers WHERE company_id = auth.uid()
  ));

-- Auto-generate load numbers
CREATE OR REPLACE FUNCTION public.generate_load_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = 'public'
AS $$
DECLARE
  next_num integer;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(load_number FROM 4) AS integer)), 0) + 1
  INTO next_num
  FROM public.loads
  WHERE company_id = NEW.company_id;
  
  IF NEW.load_number IS NULL OR NEW.load_number = '' THEN
    NEW.load_number := 'LD-' || LPAD(next_num::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_load_number
  BEFORE INSERT ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_load_number();

-- Updated_at trigger
CREATE TRIGGER update_loads_updated_at
  BEFORE UPDATE ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
