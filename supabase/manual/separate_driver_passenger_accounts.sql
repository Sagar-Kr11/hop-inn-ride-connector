-- Applied directly to the database (migration connection was unavailable). Idempotent.
UPDATE public.user_roles ur SET role = 'driver'
WHERE ur.role = 'passenger'
  AND EXISTS (SELECT 1 FROM public.drivers d WHERE d.user_id = ur.user_id)
  AND NOT EXISTS (SELECT 1 FROM public.user_roles x WHERE x.user_id = ur.user_id AND x.role = 'driver');

CREATE UNIQUE INDEX IF NOT EXISTS user_roles_one_rider_kind_idx
  ON public.user_roles (user_id) WHERE role IN ('passenger', 'driver');
CREATE INDEX IF NOT EXISTS rides_passenger_id_idx ON public.rides (passenger_id);
CREATE INDEX IF NOT EXISTS ride_passengers_passenger_id_idx ON public.ride_passengers (passenger_id);
CREATE INDEX IF NOT EXISTS drivers_user_id_idx ON public.drivers (user_id);

CREATE OR REPLACE FUNCTION public.enforce_driver_registration()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.rides WHERE passenger_id = NEW.user_id)
     OR EXISTS (SELECT 1 FROM public.ride_passengers WHERE passenger_id = NEW.user_id) THEN
    RAISE EXCEPTION 'This account has already booked rides as a passenger. Please register as a driver with a different account.'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.assign_driver_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.user_roles WHERE user_id = NEW.user_id AND role = 'passenger';
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.user_id, 'driver')
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.enforce_ride_account_kinds()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (TG_OP = 'INSERT' OR NEW.passenger_id IS DISTINCT FROM OLD.passenger_id)
     AND EXISTS (SELECT 1 FROM public.drivers WHERE user_id = NEW.passenger_id) THEN
    RAISE EXCEPTION 'This account is registered as a driver. Please use a passenger account to book rides.'
      USING ERRCODE = 'P0001';
  END IF;
  IF NEW.driver_id IS NOT NULL
     AND (TG_OP = 'INSERT' OR NEW.driver_id IS DISTINCT FROM OLD.driver_id)
     AND NOT EXISTS (SELECT 1 FROM public.drivers WHERE user_id = NEW.driver_id) THEN
    RAISE EXCEPTION 'Only registered drivers can be assigned to a ride.'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.enforce_ride_passenger_kind()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.drivers WHERE user_id = NEW.passenger_id) THEN
    RAISE EXCEPTION 'This account is registered as a driver. Please use a passenger account to join rides.'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.enforce_route_owner_is_driver()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.drivers WHERE user_id = NEW.driver_id) THEN
    RAISE EXCEPTION 'Only registered drivers can save a route.'
      USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

REVOKE EXECUTE ON FUNCTION public.enforce_driver_registration() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.assign_driver_role() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_ride_account_kinds() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_ride_passenger_kind() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_route_owner_is_driver() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS drivers_enforce_registration ON public.drivers;
CREATE TRIGGER drivers_enforce_registration BEFORE INSERT ON public.drivers
  FOR EACH ROW EXECUTE FUNCTION public.enforce_driver_registration();
DROP TRIGGER IF EXISTS drivers_assign_role ON public.drivers;
CREATE TRIGGER drivers_assign_role AFTER INSERT ON public.drivers
  FOR EACH ROW EXECUTE FUNCTION public.assign_driver_role();
DROP TRIGGER IF EXISTS rides_enforce_account_kinds ON public.rides;
CREATE TRIGGER rides_enforce_account_kinds BEFORE INSERT OR UPDATE OF passenger_id, driver_id ON public.rides
  FOR EACH ROW EXECUTE FUNCTION public.enforce_ride_account_kinds();
DROP TRIGGER IF EXISTS ride_passengers_enforce_kind ON public.ride_passengers;
CREATE TRIGGER ride_passengers_enforce_kind BEFORE INSERT OR UPDATE OF passenger_id ON public.ride_passengers
  FOR EACH ROW EXECUTE FUNCTION public.enforce_ride_passenger_kind();
DROP TRIGGER IF EXISTS driver_routes_enforce_owner ON public.driver_routes;
CREATE TRIGGER driver_routes_enforce_owner BEFORE INSERT OR UPDATE OF driver_id ON public.driver_routes
  FOR EACH ROW EXECUTE FUNCTION public.enforce_route_owner_is_driver();
