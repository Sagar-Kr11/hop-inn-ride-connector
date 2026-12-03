# Project rules

- Do not install PostGIS (or any extension that creates tables) in the `public` schema. Why: its `spatial_ref_sys` table is platform-owned, cannot get RLS, and is exposed through the Data API. PostGIS was dropped from the live database (outside the migration files, because the migration connection was unavailable); the old `CREATE EXTENSION postgis` migration is stale. Distances are computed in app code from numeric lat/lng columns. If spatial SQL is ever needed, create the extension in the `extensions` schema.
