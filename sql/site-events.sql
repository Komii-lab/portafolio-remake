CREATE TABLE IF NOT EXISTS site_events (
  id BIGSERIAL PRIMARY KEY,
  event TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  day DATE NOT NULL DEFAULT CURRENT_DATE,
  count INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event, path, day)
);

CREATE INDEX IF NOT EXISTS idx_site_events_day
  ON site_events (day DESC);

CREATE INDEX IF NOT EXISTS idx_site_events_event_day
  ON site_events (event, day DESC);

-- Incremento atómico: una fila por evento + página + día.
CREATE OR REPLACE FUNCTION increment_site_event(p_event TEXT, p_path TEXT)
RETURNS void
LANGUAGE sql
AS $$
  INSERT INTO site_events (event, path, day, count, updated_at)
  VALUES (p_event, p_path, CURRENT_DATE, 1, NOW())
  ON CONFLICT (event, path, day)
  DO UPDATE SET count = site_events.count + 1, updated_at = NOW();
$$;

-- La tabla solo se usa desde el API con service_role.
ALTER TABLE site_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON FUNCTION increment_site_event(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION increment_site_event(TEXT, TEXT) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION increment_site_event(TEXT, TEXT) TO service_role;

-- Retención: el API borra registros con más de 365 días.
