import { notFound } from 'next/navigation';
import AdminPanel from '../AdminPanel';
import { ADMIN_TABS, type AdminTab } from '@/lib/admin-tabs';

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  if (!ADMIN_TABS.includes(section as AdminTab)) {
    notFound();
  }

  return <AdminPanel section={section as AdminTab} />;
}
