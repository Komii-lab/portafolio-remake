import { redirect } from 'next/navigation';

// /admin pasa a ser una ruta con sección para que todas las pestañas vivan
// bajo /admin/<sección> y cambiar entre ellas no remonte el panel.
export default function AdminIndexPage() {
  redirect('/admin/dashboard');
}
