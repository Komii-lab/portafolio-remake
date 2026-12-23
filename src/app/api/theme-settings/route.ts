import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
};

const DEFAULT_THEME_SETTINGS = {
  id: 1,
  preset_name: 'amber',
  primary_color: '#f59e0b',
  primary_hover: '#d97706',
  primary_foreground: '#09090b',
  glow_enabled: true,
  button_style: 'solid',
  updated_at: new Date().toISOString()
};

export async function GET() {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from('portfolio_theme_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error) {
      if (error.code === 'PGRST116' || error.code === '42P01') {
        return NextResponse.json(DEFAULT_THEME_SETTINGS, { headers: PUBLIC_CACHE_HEADERS });
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || DEFAULT_THEME_SETTINGS, { headers: PUBLIC_CACHE_HEADERS });
  } catch {
    return NextResponse.json(DEFAULT_THEME_SETTINGS, { headers: PUBLIC_CACHE_HEADERS });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient();

  try {
    const body = await request.json();
    const {
      preset_name = 'amber',
      primary_color = '#f59e0b',
      primary_hover = '#d97706',
      primary_foreground = '#09090b',
      glow_enabled = true,
      button_style = 'solid'
    } = body;

    const updatePayload = {
      id: 1,
      preset_name,
      primary_color,
      primary_hover,
      primary_foreground,
      glow_enabled: Boolean(glow_enabled),
      button_style,
      updated_at: new Date().toISOString()
    };

    const { data, error: dbError } = await supabase
      .from('portfolio_theme_settings')
      .upsert(updatePayload)
      .select()
      .single();

    if (dbError) {
      if (dbError.code === '42P01') {
        return NextResponse.json({
          ...updatePayload,
          warning: 'La tabla portfolio_theme_settings no existe aún en Supabase; los estilos se mantendrán en caché local.'
        });
      }
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error updating theme settings' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  return POST(request);
}
