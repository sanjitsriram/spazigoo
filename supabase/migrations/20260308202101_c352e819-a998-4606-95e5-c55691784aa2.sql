-- Recreate all PUBLIC table triggers (skip auth.users which is reserved)

-- Load number generation
DROP TRIGGER IF EXISTS trigger_generate_load_number ON public.loads;
CREATE TRIGGER trigger_generate_load_number
  BEFORE INSERT ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_load_number();

-- Booking notifications
DROP TRIGGER IF EXISTS trigger_notify_on_booking ON public.bookings;
CREATE TRIGGER trigger_notify_on_booking
  AFTER INSERT OR UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_booking();

-- Load status notifications
DROP TRIGGER IF EXISTS trigger_notify_on_load_status ON public.loads;
CREATE TRIGGER trigger_notify_on_load_status
  AFTER UPDATE ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_load_status();

-- Updated_at triggers
DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.loads;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.bookings;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.trucks;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.trucks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.drivers;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.drivers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.free_spaces;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.free_spaces
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trigger_update_updated_at ON public.profiles;
CREATE TRIGGER trigger_update_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();