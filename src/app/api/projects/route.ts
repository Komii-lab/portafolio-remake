import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';
import { auth } from '@/lib/auth';

const supabase = createClient();

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, short_description, link, github_link, technologies, status, is_full_page, content_structure, project_type, company, featured, created_at } = body;
    const hasPageSections = Array.isArray(content_structure?.sections) && content_structure.sections.length > 0;

    if (featured) {
      const { count } = await supabase
        .from('portfolio_project')
        .select('*', { count: 'exact', head: true })
        .eq('featured', true);

      if (count !== null && count >= 3) {
        return NextResponse.json(
          { error: 'Solo se permiten hasta 3 proyectos destacados en portada. Desmarca uno primero.' },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from('portfolio_project')
      .insert([{
        title,
        description,
        short_description,
        link: link || null,
        github_link: github_link || null,
        technologies,
        status,
        is_full_page: Boolean(is_full_page || hasPageSections),
        content_structure,
        project_type: project_type || 'personal',
        company: company || null,
        featured: featured || false,
        created_at: created_at || new Date().toISOString()
      }])
      .select();

    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, title, description, short_description, link, github_link, technologies, status, is_full_page, content_structure, project_type, company, featured } = body;
    const hasPageSections = Array.isArray(content_structure?.sections) && content_structure.sections.length > 0;

    if (featured) {
      const { count } = await supabase
        .from('portfolio_project')
        .select('*', { count: 'exact', head: true })
        .eq('featured', true)
        .neq('id', id);

      if (count !== null && count >= 3) {
        return NextResponse.json(
          { error: 'Solo se permiten hasta 3 proyectos destacados en portada. Desmarca uno primero.' },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from('portfolio_project')
      .update({
        title,
        description,
        short_description,
        link: link || null,
        github_link: github_link || null,
        technologies,
        status,
        is_full_page: Boolean(is_full_page || hasPageSections),
        featured: featured || false,
        content_structure,
        project_type: project_type || 'personal',
        company: company || null
      })
      .eq('id', id)
      .select();

    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, featured } = body;

    if (id === undefined || featured === undefined) {
      return NextResponse.json({ error: 'id and featured are required' }, { status: 400 });
    }

    if (featured) {
      const { count } = await supabase
        .from('portfolio_project')
        .select('*', { count: 'exact', head: true })
        .eq('featured', true)
        .neq('id', id);

      if (count !== null && count >= 3) {
        return NextResponse.json(
          { error: 'Solo se permiten hasta 3 proyectos destacados en portada. Desmarca uno antes de destacar otro.' },
          { status: 400 }
        );
      }
    }

    const { data, error } = await supabase
      .from('portfolio_project')
      .update({ featured: Boolean(featured) })
      .eq('id', id)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error toggling featured project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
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
      .from('portfolio_project')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data, error } = await supabase
      .from('portfolio_project')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}