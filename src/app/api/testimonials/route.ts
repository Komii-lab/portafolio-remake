import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

const SESSION_COOKIE_RE = /^(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?$/;

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const hasSessionCookie = request.cookies
    .getAll()
    .some((cookie) => SESSION_COOKIE_RE.test(cookie.name) && Boolean(cookie.value));
  const session = hasSessionCookie ? await auth().catch(() => null) : null;

  let query = supabase
    .from('portfolio_testimonial')
    .select('*')
    .order('created_at', { ascending: false });

  // El panel (con sesión) ve todos; el público solo los visibles.
  if (!session?.user) {
    query = query.eq('is_visible', true);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = session?.user
    ? { 'Cache-Control': 'private, no-store' }
    : { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' };

  return NextResponse.json(data, { headers });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient();
  const body = await request.json();
  const { data, error } = await supabase
    .from('portfolio_testimonial')
    .insert([{
      name: body.name,
      role: body.role || null,
      company: body.company || null,
      message: body.message,
      rating: body.rating || 5,
      image: body.image || null,
      is_visible: body.is_visible !== false
    }])
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient();
  const body = await request.json();
  const { id, ...updateData } = body;

  const { data, error } = await supabase
    .from('portfolio_testimonial')
    .update({
      name: updateData.name,
      role: updateData.role || null,
      company: updateData.company || null,
      message: updateData.message,
      rating: updateData.rating || 5,
      image: updateData.image || null,
      is_visible: updateData.is_visible !== false
    })
    .eq('id', id)
    .select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('portfolio_testimonial')
    .delete()
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
