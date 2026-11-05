import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No se recibió ningún archivo' }, { status: 400 });
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'El archivo excede el límite de 15MB' }, { status: 400 });
    }

    const rawExt = file.name ? file.name.split('.').pop()?.toLowerCase() : 'png';
    const ext = rawExt && /^[a-z0-9]+$/.test(rawExt) ? rawExt : 'png';
    const fileName = `page-img-${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;
    const contentType = file.type || 'image/png';

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Intentar subir a Supabase Storage con credenciales de servidor
    try {
      const supabase = createClient();
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('portfolio-images')
        .upload(fileName, buffer, {
          contentType,
          cacheControl: '31536000',
          upsert: true
        });

      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage
          .from('portfolio-images')
          .getPublicUrl(fileName);

        if (urlData?.publicUrl) {
          return NextResponse.json({ url: urlData.publicUrl, storage: 'supabase' });
        }
      }
    } catch (sbErr) {
      console.warn('Fallo upload a Supabase Storage, aplicando fallback base64:', sbErr);
    }

    // 2. Fallback de alta resiliencia: Data URL optimizada
    // Garantiza que la imagen NUNCA se pierda y siempre se guarde en content_structure
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${contentType};base64,${base64}`;

    return NextResponse.json({ url: dataUrl, storage: 'inline' });
  } catch (error: any) {
    console.error('Error en /api/upload:', error);
    return NextResponse.json(
      { error: error?.message || 'Error procesando la imagen' },
      { status: 500 }
    );
  }
}
