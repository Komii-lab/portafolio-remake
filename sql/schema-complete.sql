-- ============================================================================
-- schema-complete.sql
-- Esquema COMPLETO del portafolio (MP Engineer).
--
-- Cuándo usarlo:
--   Cuando la base de datos está vacía o se creó un proyecto nuevo en
--   Supabase. Crea todas las tablas, políticas RLS, índices, el bucket de
--   storage y los datos por defecto (tema e historial).
--
-- Cómo usarlo:
--   Supabase Dashboard > SQL Editor > New query > pegar todo > Run.
--
-- Es idempotente: se puede ejecutar varias veces sin romper nada.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1) TABLAS
-- ----------------------------------------------------------------------------

-- Proyectos (portada + páginas completas)
CREATE TABLE IF NOT EXISTS public.portfolio_project (
  id                BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  title             TEXT NOT NULL,
  description       TEXT NOT NULL,
  short_description TEXT,
  link              TEXT,
  github_link       TEXT,
  technologies      JSONB NOT NULL DEFAULT '[]'::jsonb,
  status            TEXT NOT NULL DEFAULT 'COMPLETADO',
  project_type      VARCHAR(20) NOT NULL DEFAULT 'personal',
  company           TEXT,
  is_full_page      BOOLEAN NOT NULL DEFAULT false,
  featured          BOOLEAN NOT NULL DEFAULT false,
  content_structure JSONB DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_project_pkey PRIMARY KEY (id),
  CONSTRAINT portfolio_project_status_check
    CHECK (status IN ('COMPLETADO', 'EN DESARROLLO', 'ARCHIVADO'))
);

-- Imágenes de cada proyecto
CREATE TABLE IF NOT EXISTS public.portfolio_projectimage (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  image      TEXT NOT NULL,
  project_id BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_projectimage_pkey PRIMARY KEY (id),
  CONSTRAINT portfolio_projectimage_project_id_fkey
    FOREIGN KEY (project_id) REFERENCES public.portfolio_project(id) ON DELETE CASCADE
);

-- Skills
CREATE TABLE IF NOT EXISTS public.portfolio_skill (
  id          BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,
  proficiency INTEGER NOT NULL DEFAULT 50,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_skill_pkey PRIMARY KEY (id),
  CONSTRAINT portfolio_skill_proficiency_check CHECK (proficiency BETWEEN 0 AND 100)
);

-- Imágenes del hero / portada
CREATE TABLE IF NOT EXISTS public.portfolio_heroimage (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  image      TEXT NOT NULL,
  title      TEXT,
  "order"    INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_heroimage_pkey PRIMARY KEY (id)
);

-- Empresas
CREATE TABLE IF NOT EXISTS public.portfolio_company (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_company_pkey PRIMARY KEY (id)
);

-- Testimonios / recomendaciones
CREATE TABLE IF NOT EXISTS public.portfolio_testimonial (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  name       TEXT NOT NULL,
  role       TEXT,
  company    TEXT,
  message    TEXT NOT NULL,
  rating     INTEGER NOT NULL DEFAULT 5,
  image      TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_testimonial_pkey PRIMARY KEY (id),
  CONSTRAINT portfolio_testimonial_rating_check CHECK (rating BETWEEN 1 AND 5)
);

-- Timeline (experiencia y educación)
CREATE TABLE IF NOT EXISTS public.portfolio_timeline (
  id          BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  title       TEXT NOT NULL,
  subtitle    TEXT NOT NULL,
  description TEXT,
  date        TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('work', 'education')),
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_timeline_pkey PRIMARY KEY (id)
);

-- CV vigente (guarda la URL del PDF)
CREATE TABLE IF NOT EXISTS public.portfolio_cv (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  url        TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_cv_pkey PRIMARY KEY (id)
);

-- Mensajes del formulario de contacto
CREATE TABLE IF NOT EXISTS public.portfolio_contact (
  id         BIGINT GENERATED ALWAYS AS IDENTITY NOT NULL,
  name       TEXT NOT NULL,
  phone      TEXT,
  email      TEXT,
  subject    TEXT,
  message    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT portfolio_contact_pkey PRIMARY KEY (id)
);

