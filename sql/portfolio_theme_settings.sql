-- Create table for dynamic theme and accent color settings
CREATE TABLE IF NOT EXISTS public.portfolio_theme_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    preset_name TEXT NOT NULL DEFAULT 'amber',
    primary_color TEXT NOT NULL DEFAULT '#f59e0b',
    primary_hover TEXT NOT NULL DEFAULT '#d97706',
    primary_foreground TEXT NOT NULL DEFAULT '#09090b',
    glow_enabled BOOLEAN NOT NULL DEFAULT true,
    button_style TEXT NOT NULL DEFAULT 'solid',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.portfolio_theme_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access
DROP POLICY IF EXISTS "Public Read Theme Settings" ON public.portfolio_theme_settings;
CREATE POLICY "Public Read Theme Settings" ON public.portfolio_theme_settings FOR SELECT USING (true);

-- Allow authenticated admin write access
DROP POLICY IF EXISTS "Admin All Theme Settings" ON public.portfolio_theme_settings;
CREATE POLICY "Admin All Theme Settings" ON public.portfolio_theme_settings FOR ALL USING (auth.role() = 'authenticated');

-- Insert initial default row if not exists
INSERT INTO public.portfolio_theme_settings (id, preset_name, primary_color, primary_hover, primary_foreground, glow_enabled, button_style)
VALUES (1, 'amber', '#f59e0b', '#d97706', '#09090b', true, 'solid')
ON CONFLICT (id) DO NOTHING;
