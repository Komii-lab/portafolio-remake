import { NextRequest, NextResponse } from 'next/server';
import type { Session } from 'next-auth';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';
import { isAutomatedClient, isBenignBot, normalizeIp } from '@/lib/intrusion-detection';
import { TRACKED_EVENTS, type TrackedEvent } from '@/lib/analytics';

export const runtime = 'nodejs';

const supabase = createClient();

const RETENTION_DAYS = 365;

/** IPs que nunca se cuentan (opcional, para cuando no hay sesión de admin). */
const ALLOWLIST = (process.env.ANALYTICS_ALLOWLIST || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

/** Dominios de producción que sí pueden registrar analítica. */
const ALLOWED_HOSTS = (
  process.env.ANALYTICS_HOSTS ||
  'mp-engineer.vercel.app,marlon-pecho.vercel.app,mp-engineer-mps-projects-9c97c06d.vercel.app,mp-engineer-git-main-mps-projects-9c97c06d.vercel.app,mp.engineer,www.mp.engineer'
)
  .split(',')
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

function getIp(request: NextRequest): string {
  return normalizeIp(
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('cf-connecting-ip') ||
      request.headers.get('x-real-ip') ||
      ''
  );
}

export async function POST(request: NextRequest) {
  try {
    // Excluir al administrador: si hay sesión, sus clics no cuentan.
    // (Más fiable que excluir por IP, que cambia con la red móvil/VPN.)
    let hasSession = false;
    try {
      const session = await auth();
      hasSession = Boolean(session?.user);
    } catch {
      hasSession = false;
    }
    if (hasSession) {
      return NextResponse.json({ success: true, ignored: 'admin-session' });
    }

    // Excluir dispositivos marcados del dueño aunque haya expirado la sesión.
    if (request.cookies.get('mp_analytics_ignore')?.value === '1') {
      return NextResponse.json({ success: true, ignored: 'owner-device-cookie' });
    }

    // Respetar Do Not Track / Global Privacy Control.
    if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') {
      return NextResponse.json({ success: true, ignored: 'dnt' });
    }

    // No contar previews de Vercel ni dominios de prueba.
    const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();
    if (ALLOWED_HOSTS.length > 0 && !ALLOWED_HOSTS.includes(host)) {
      return NextResponse.json({ success: true, ignored: 'non-production-host' });
    }

    const userAgent = request.headers.get('user-agent') || '';
    if (userAgent.includes('MPAdminAndroidApp')) {
      return NextResponse.json({ success: true, ignored: 'admin-android-app' });
    }
    if (!userAgent || isBenignBot(userAgent) || isAutomatedClient(userAgent)) {
      return NextResponse.json({ success: true, ignored: 'bot' });
    }

    if (ALLOWLIST.includes(getIp(request))) {
      return NextResponse.json({ success: true, ignored: 'allowlisted' });
    }

    const body = await request.json().catch(() => null);
    const event = body?.event;

    if (!TRACKED_EVENTS.includes(event as TrackedEvent)) {
      return NextResponse.json({ success: true, ignored: 'unknown-event' });
    }

    const path =
      typeof body?.path === 'string' && body.path.startsWith('/')
        ? body.path.slice(0, 200)
        : '/';

    const { error } = await supabase.rpc('increment_site_event', {
      p_event: event,
      p_path: path,
    });

    if (error) {
      console.error('Error tracking event:', error);
      return NextResponse.json({ success: false }, { status: 500 });
    }

    // Feed de notificaciones: solo eventos clave (las visitas se agregan,
    // no generan una notificación cada una).
    if (event !== 'page_view') {
      await supabase.from('site_notifications').insert({ event, path });
    }

    // Limpieza oportunista de datos viejos (~1 % de los eventos).
    if (Math.random() < 0.01) {
      const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      await supabase.from('site_events').delete().lt('day', cutoff);

      const notifCutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('site_notifications').delete().lt('created_at', notifCutoff);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics error:', error);
    // Nunca romper la página del visitante por la analítica.
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

/** Resumen agregado para el panel (solo administradores). */
export async function GET(request: NextRequest) {
  let session: Session | null = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }

  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const requestedDays = Number(new URL(request.url).searchParams.get('days')) || 30;
  const days = Math.min(Math.max(requestedDays, 1), 365);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const { data, error } = await supabase
    .from('site_events')
    .select('event, path, day, count, updated_at')
    .gte('day', since)
    .order('count', { ascending: false })
    .limit(500);

  if (error) {
    console.error('Error reading site events:', error);
    return NextResponse.json({ error: 'No se pudo leer la actividad' }, { status: 500 });
  }

  return NextResponse.json({ days, events: data || [] });
}
