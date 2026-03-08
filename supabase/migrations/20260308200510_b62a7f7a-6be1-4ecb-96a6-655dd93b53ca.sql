
-- Recreate all critical triggers

-- 1. Profile auto-creation trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Load number generation trigger
DROP TRIGGER IF EXISTS trigger_generate_load_number ON public.loads;
CREATE TRIGGER trigger_generate_load_number
  BEFORE INSERT ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_load_number();

-- 3. Booking notification trigger
DROP TRIGGER IF EXISTS trigger_notify_on_booking ON public.bookings;
CREATE TRIGGER trigger_notify_on_booking
  AFTER INSERT OR UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_booking();

-- 4. Load status notification trigger
DROP TRIGGER IF EXISTS trigger_notify_on_load_status ON public.loads;
CREATE TRIGGER trigger_notify_on_load_status
  AFTER UPDATE ON public.loads
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_load_status();

-- 5. Updated_at triggers for all tables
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
