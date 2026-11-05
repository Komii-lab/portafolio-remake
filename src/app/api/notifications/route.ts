import { NextRequest, NextResponse } from 'next/server';
import type { Session } from 'next-auth';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

export const runtime = 'nodejs';

const supabase = createClient();

/**
 * Token opcional para que el APK (u otro cliente) pueda consultar las
 * notificaciones sin cookie de navegador:
 *
 *   Authorization: Bearer <NOTIFICATIONS_API_TOKEN>
 *
 * Si no se configura, solo funciona con una sesión de admin.
 */
const API_TOKEN = process.env.NOTIFICATIONS_API_TOKEN || '';

async function isAuthorized(request: NextRequest): Promise<boolean> {
  if (API_TOKEN) {
    const bearer = (request.headers.get('authorization') || '')
      .replace(/^Bearer\s+/i, '')
      .trim();
    if (bearer && bearer === API_TOKEN) return true;
  }

  try {
    const session: Session | null = await auth();
    return Boolean(session?.user);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const after = Math.max(Number(params.get('after')) || 0, 0);
  const limit = Math.min(Math.max(Number(params.get('limit')) || 30, 1), 100);

  let query = supabase
    .from('site_notifications')
    .select('id, event, path, created_at');

  if (after > 0) query = query.gt('id', after);

  const { data, error } = await query
    .order('id', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error reading notifications:', error);
    return NextResponse.json({ error: 'No se pudieron leer las notificaciones' }, { status: 500 });
  }

  const notifications = data || [];
  const latestId = notifications.length
    ? Math.max(after, ...notifications.map((item) => item.id as number))
    : after;

  const today = new Date().toISOString().slice(0, 10);
  const { data: todayRows } = await supabase
    .from('site_events')
    .select('count')
    .eq('event', 'page_view')
    .eq('day', today)
    .limit(200);

  const visitsToday = (todayRows || []).reduce(
    (sum, row) => sum + (Number(row.count) || 0),
    0
  );

  return NextResponse.json({ notifications, latestId, visitsToday });
}