-- Ajustes de tema (color de acento, estilo de botones)
CREATE TABLE IF NOT EXISTS public.portfolio_theme_settings (
  id                 INTEGER PRIMARY KEY DEFAULT 1,
  preset_name        TEXT NOT NULL DEFAULT 'amber',
  primary_color      TEXT NOT NULL DEFAULT '#f59e0b',
  primary_hover      TEXT NOT NULL DEFAULT '#d97706',
  primary_foreground TEXT NOT NULL DEFAULT '#09090b',
  glow_enabled       BOOLEAN NOT NULL DEFAULT true,
  button_style       TEXT NOT NULL DEFAULT 'solid',
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Analítica agregada por evento + página + día
CREATE TABLE IF NOT EXISTS public.site_events (
  id         BIGSERIAL PRIMARY KEY,
  event      TEXT NOT NULL,
  path       TEXT NOT NULL DEFAULT '/',
  day        DATE NOT NULL DEFAULT CURRENT_DATE,
  count      INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event, path, day)
);

-- Feed de notificaciones del panel/APK
CREATE TABLE IF NOT EXISTS public.site_notifications (
  id         BIGSERIAL PRIMARY KEY,
  event      TEXT NOT NULL,
  path       TEXT NOT NULL DEFAULT '/',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Intentos de acceso al panel (seguridad)
CREATE TABLE IF NOT EXISTS public.admin_intrusion_log (
  id         BIGSERIAL PRIMARY KEY,
  ip         TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  path       TEXT NOT NULL DEFAULT '',
  location   JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2) MIGRACIONES SUAVES (por si la tabla ya existía con menos columnas)
-- ----------------------------------------------------------------------------
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS short_description TEXT;
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS github_link TEXT;
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS project_type VARCHAR(20) DEFAULT 'personal';
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS is_full_page BOOLEAN DEFAULT false;
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE public.portfolio_project ADD COLUMN IF NOT EXISTS content_structure JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.portfolio_project ALTER COLUMN created_at SET DEFAULT NOW();

ALTER TABLE public.portfolio_testimonial ADD COLUMN IF NOT EXISTS role TEXT;
ALTER TABLE public.portfolio_testimonial ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE public.portfolio_testimonial ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.portfolio_testimonial ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

ALTER TABLE public.portfolio_contact ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.portfolio_contact ADD COLUMN IF NOT EXISTS subject TEXT;
ALTER TABLE public.portfolio_contact ALTER COLUMN email DROP NOT NULL;

-- ----------------------------------------------------------------------------
-- 3) ÍNDICES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_portfolio_projectimage_project_id
  ON public.portfolio_projectimage (project_id);
CREATE INDEX IF NOT EXISTS idx_portfolio_project_featured
  ON public.portfolio_project (featured) WHERE featured = true;
