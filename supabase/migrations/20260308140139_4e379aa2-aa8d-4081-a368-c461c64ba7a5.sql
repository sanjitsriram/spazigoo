
-- Add waypoint_cities column to free_spaces for intermediate route stops
-- E.g. route A→D with stops at B and C: origin=A, destination=D, waypoint_cities=['B','C']
ALTER TABLE public.free_spaces ADD COLUMN IF NOT EXISTS waypoint_cities text[] DEFAULT '{}';

-- Add a comment for clarity
COMMENT ON COLUMN public.free_spaces.waypoint_cities IS 'Intermediate cities along the route between origin and destination, enabling partial route matching for MSME bookings';
