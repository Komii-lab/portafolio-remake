import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import {
  classifyIntrusion,
  isPrivateIp,
  normalizeIp,
  type IntrusionLocation,
  type StoredThreat,
} from '@/lib/intrusion-detection';
import { auth } from '@/lib/auth';

export const runtime = 'nodejs';

const supabase = createClient();

/** Ventana para agrupar eventos repetidos de la misma IP/ruta. */
const DEDUPE_WINDOW_MS = 10 * 60 * 1000;
/** Máximo de filas que se aceptan por IP en 24 h (salvo amenazas críticas). */
const MAX_ROWS_PER_IP_DAY = 25;
/** Retención por defecto. */
const RETENTION_DAYS = Number(process.env.INTRUSION_RETENTION_DAYS || 90);

/** IPs de confianza (separadas por coma) que nunca deben registrarse. */
const ALLOWLIST = (process.env.INTRUSION_ALLOWLIST || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

/**
 * Si se configura, solo se aceptan eventos enviados por el middleware (que
 * incluye este secreto). Evita que terceros inunden la tabla llamando al
 * endpoint público directamente.
 */
const INTERNAL_SECRET = process.env.INTRUSION_LOG_SECRET || '';

/**
 * Lectura para el panel. Usa service_role, así la tabla puede tener RLS
 * activo sin exponer IPs/user-agents a la anon key.
 */
export async function GET(request: NextRequest) {
  const session = await auth().catch(() => null);
  if (!session?.user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const limit = Math.min(
    Math.max(Number(new URL(request.url).searchParams.get('limit')) || 100, 1),
    500
  );

  const { data, error } = await supabase
    .from('admin_intrusion_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error reading intrusion log:', error);
    return NextResponse.json({ error: 'No se pudo leer el registro' }, { status: 500 });
  }

  return NextResponse.json(data || []);
}

type GeoCacheEntry = { location: IntrusionLocation | null; expires: number };
const geoCache = new Map<string, GeoCacheEntry>();
const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const GEO_CACHE_MAX = 500;

function getClientIp(
  request: NextRequest,
  bodyIp?: unknown,
  trustBodyIp = false
): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();

  // En el fetch interno del middleware, `x-forwarded-for` es la IP del
  // servidor/edge (p. ej. AWS São Paulo), no la del visitante. Por eso el
  // middleware manda `_forwardedIp`; solo se confía en él si el secreto es
  // válido.
  const candidate =
    trustBodyIp && typeof bodyIp === 'string' && bodyIp
      ? bodyIp
      : forwarded ||
        request.headers.get('cf-connecting-ip') ||
        request.headers.get('x-real-ip') ||
        '';

  return normalizeIp(candidate);
}

function sanitize(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : '';
}

