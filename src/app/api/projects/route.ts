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

    if (featured) {
      await supabase
        .from('portfolio_project')
        .update({ featured: false })
        .eq('project_type', project_type || 'personal')
        .eq('featured', true);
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
        is_full_page,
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

    if (featured) {
      await supabase
        .from('portfolio_project')
        .update({ featured: false })
        .eq('project_type', project_type || 'personal')
        .eq('featured', true);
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
        is_full_page,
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