CREATE TABLE IF NOT EXISTS admin_intrusion_log (
  id BIGSERIAL PRIMARY KEY,
  ip TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  location JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para que la deduplicación y la limpieza por fecha no hagan
-- sequential scans sobre toda la tabla (clave en el plan gratuito).
CREATE INDEX IF NOT EXISTS idx_intrusion_created_at
  ON admin_intrusion_log (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_intrusion_ip_created_at
  ON admin_intrusion_log (ip, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_intrusion_ip_path_created_at
  ON admin_intrusion_log (ip, path, created_at DESC);

ALTER TABLE admin_intrusion_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access" ON admin_intrusion_log;
CREATE POLICY "Service role full access" ON admin_intrusion_log
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can read" ON admin_intrusion_log;
CREATE POLICY "Authenticated users can read" ON admin_intrusion_log
  FOR SELECT USING (auth.role() = 'authenticated');

-- Retención: el API borra registros con más de 90 días de forma oportunista.
-- Si prefieres una limpieza programada y tienes pg_cron habilitado:
--
-- SELECT cron.schedule(
--   'purge-intrusion-log',
--   '0 4 * * *',
--   $$ DELETE FROM admin_intrusion_log WHERE created_at < NOW() - INTERVAL '90 days' $$
-- );
