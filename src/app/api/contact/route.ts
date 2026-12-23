import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

const supabase = createClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const phoneDigits = phone.replace(/\D/g, '');

    // Nombre y mensaje son requeridos; WhatsApp/celular y correo son opcionales.
    if (!name || !message) {
      return NextResponse.json(
        { error: 'Nombre y mensaje son requeridos' },
        { status: 400 }
      );
    }

    if (phone && (phoneDigits.length < 7 || phoneDigits.length > 15)) {
      return NextResponse.json(
        { error: 'Ingresa un número de WhatsApp válido, incluyendo el código de país' },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: 'El correo electrónico no es válido' },
        { status: 400 }
      );
    }

    if (name.length > 120 || email.length > 254 || subject.length > 160 || message.length > 5000) {
      return NextResponse.json(
        { error: 'Uno de los campos supera el tamaño permitido' },
        { status: 400 }
      );
    }

    // Insertar en la base de datos usando el service role key.
    // El teléfono se guarda tal como lo escribió el usuario y el panel lo
    // convierte a enlace de WhatsApp (wa.me) al mostrarlo.
    const { data, error } = await supabase
      .from('portfolio_contact')
      .insert([
        {
          name,
          phone: phone || null,
          email: email || null,
          subject: subject || null,
          message,
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { 
          error: 'Error al guardar el mensaje',
          details: error.message 
        }, 
        { status: 500 }
      );
    }

    return NextResponse.json({ 
      message: 'Mensaje enviado correctamente',
      data 
    });
  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' }, 
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  const { error } = await supabase
    .from('portfolio_contact')
    .delete()
    .eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function GET() {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('portfolio_contact')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}