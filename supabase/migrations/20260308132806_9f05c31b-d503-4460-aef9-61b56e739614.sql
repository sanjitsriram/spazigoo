
-- Create notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  description text,
  reference_id uuid,
  reference_type text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

-- Users can update (mark read) their own notifications
CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid());

-- Allow system inserts via triggers (security definer functions will insert)
-- No direct INSERT policy needed since triggers use SECURITY DEFINER

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Trigger function: notify on new booking
CREATE OR REPLACE FUNCTION public.notify_on_booking()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Notify transport company about new booking
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications (user_id, type, title, description, reference_id, reference_type)
    VALUES (
      NEW.transport_company_id,
      'booking',
      'New booking request',
      COALESCE(NEW.pickup_city, '') || ' → ' || COALESCE(NEW.delivery_city, '') || ' • ' || COALESCE(NEW.cargo_description, 'Cargo'),
      NEW.id,
      'booking'
    );
  END IF;

  -- Notify business about booking status changes
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    IF NEW.status = 'confirmed' THEN
      INSERT INTO public.notifications (user_id, type, title, description, reference_id, reference_type)
      VALUES (
        NEW.business_id,
        'success',
        'Booking confirmed!',
        COALESCE(NEW.pickup_city, '') || ' → ' || COALESCE(NEW.delivery_city, '') || ' has been accepted',
        NEW.id,
        'booking'
      );
    ELSIF NEW.status = 'rejected' THEN
      INSERT INTO public.notifications (user_id, type, title, description, reference_id, reference_type)
      VALUES (
        NEW.business_id,
        'warning',
        'Booking declined',
        COALESCE(NEW.pickup_city, '') || ' → ' || COALESCE(NEW.delivery_city, '') || ' was not accepted',
        NEW.id,
        'booking'
      );
    ELSIF NEW.status = 'cancelled' THEN
      INSERT INTO public.notifications (user_id, type, title, description, reference_id, reference_type)
      VALUES (
        NEW.transport_company_id,
        'warning',
        'Booking cancelled',
        COALESCE(NEW.pickup_city, '') || ' → ' || COALESCE(NEW.delivery_city, '') || ' was cancelled by shipper',
        NEW.id,
        'booking'
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger function: notify on load status change
CREATE OR REPLACE FUNCTION public.notify_on_load_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    -- Notify company owner
    INSERT INTO public.notifications (user_id, type, title, description, reference_id, reference_type)
    VALUES (
      NEW.company_id,
      CASE 
        WHEN NEW.status = 'delivered' THEN 'success'
        WHEN NEW.status = 'in_transit' THEN 'info'
        WHEN NEW.status = 'picked_up' THEN 'info'
        ELSE 'info'
      END,
      CASE
        WHEN NEW.status = 'delivered' THEN 'Load ' || NEW.load_number || ' delivered'
        WHEN NEW.status = 'in_transit' THEN 'Load ' || NEW.load_number || ' in transit'
        WHEN NEW.status = 'picked_up' THEN 'Load ' || NEW.load_number || ' picked up'
        WHEN NEW.status = 'assigned' THEN 'Load ' || NEW.load_number || ' assigned'
        ELSE 'Load ' || NEW.load_number || ' status: ' || NEW.status
      END,
      COALESCE(NEW.pickup_city, '') || ' → ' || COALESCE(NEW.delivery_city, ''),
      NEW.id,
      'load'
    );
  END IF;
  RETURN NEW;
END;
$$;

-- Create triggers
CREATE TRIGGER on_booking_change
  AFTER INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_booking();

CREATE TRIGGER on_load_status_change
  AFTER UPDATE ON public.loads
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_load_status();
