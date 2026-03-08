
-- ePOD (Electronic Proof of Delivery) table
CREATE TABLE public.epod (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  load_id uuid NOT NULL REFERENCES public.loads(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  driver_id uuid REFERENCES public.drivers(id) ON DELETE SET NULL,
  submitted_by uuid NOT NULL,
  recipient_name text,
  signature_url text,
  gps_lat numeric,
  gps_lng numeric,
  gps_accuracy numeric,
  notes text,
  photo_urls text[] DEFAULT '{}',
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.epod ENABLE ROW LEVEL SECURITY;

-- Drivers can insert ePOD for their loads
CREATE POLICY "Drivers can insert epod" ON public.epod
FOR INSERT TO authenticated
WITH CHECK (submitted_by = auth.uid() OR submitted_by IN (
  SELECT d.id FROM drivers d WHERE d.email = get_auth_email()
));

-- Users can view ePOD for their loads
CREATE POLICY "Companies can view epod for own loads" ON public.epod
FOR SELECT TO authenticated
USING (
  load_id IN (SELECT id FROM loads WHERE company_id = auth.uid())
  OR submitted_by = auth.uid()
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Business users can view ePOD for their bookings
CREATE POLICY "Business can view epod for bookings" ON public.epod
FOR SELECT TO authenticated
USING (
  booking_id IN (SELECT id FROM bookings WHERE business_id = auth.uid())
);

-- Create storage bucket for ePOD files
INSERT INTO storage.buckets (id, name, public) VALUES ('epod', 'epod', true);

-- Storage policies for epod bucket
CREATE POLICY "Authenticated users can upload epod files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'epod');

CREATE POLICY "Anyone can view epod files"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'epod');

-- Enable realtime for epod
ALTER PUBLICATION supabase_realtime ADD TABLE public.epod;
