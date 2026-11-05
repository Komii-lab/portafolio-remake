-- ============================================================================
-- fix-database.sql
-- Corrige lo que falta en el esquema actual de Supabase.
-- Ejecutar completo en: Supabase Dashboard > SQL Editor.
-- Es idempotente: se puede volver a ejecutar.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0) CONTACTO: WhatsApp obligatorio y correo opcional
-- ----------------------------------------------------------------------------
-- El formulario ahora pide WhatsApp/celular como dato obligatorio. El correo
-- queda como dato opcional, por eso la columna debe aceptar NULL.
ALTER TABLE public.portfolio_contact
  ADD COLUMN IF NOT EXISTS phone TEXT;

ALTER TABLE public.portfolio_contact
  ADD COLUMN IF NOT EXISTS subject TEXT;

ALTER TABLE public.portfolio_contact
  ALTER COLUMN email DROP NOT NULL;

-- ----------------------------------------------------------------------------
-- 1) ANALÍTICA: unique que necesita el ON CONFLICT del RPC
-- ----------------------------------------------------------------------------
-- Si la tabla ya existía sin UNIQUE, CREATE TABLE IF NOT EXISTS no la agrega.
-- Primero eliminamos posibles duplicados (conservamos la fila más antigua).
DELETE FROM public.site_events a
USING public.site_events b
WHERE a.id > b.id
  AND a.event = b.event
  AND a.path = b.path
  AND a.day = b.day;

CREATE UNIQUE INDEX IF NOT EXISTS site_events_event_path_day_key
  ON public.site_events (event, path, day);

CREATE INDEX IF NOT EXISTS idx_site_events_day
  ON public.site_events (day DESC);

CREATE INDEX IF NOT EXISTS idx_site_events_event_day
  ON public.site_events (event, day DESC);

CREATE INDEX IF NOT EXISTS idx_site_notifications_created_at
  ON public.site_notifications (created_at DESC);

-- Contador atómico por evento + página + día.
CREATE OR REPLACE FUNCTION public.increment_site_event(p_event TEXT, p_path TEXT)
RETURNS void
LANGUAGE sql
SECURITY INVOKER
SET search_path = public
AS $$
  INSERT INTO public.site_events (event, path, day, count, updated_at)
  VALUES (p_event, p_path, CURRENT_DATE, 1, NOW())
  ON CONFLICT (event, path, day)
  DO UPDATE SET count = public.site_events.count + 1, updated_at = NOW();
$$;

REVOKE ALL ON FUNCTION public.increment_site_event(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.increment_site_event(TEXT, TEXT) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_site_event(TEXT, TEXT) TO service_role;

-- ----------------------------------------------------------------------------
-- 2) RLS: activar en todas las tablas y eliminar políticas antiguas
-- ----------------------------------------------------------------------------
ALTER TABLE public.portfolio_project        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projectimage   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skill          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_heroimage      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_company        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_testimonial    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_timeline       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_cv             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_contact        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_intrusion_log      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_events              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_notifications       ENABLE ROW LEVEL SECURITY;

-- Limpia todas las políticas anteriores de estas tablas, incluidas las
-- políticas abiertas que permitían INSERT/DELETE anónimos.
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'portfolio_project',
        'portfolio_projectimage',
        'portfolio_skill',
        'portfolio_heroimage',
        'portfolio_company',
        'portfolio_testimonial',
        'portfolio_timeline',
        'portfolio_cv',
        'portfolio_contact',
        'admin_intrusion_log',
        'site_events',
        'site_notifications'
      ])
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I',
      r.policyname, r.schemaname, r.tablename
    );
  END LOOP;
END $$;

-- Lectura pública solo para contenido que muestra la web.
CREATE POLICY "public_read_projects"
  ON public.portfolio_project FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "public_read_project_images"
  ON public.portfolio_projectimage FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "public_read_skills"
  ON public.portfolio_skill FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "public_read_hero"
  ON public.portfolio_heroimage FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "public_read_timeline"
  ON public.portfolio_timeline FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY "public_read_cv"
  ON public.portfolio_cv FOR SELECT TO anon, authenticated
  USING (true);

-- Los testimonios ocultos no deben ser legibles ni siquiera con la anon key.
CREATE POLICY "public_read_visible_testimonials"
  ON public.portfolio_testimonial FOR SELECT TO anon, authenticated
  USING (is_visible = true);

-- Sin políticas de escritura para anon/authenticated: las escrituras pasan
-- por las API routes con service_role (que omite RLS).
-- portfolio_company, portfolio_contact, admin_intrusion_log, site_events y
-- site_notifications quedan sin lectura pública.

-- Defensa extra: aunque una política quede mal configurada, anon no puede
-- escribir en estas tablas.
REVOKE INSERT, UPDATE, DELETE ON
  public.portfolio_project,
  public.portfolio_projectimage,
  public.portfolio_skill,
  public.portfolio_heroimage,
  public.portfolio_company,
  public.portfolio_testimonial,
  public.portfolio_timeline,
  public.portfolio_cv
FROM anon, authenticated;

-- Estas tablas solo se leen/escriben desde el servidor con service_role.
REVOKE ALL ON
  public.portfolio_contact,
  public.admin_intrusion_log,
  public.site_events,
  public.site_notifications
FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3) BORRADO DE PROYECTOS: las imágenes deben borrarse en cascada
-- ----------------------------------------------------------------------------
ALTER TABLE public.portfolio_projectimage
  DROP CONSTRAINT IF EXISTS portfolio_projectimage_project_id_fkey;

ALTER TABLE public.portfolio_projectimage
  ADD CONSTRAINT portfolio_projectimage_project_id_fkey
  FOREIGN KEY (project_id) REFERENCES public.portfolio_project(id)
  ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_portfolio_projectimage_project_id
  ON public.portfolio_projectimage (project_id);

-- ----------------------------------------------------------------------------
-- 4) ÍNDICES opcionales para las consultas del panel/web
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_portfolio_project_featured
  ON public.portfolio_project (featured) WHERE featured = true;

CREATE INDEX IF NOT EXISTS idx_portfolio_contact_created_at
  ON public.portfolio_contact (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_portfolio_testimonial_created_at
  ON public.portfolio_testimonial (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_portfolio_timeline_sort_order
  ON public.portfolio_timeline (sort_order);

CREATE INDEX IF NOT EXISTS idx_portfolio_skill_category
  ON public.portfolio_skill (category);

-- ----------------------------------------------------------------------------
-- 5) Limpieza de registros viejos con rutas que el código actual ya no acepta
-- ----------------------------------------------------------------------------
-- El middleware solo registra rutas /admin/*. Filas como /dashboard vienen de
-- versiones anteriores o de POSTs directos al endpoint y ya no son válidas.
DELETE FROM public.admin_intrusion_log
WHERE path IS NULL OR path NOT LIKE '/admin%';

-- ============================================================================
-- Requisito: la app debe tener SUPABASE_SERVICE_ROLE_KEY configurado en
-- Vercel. Sin esa clave, las API routes caen al anon key y, con RLS activo,
-- las escrituras/lecturas privadas fallarán.
-- ============================================================================
