DROP POLICY IF EXISTS "Drivers can update their assigned rides" ON public.rides;

CREATE POLICY "Drivers can update their assigned rides"
ON public.rides
FOR UPDATE
TO authenticated
USING (auth.uid() = driver_id)
WITH CHECK (
  auth.uid() = driver_id
  OR (driver_id IS NULL AND status = 'searching'::ride_status)
);