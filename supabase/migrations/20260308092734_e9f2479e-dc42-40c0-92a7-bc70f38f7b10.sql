
ALTER TABLE public.free_spaces
  ADD COLUMN IF NOT EXISTS equipment_type text DEFAULT 'curtainside',
  ADD COLUMN IF NOT EXISTS loading_type text DEFAULT 'rear',
  ADD COLUMN IF NOT EXISTS load_type text DEFAULT 'partial',
  ADD COLUMN IF NOT EXISTS stackable boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS max_pallets integer DEFAULT null,
  ADD COLUMN IF NOT EXISTS pickup_time_start text DEFAULT null,
  ADD COLUMN IF NOT EXISTS pickup_time_end text DEFAULT null,
  ADD COLUMN IF NOT EXISTS total_capacity_kg numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_capacity_cbm numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS used_capacity_kg numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS used_capacity_cbm numeric DEFAULT 0,
  ADD COLUMN IF NOT EXISTS existing_cargo_description text DEFAULT null,
  ADD COLUMN IF NOT EXISTS contact_name text DEFAULT null,
  ADD COLUMN IF NOT EXISTS contact_phone text DEFAULT null;
