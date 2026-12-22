-- Applied directly to the database (migration connection was unavailable). Idempotent.
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS end_time timestamptz,
  ADD COLUMN IF NOT EXISTS provider text,
  ADD COLUMN IF NOT EXISTS ticket_url text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft',
  ADD COLUMN IF NOT EXISTS last_verified_at timestamptz;

ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_status_check;
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_ticket_url_https_check;
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_end_after_start_check;
ALTER TABLE public.events DROP CONSTRAINT IF EXISTS events_published_complete_check;
ALTER TABLE public.events
  ADD CONSTRAINT events_status_check CHECK (status IN ('draft','published','cancelled')),
  ADD CONSTRAINT events_ticket_url_https_check CHECK (ticket_url IS NULL OR ticket_url ~ '^https://[^[:space:]@]+$'),
  ADD CONSTRAINT events_end_after_start_check CHECK (end_time IS NULL OR end_time > event_date),
  ADD CONSTRAINT events_published_complete_check CHECK (status <> 'published' OR (city IS NOT NULL AND last_verified_at IS NOT NULL));

CREATE INDEX IF NOT EXISTS events_status_date_idx ON public.events (status, event_date);

GRANT SELECT ON public.events TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;

DROP POLICY IF EXISTS "Public can view events" ON public.events;
DROP POLICY IF EXISTS "Admins can manage events" ON public.events;
DROP POLICY IF EXISTS "Visitors view published events" ON public.events;
DROP POLICY IF EXISTS "Signed-in users view published events, admins all" ON public.events;
DROP POLICY IF EXISTS "Admins add events" ON public.events;
DROP POLICY IF EXISTS "Admins edit events" ON public.events;
DROP POLICY IF EXISTS "Admins delete events" ON public.events;

CREATE POLICY "Visitors view published events" ON public.events
  FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Signed-in users view published events, admins all" ON public.events
  FOR SELECT TO authenticated
  USING (status = 'published' OR (select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins add events" ON public.events
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins edit events" ON public.events
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins delete events" ON public.events
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
