import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

const supabase = createClient();

async function isAdmin(): Promise<boolean> {
  const session = await auth().catch(() => null);
  return Boolean(session?.user);
}

/** Lectura pública: la portada ya muestra estas imágenes. */
export async function GET() {
  const { data, error } = await supabase
    .from('portfolio_heroimage')
    .select('*')
    .order('order', { ascending: true });

  if (error) {
    console.error('Error reading hero images:', error);
    return NextResponse.json({ error: 'No se pudieron leer las imágenes' }, { status: 500 });
  }

  return NextResponse.json(data || []);
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  if (typeof body.image !== 'string' || !body.image) {
    return NextResponse.json({ error: 'image is required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('portfolio_heroimage')
    .insert([{
      image: body.image,
      title: body.title || null,
      order: Number(body.order) || 0,
    }])
    .select();

  if (error) {
    console.error('Error creating hero image:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function PUT(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  if (body.id === undefined || typeof body.image !== 'string' || !body.image) {
    return NextResponse.json({ error: 'id and image are required' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('portfolio_heroimage')
    .update({
      image: body.image,
      title: body.title || null,
      order: Number(body.order) || 0,
    })
    .eq('id', body.id)
    .select();

  if (error) {
    console.error('Error updating hero image:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id is required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('portfolio_heroimage')
    .delete()
    .eq('id', Number(id));

  if (error) {
    console.error('Error deleting hero image:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
