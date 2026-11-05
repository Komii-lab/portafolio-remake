import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getSystemMobileToken } from '@/lib/mobile-token';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = getSystemMobileToken();
  return NextResponse.json({
    success: true,
    token,
    download_url: '/downloads/mp-admin.apk',
    package_name: 'engineer.mp.admin',
    version: '1.0.0',
    app_name: 'MP Admin'
  });
}
