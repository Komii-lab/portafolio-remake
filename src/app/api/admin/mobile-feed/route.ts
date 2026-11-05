import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';
import { validateMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

const supabase = createClient();

async function checkAuth(request: NextRequest): Promise<boolean> {
  const authHeader = request.headers.get('authorization');
  const tokenParam = new URL(request.url).searchParams.get('token');

  if (validateMobileToken(authHeader) || validateMobileToken(tokenParam)) {
    return true;
  }

  const legacyToken = process.env.NOTIFICATIONS_API_TOKEN;
  if (legacyToken && authHeader?.replace(/^Bearer\s+/i, '') === legacyToken) {
    return true;
  }

  try {
    const session = await auth();
    return Boolean(session?.user);
  } catch {
    return false;
  }
}

export interface MobileNotificationItem {
  id: string;
  channel: 'channel_security' | 'channel_messages' | 'channel_business' | 'channel_analytics';
  title: string;
  message: string;
  deepLink: string;
  timestamp: string;
  priority: 'high' | 'default' | 'low';
}

// Cola en memoria para notificaciones generadas en tiempo real o pruebas
const memoryNotificationsQueue: MobileNotificationItem[] = [];

export async function GET(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const since = searchParams.get('since') || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const items: MobileNotificationItem[] = [];

  try {
    // 1. Mensajes de contacto recientes
    const { data: contacts } = await supabase
      .from('portfolio_contact')
      .select('id, name, subject, message, created_at')
      .gt('created_at', since)
      .order('created_at', { ascending: false })
      .limit(10);

    (contacts || []).forEach((c) => {
      items.push({
        id: `contact-${c.id}`,
        channel: 'channel_messages',
        title: '📩 Nuevo mensaje en el portafolio',
        message: `${c.name}: ${c.subject || c.message?.slice(0, 80) || 'Mensaje recibido'}`,
        deepLink: '/admin/contacts',
        timestamp: c.created_at,
        priority: 'high'
      });
    });

    // 2. Intentos de intrusión recientes
    const { data: intrusions } = await supabase
      .from('admin_intrusion_log')
      .select('id, ip, path, location, created_at')
      .gt('created_at', since)
      .order('created_at', { ascending: false })
      .limit(10);

    (intrusions || []).forEach((intr) => {
      const threat = (intr.location as { threat?: { level?: string } } | null)?.threat;
      items.push({
        id: `intrusion-${intr.id}`,
        channel: 'channel_security',
        title: '🛡️ Intento de intrusión detectado',
        message: `${threat?.level?.toUpperCase() || 'ALERTA'}: ${intr.ip} intentó acceder a ${intr.path}`,
        deepLink: '/admin/intrusiones',
        timestamp: intr.created_at,
        priority: 'high'
      });
    });

    // 3. Eventos clave de negocio (WhatsApp, CV, Correo, Proyectos)
    const { data: siteNotifs } = await supabase
      .from('site_notifications')
      .select('id, event, path, created_at')
      .gt('created_at', since)
      .order('id', { ascending: false })
      .limit(15);

    (siteNotifs || []).forEach((sn) => {
      let title = '';
      let message = '';
      let channel: MobileNotificationItem['channel'] = 'channel_business';
      let deepLink = '/admin/dashboard';
      const priority: MobileNotificationItem['priority'] = 'default';

      switch (sn.event) {
        case 'whatsapp_click':
          title = '💬 Nuevo contacto en WhatsApp';
          message = 'Alguien hizo clic para iniciar una conversación en WhatsApp desde tu portafolio.';
          break;
        case 'cv_download':
          title = '📄 Descarga de Currículum';
          message = 'Un reclutador o cliente potencial descargó tu CV en PDF.';
          break;
        case 'email_click':
          title = '✉️ Clic en Correo Electrónico';
          message = 'Alguien hizo clic para escribirte un correo directo.';
          break;
        case 'project_view':
          channel = 'channel_analytics';
          title = '🚀 Visita a Proyecto';
          message = `Tu proyecto en ${sn.path} está siendo consultado activamente.`;
          deepLink = '/admin/projects';
          break;
        default:
          return;
      }

      items.push({
        id: `event-${sn.id}`,
        channel,
        title,
        message,
        deepLink,
        timestamp: sn.created_at,
        priority
      });
    });

    // 4. Resumen del día
    const today = new Date().toISOString().slice(0, 10);
    const { data: todayEvents } = await supabase
      .from('site_events')
      .select('event, count')
      .eq('day', today);

    let visitsCount = 0;
    let clicksCount = 0;
    (todayEvents || []).forEach((e) => {
      if (e.event === 'page_view') visitsCount += Number(e.count) || 0;
      if (['whatsapp_click', 'cv_download', 'email_click'].includes(e.event)) {
        clicksCount += Number(e.count) || 0;
      }
    });

    const intrusionsToday = (intrusions || []).length;

    // Resumen diario
    const summaryItem: MobileNotificationItem = {
      id: `summary-${today}`,
      channel: 'channel_analytics',
      title: '📊 Resumen de tu portafolio',
      message: `Hoy: ${visitsCount} visitas, ${clicksCount} interacciones, ${intrusionsToday} alertas de seguridad.`,
      deepLink: '/admin/dashboard',
      timestamp: new Date().toISOString(),
      priority: 'low'
    };

    // 5. Notificaciones en memoria recientes (p. ej. pruebas disparadas desde el panel web)
    const validMemoryItems = memoryNotificationsQueue.filter(
      (m) => new Date(m.timestamp).getTime() >= new Date(since).getTime()
    );
    items.push(...validMemoryItems);

    // Ordenar cronológicamente (más recientes primero)
    items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({
      success: true,
      serverTime: new Date().toISOString(),
      summary: summaryItem,
      notifications: items
    });
  } catch (error: any) {
    console.error('Error en mobile-feed:', error);
    return NextResponse.json({ error: error.message || 'Error al obtener notificaciones' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { action = 'test' } = body;

    if (action === 'test') {
      const testNotification: MobileNotificationItem = {
        id: `test-${Date.now()}`,
        channel: 'channel_messages',
        title: '🔔 Notificación de Prueba (MP Admin)',
        message: '¡El sistema de notificaciones de tu app móvil funciona correctamente!',
        deepLink: '/admin',
        timestamp: new Date().toISOString(),
        priority: 'high'
      };

      // Guardar en la cola en memoria para entrega inmediata al celular
      memoryNotificationsQueue.unshift(testNotification);
      if (memoryNotificationsQueue.length > 50) {
        memoryNotificationsQueue.splice(50);
      }

      // Registrar también en site_notifications
      try {
        await supabase.from('site_notifications').insert({
          event: 'whatsapp_click',
          path: '/admin/test-notif'
        });
      } catch {
        // Ignorar si la tabla no está creada
      }

      return NextResponse.json({
        success: true,
        message: 'Notificación de prueba generada exitosamente.',
        notification: testNotification
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error en POST' }, { status: 500 });
  }
}
