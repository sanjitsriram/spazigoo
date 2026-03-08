
-- Attach notification triggers to bookings and loads tables
CREATE TRIGGER trigger_notify_on_booking
  AFTER INSERT OR UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_booking();

CREATE TRIGGER trigger_notify_on_load_status
  AFTER UPDATE ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_load_status();
