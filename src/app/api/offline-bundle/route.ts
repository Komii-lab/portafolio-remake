import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = createClient();

  try {
    const [
      projectsRes,
      skillsRes,
      timelineRes,
      companiesRes,
      testimonialsRes,
      heroRes,
      cvRes,
      themeRes,
    ] = await Promise.allSettled([
      supabase
        .from('portfolio_project')
        .select('*, images:portfolio_projectimage(image)')
        .order('created_at', { ascending: false }),
      supabase
        .from('portfolio_skill')
        .select('*')
        .order('category', { ascending: true }),
      supabase
        .from('portfolio_timeline')
        .select('*')
        .order('start_date', { ascending: false }),
      supabase
        .from('portfolio_company')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('portfolio_testimonial')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('portfolio_heroimage')
        .select('*')
        .order('order', { ascending: true }),
      supabase
        .from('portfolio_cv')
        .select('url')
        .order('created_at', { ascending: false })
        .limit(1)
        .single(),
      supabase
        .from('portfolio_theme_settings')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .single(),
    ]);

    const projects =
      projectsRes.status === 'fulfilled' && !projectsRes.value.error
        ? projectsRes.value.data || []
        : [];
    const skills =
      skillsRes.status === 'fulfilled' && !skillsRes.value.error
        ? skillsRes.value.data || []
        : [];
    const timeline =
      timelineRes.status === 'fulfilled' && !timelineRes.value.error
        ? timelineRes.value.data || []
        : [];
    const companies =
      companiesRes.status === 'fulfilled' && !companiesRes.value.error
        ? companiesRes.value.data || []
        : [];
    const testimonials =
      testimonialsRes.status === 'fulfilled' && !testimonialsRes.value.error
        ? testimonialsRes.value.data || []
        : [];
    const heroImages =
      heroRes.status === 'fulfilled' && !heroRes.value.error
        ? heroRes.value.data || []
        : [];
    const cvUrl =
      cvRes.status === 'fulfilled' && !cvRes.value.error && cvRes.value.data?.url
        ? cvRes.value.data.url
        : '/cv-marlon-pecho.pdf';
    const themeSettings =
      themeRes.status === 'fulfilled' && !themeRes.value.error
        ? themeRes.value.data || null
        : null;

    return NextResponse.json({
      syncedAt: new Date().toISOString(),
      projects,
      skills,
      timeline,
      companies,
      testimonials,
      heroImages,
      cvUrl,
      themeSettings,
    });
  } catch (error) {
    console.error('Error building offline bundle:', error);
    return NextResponse.json({ error: 'Failed to build offline bundle' }, { status: 500 });
  }
}
