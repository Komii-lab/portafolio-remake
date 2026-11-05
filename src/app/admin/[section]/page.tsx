import { notFound, redirect } from 'next/navigation';
import AdminPanel from '../AdminPanel';
import { ADMIN_TABS, type AdminTab } from '@/lib/admin-tabs';

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  // Actividad ahora vive dentro del Dashboard. Mantenemos la ruta antigua
  // como redirección para no romper enlaces guardados.
  if (section === 'activity') {
    redirect('/admin/dashboard#actividad');
  }

  if (!ADMIN_TABS.includes(section as AdminTab)) {
    notFound();
  }

  return <AdminPanel section={section as AdminTab} />;
}