async function geolocate(ip: string): Promise<IntrusionLocation | null> {
  const cached = geoCache.get(ip);
  if (cached && cached.expires > Date.now()) return cached.location;

  let location: IntrusionLocation | null = null;

  if (ip && !isPrivateIp(ip)) {
    try {
      const res = await fetch(
        `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,country,regionName,city,isp,org,as`,
        { signal: AbortSignal.timeout(2500) }
      );
      const data = await res.json();
      if (data?.status === 'success') {
        location = {
          country: data.country,
          region: data.regionName,
          city: data.city,
          isp: data.isp,
          org: data.org,
          as: data.as,
        };
      }
    } catch {
      // La geolocalización es opcional: nunca debe bloquear el registro.
    }
  }

  if (geoCache.size >= GEO_CACHE_MAX) {
    const firstKey = geoCache.keys().next().value;
    if (firstKey) geoCache.delete(firstKey);
  }
  geoCache.set(ip, { location, expires: Date.now() + GEO_CACHE_TTL_MS });

  return location;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    const path = sanitize(body.path, 200) || '/admin';
    const userAgent = sanitize(
      request.headers.get('user-agent') || body._userAgent,
      512
    );
    const attempts = Number(body.attempts) || 0;
    const reason = sanitize(body.reason, 40);

    const isMiddlewareEvent = reason !== 'failed_login';
    const providedSecret = request.headers.get('x-intrusion-key') || '';
    const hasValidSecret =
      Boolean(INTERNAL_SECRET) && providedSecret === INTERNAL_SECRET;

    // Los eventos del middleware (acceso no autorizado al panel) solo se
    // aceptan con el secreto compartido. Si `INTRUSION_LOG_SECRET` no está
    // configurado, se ignoran en vez de dejar el endpoint abierto a cualquiera.
    if (isMiddlewareEvent && !hasValidSecret) {
      return NextResponse.json({ success: true, ignored: true, reason: 'unauthorized-source' });
    }

    const ip = getClientIp(request, body._forwardedIp, hasValidSecret);

    // Solo se registran rutas del panel. Esto evita que cualquiera llene la
    // tabla enviando POSTs con rutas arbitrarias (p. ej. "/").
    if (!path.startsWith('/admin')) {
      return NextResponse.json({ success: true, ignored: true, reason: 'not-admin-path' });
    }

    // IPs propias / de confianza: no son intrusiones.
    if (ip && ALLOWLIST.includes(ip)) {
      return NextResponse.json({ success: true, ignored: true, reason: 'allowlisted' });
    }

    const preVerdict = classifyIntrusion({ ip, userAgent, path, attempts });
    if (preVerdict.discard) {
      return NextResponse.json({ success: true, ignored: true, reason: 'noise' });
    }

    // Deduplicación: misma IP + misma ruta en los últimos 10 minutos.
    const since = new Date(Date.now() - DEDUPE_WINDOW_MS).toISOString();
    const { data: recent } = await supabase
      .from('admin_intrusion_log')
      .select('id')
      .eq('ip', ip)
      .eq('path', path)
      .gte('created_at', since)
      .limit(1);

    if (recent && recent.length > 0) {
      return NextResponse.json({ success: true, deduped: true });
    }

    // Límite diario por IP para que un escáner insistente no agote la cuota.
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count } = await supabase
      .from('admin_intrusion_log')
      .select('id', { count: 'exact', head: true })
      .eq('ip', ip)
      .gte('created_at', dayAgo);

    if ((count || 0) >= MAX_ROWS_PER_IP_DAY && preVerdict.level !== 'critical') {
      return NextResponse.json({ success: true, throttled: true });
    }

    const location = await geolocate(ip);
    const verdict = classifyIntrusion({ ip, userAgent, path, attempts, location });

    if (verdict.discard) {
      return NextResponse.json({ success: true, ignored: true, reason: 'noise' });
    }

    const storedThreat: StoredThreat = {
      level: verdict.level,
      score: verdict.score,
      reasons: verdict.reasons,
    };

    const { error } = await supabase.from('admin_intrusion_log').insert({
      ip,
      user_agent: userAgent,
      path,
      location: { ...(location || {}), threat: storedThreat },
    });

    if (error) {
      console.error('Error inserting intrusion log:', error);
      return NextResponse.json({ error: 'Failed to log intrusion' }, { status: 500 });
    }

    // Limpieza oportunista: ~5 % de los eventos eliminan registros vencidos.
    if (Math.random() < 0.05) {
      const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
      await supabase.from('admin_intrusion_log').delete().lt('created_at', cutoff);
    }

    return NextResponse.json({ success: true, level: verdict.level });
  } catch (error) {
    console.error('Intrusion log error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * Limpieza manual desde el panel. Requiere sesión de administrador.
 * mode=old  → borra registros con más de RETENTION_DAYS
 * mode=noise→ borra registros clasificados como ruido/bots
 * mode=all  → borra todos los registros
 */
export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const mode = new URL(request.url).searchParams.get('mode') || 'old';

  try {
    if (mode === 'all') {
      const { error } = await supabase
        .from('admin_intrusion_log')
        .delete()
        .gte('id', 0);
      if (error) throw error;
      return NextResponse.json({ success: true });
    }

    if (mode === 'noise') {
      const { data, error } = await supabase
        .from('admin_intrusion_log')
        .select('id, ip, user_agent, path, location')
        .order('created_at', { ascending: false })
        .limit(1000);
      if (error) throw error;

      const noiseIds = (data || [])
        .filter((row) => {
          const verdict = classifyIntrusion({
            ip: row.ip,
            userAgent: row.user_agent,
            path: row.path,
            location: row.location as IntrusionLocation | null,
          });
          return verdict.discard;
        })
        .map((row) => row.id);

      if (noiseIds.length > 0) {
        const { error: deleteError } = await supabase
          .from('admin_intrusion_log')
          .delete()
          .in('id', noiseIds);
        if (deleteError) throw deleteError;
      }

      return NextResponse.json({ success: true, deleted: noiseIds.length });
    }

    const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase
      .from('admin_intrusion_log')
      .delete()
      .lt('created_at', cutoff);
    if (error) throw error;

    return NextResponse.json({ success: true, cutoff });
  } catch (error) {
    console.error('Error deleting intrusion logs:', error);
    return NextResponse.json({ error: 'No se pudieron borrar los registros' }, { status: 500 });
  }
}