CREATE INDEX IF NOT EXISTS idx_portfolio_project_created_at
  ON public.portfolio_project (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_portfolio_contact_created_at
  ON public.portfolio_contact (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_portfolio_testimonial_created_at
  ON public.portfolio_testimonial (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_portfolio_timeline_sort_order
  ON public.portfolio_timeline (sort_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_skill_category
  ON public.portfolio_skill (category);
CREATE INDEX IF NOT EXISTS idx_site_events_day
  ON public.site_events (day DESC);
CREATE INDEX IF NOT EXISTS idx_site_events_event_day
  ON public.site_events (event, day DESC);
CREATE INDEX IF NOT EXISTS idx_site_notifications_created_at
  ON public.site_notifications (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intrusion_created_at
  ON public.admin_intrusion_log (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intrusion_ip_created_at
  ON public.admin_intrusion_log (ip, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_intrusion_ip_path_created_at
  ON public.admin_intrusion_log (ip, path, created_at DESC);

-- ----------------------------------------------------------------------------
-- 4) RPC para analítica (incremento atómico)
-- ----------------------------------------------------------------------------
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
-- 5) RLS Y POLÍTICAS
--    Lectura pública solo del contenido que muestra la web.
--    Todas las escrituras van por las API routes con service_role.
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
ALTER TABLE public.portfolio_theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_intrusion_log      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_events              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_notifications       ENABLE ROW LEVEL SECURITY;

-- Borra políticas antiguas (incluidas las abiertas de versiones viejas)
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'portfolio_project', 'portfolio_projectimage', 'portfolio_skill',
        'portfolio_heroimage', 'portfolio_company', 'portfolio_testimonial',
        'portfolio_timeline', 'portfolio_cv', 'portfolio_contact',
        'portfolio_theme_settings', 'admin_intrusion_log', 'site_events',
        'site_notifications'
      ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I',
      r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

CREATE POLICY "public_read_projects"
  ON public.portfolio_project FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_project_images"
  ON public.portfolio_projectimage FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_skills"
  ON public.portfolio_skill FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_hero"
  ON public.portfolio_heroimage FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_timeline"
  ON public.portfolio_timeline FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_cv"
  ON public.portfolio_cv FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "public_read_theme_settings"
  ON public.portfolio_theme_settings FOR SELECT TO anon, authenticated USING (true);

-- Los testimonios ocultos no deben leerse ni con la anon key.
CREATE POLICY "public_read_visible_testimonials"
  ON public.portfolio_testimonial FOR SELECT TO anon, authenticated
  USING (is_visible = true);

-- Defensa extra: anon/authenticated no pueden escribir contenido.
REVOKE INSERT, UPDATE, DELETE ON
  public.portfolio_project,
  public.portfolio_projectimage,
  public.portfolio_skill,
  public.portfolio_heroimage,
  public.portfolio_company,
  public.portfolio_testimonial,
  public.portfolio_timeline,
  public.portfolio_cv,
  public.portfolio_theme_settings
FROM anon, authenticated;

-- Estas tablas solo se leen/escriben desde el servidor.
REVOKE ALL ON
  public.portfolio_contact,
  public.admin_intrusion_log,
  public.site_events,
  public.site_notifications
FROM anon, authenticated;

-- ----------------------------------------------------------------------------
-- 6) STORAGE: bucket público para imágenes y CV
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-images', 'portfolio-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "portfolio_images_public_read" ON storage.objects;
CREATE POLICY "portfolio_images_public_read"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'portfolio-images');

-- Las subidas/borrados los hace la API con service_role (omite RLS).

-- ----------------------------------------------------------------------------
-- 7) DATOS POR DEFECTO
-- ----------------------------------------------------------------------------
INSERT INTO public.portfolio_theme_settings
  (id, preset_name, primary_color, primary_hover, primary_foreground, glow_enabled, button_style)
VALUES (1, 'amber', '#f59e0b', '#d97706', '#09090b', true, 'solid')
ON CONFLICT (id) DO NOTHING;

-- Timeline inicial (solo si la tabla está vacía)
INSERT INTO public.portfolio_timeline (title, subtitle, description, date, type, sort_order)
SELECT * FROM (VALUES
  ('Desarrollador Full-Stack', 'Consigueventas - Agencia de Marketing Digital',
   'Lidero el desarrollo y mantenimiento de ecosistemas web profesionales, desde sitios corporativos hasta e-commerce complejos. Mi enfoque principal es la optimización de performance y la creación de interfaces modernas que impulsan la conversión de clientes. Proyectos clave: pvelectronica.com.pe, effetha.com, consigueventas.com. Stack: Next.js, React, WordPress Avanzado.',
   '2025 — Presente', 'work', 1),
  ('Co-Founder y Desarrollador Principal', 'Ventify - Plataforma SaaS de Gestión de Ventas',
   'Diseño y mantengo la arquitectura técnica de una solución SaaS que automatiza inventarios y ventas. He logrado que negocios locales incrementen su eficiencia operativa y sus ventas significativamente mediante la digitalización. Impacto: Arquitectura escalable y gestión de flujos de pago integrados. Stack: React, Firebase, Stripe, PostgreSQL.',
   '2024 — Presente', 'work', 2),
  ('Voluntario de Sistemas', 'Poder Judicial de Ica',
   'Apoyo técnico especializado en el área de sistemas, colaborando en la gestión de infraestructura digital y soporte técnico dentro de la institución para optimizar los procesos judiciales electrónicos. Enfoque: Soporte de sistemas, gestión de redes y software institucional.',
   '2025 (Periodo de 6 meses)', 'work', 3),
  ('Desarrollador Web Freelance', 'Proyectos Independientes',
   'Cuatro años brindando soluciones digitales a medida para pymes y emprendedores. Especializado en el despliegue rápido de sitios web funcionales, seguros y optimizados para SEO. Experiencia: Más de 10 proyectos entregados con éxito en diversos sectores.',
   '2021 — Presente', 'work', 4),
  ('Ingeniería de Sistemas e Informática', 'Universidad Tecnológica del Perú (UTP)',
   'Formación técnica sólida con énfasis en ingeniería de software, seguridad de la información y gestión de proyectos tecnológicos en el Perú.',
   'En curso (Ciclo Final)', 'education', 5)
) AS seed(title, subtitle, description, date, type, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.portfolio_timeline);

-- ----------------------------------------------------------------------------
-- 8) VERIFICACIÓN: debe devolver 13 tablas
-- ----------------------------------------------------------------------------
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'portfolio_project', 'portfolio_projectimage', 'portfolio_skill',
    'portfolio_heroimage', 'portfolio_company', 'portfolio_testimonial',
    'portfolio_timeline', 'portfolio_cv', 'portfolio_contact',
    'portfolio_theme_settings', 'site_events', 'site_notifications',
    'admin_intrusion_log'
  )
ORDER BY tablename;
