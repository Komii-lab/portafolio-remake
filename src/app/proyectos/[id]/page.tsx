'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LaptopMockup from '@/components/LaptopMockup';
import PhoneMockup from '@/components/PhoneMockup';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackEvent } from '@/lib/analytics';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Code2,
  CheckCircle2,
  Clock,
  Layers,
  Smartphone,
  Laptop,
  Users,
  ShieldCheck,
  Calendar,
  Briefcase,
  User
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Pagination, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';

interface Project {
  id: number;
  title: string;
  description: string;
  short_description?: string;
  link?: string;
  demo_link?: string;
  github_link?: string;
  technologies: string[];
  status: 'COMPLETADO' | 'EN DESARROLLO';
  project_type: 'personal' | 'company';
  company?: string;
  created_at: string;
  is_full_page?: boolean;
  content_structure?: {
    sections?: any[];
  };
  images?: { image: string }[];
}

export default function ProjectDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { t, language } = useLanguage();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [activeRoleTab, setActiveRoleTab] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      try {
        const { data, error } = await supabase
          .from('portfolio_project')
          .select('*, images:portfolio_projectimage(image)')
          .eq('id', id)
          .single();

        if (!error && data) {
          setProject(data);
        }
      } catch (err) {
        console.error('Error fetching project:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  useEffect(() => {
    if (id) trackEvent('project_view', `/proyectos/${id}`);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
        <Navbar />
        <div className="flex-1 flex items-center justify-center pt-24">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-cyan-400 border-t-transparent mb-4" />
            <p className="text-sm font-mono text-text-muted">
              {language === 'es' ? 'Cargando proyecto...' : 'Loading project...'}
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-between">
        <Navbar />
        <div className="flex-1 flex items-center justify-center pt-24 px-4">
          <div className="text-center max-w-md p-8 rounded-3xl bg-card-bg border border-border-color shadow-xl">
            <h1 className="text-2xl font-bold mb-3">
              {language === 'es' ? 'Proyecto no encontrado' : 'Project not found'}
            </h1>
            <p className="text-sm text-text-muted mb-6">
              {language === 'es'
                ? 'El proyecto que buscas no existe o ha sido modificado.'
                : 'The project you are looking for does not exist or has been removed.'}
            </p>
            <Link
              href="/proyectos"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-tag-bg hover:bg-hover-bg border border-border-color text-cyan-400 text-sm font-semibold transition-all"
            >
              <ArrowLeft size={16} />
              <span>{language === 'es' ? 'Volver a Proyectos' : 'Back to Projects'}</span>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const sections = project.content_structure?.sections?.filter((s: any) => s.enabled !== false) || [];
  const landingSection = sections.find((s: any) => s.type === 'landing');
  const panelsSection = sections.find((s: any) => s.type === 'paneles');
  const rolesSection = sections.find((s: any) => s.type === 'roles');
  const authSection = sections.find((s: any) => s.type === 'auth');

  const allImages = (project.images && project.images.length > 0)
    ? project.images.map(img => img.image)
    : [];

  return (
    <div className="min-h-screen bg-[#0E1015] text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden flex flex-col justify-between">
      
      {/* Mesh glows sutiles en cyan y azul */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-cyan-500/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/10 blur-[140px] rounded-full" />
      </div>

      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        
        {/* Back Link con área táctil cómoda */}
        <Link
          href="/proyectos"
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 -ml-3.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-cyan-400 hover:bg-white/[0.04] transition-colors mb-6 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>{language === 'es' ? 'Volver a Proyectos' : 'Back to Projects'}</span>
        </Link>

        {/* Project Header Banner */}
        <div className="rounded-3xl bg-neutral-900/60 border border-white/10 p-6 sm:p-10 mb-10 shadow-xl backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 blur-[100px] pointer-events-none rounded-full" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase bg-neutral-800/60 border border-white/10 text-neutral-200">
                  {project.project_type === 'company' ? (
                    <>
                      <Briefcase size={12} className="text-cyan-400" />
                      <span>{project.company || 'Empresa'}</span>
                    </>
                  ) : (
                    <>
                      <User size={12} className="text-cyan-400" />
                      <span>Personal</span>
                    </>
                  )}
                </span>

                {project.status === 'COMPLETADO' ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    <CheckCircle2 size={13} />
                    <span>{language === 'es' ? 'Completado' : 'Completed'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                    <Clock size={13} />
                    <span>{language === 'es' ? 'En Desarrollo' : 'In Progress'}</span>
                  </span>
                )}
              </div>

              <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 font-normal max-w-3xl leading-relaxed">
                {project.description}
              </p>
            </div>

            {/* Direct Action Links: En móvil se apilan ordenadamente a ancho completo */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto shrink-0">
              {(project.demo_link || project.link) && (
                <a
                  href={project.demo_link || project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold px-5 py-3 rounded-xl text-sm shadow-lg shadow-cyan-500/20 hover:shadow-cyan-400/35 transition-all active:scale-95"
                >
                  <ExternalLink size={16} />
                  <span>{language === 'es' ? 'Ver Demo en Vivo' : 'Live Demo'}</span>
                </a>
              )}

              {project.github_link && (
                <a
                  href={project.github_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-200 hover:text-cyan-400 hover:border-cyan-400/50 px-5 py-3 rounded-xl text-sm font-semibold transition-all active:scale-95"
                >
                  <Github size={16} />
                  <span>{language === 'es' ? 'Código en GitHub' : 'View Code'}</span>
                </a>
              )}
            </div>
          </div>

          {/* Tech stack badges */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mr-2">
              Stack:
            </span>
            {Array.isArray(project.technologies) &&
              project.technologies.map((tech, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg text-xs font-mono bg-neutral-800/60 border border-white/10 text-neutral-300 font-medium"
                >
                  {tech}
                </span>
              ))}
          </div>
        </div>

        {/* ================= SECCIÓN DE VISTA INTERACTIVA / MOCKUPS ================= */}
        {landingSection ? (
          <div className="mb-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <span>{language === 'es' ? 'Vista de la Aplicación' : 'Application Preview'}</span>
              </h2>

              {/* Toggle Desktop vs Mobile */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-neutral-900/60 border border-white/10">
                <button
                  onClick={() => setViewMode('desktop')}
                  className={`min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === 'desktop'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Laptop size={14} />
                  <span>Desktop</span>
                </button>
                <button
                  onClick={() => setViewMode('mobile')}
                  className={`min-h-[36px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    viewMode === 'mobile'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone size={14} />
                  <span>Móvil</span>
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-neutral-900/40 border border-white/10 p-4 sm:p-8 flex items-center justify-center min-h-[420px] overflow-hidden shadow-xl">
              {viewMode === 'desktop' ? (
                <div className="w-full max-w-4xl">
                  <LaptopMockup
                    imageSrc={landingSection.desktopImage || allImages[0] || '/placeholder-desktop.jpg'}
                  />
                </div>
              ) : (
                <div className="py-6">
                  <PhoneMockup
                    imageSrc={landingSection.mobileImage || allImages[0] || ''}
                  />
                </div>
              )}
            </div>
          </div>
        ) : allImages.length > 0 ? (
          /* Standard Gallery Showcase */
          <div className="mb-16 space-y-4">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <Layers size={20} className="text-cyan-400" />
              <span>{language === 'es' ? 'Galería de Capturas' : 'Project Gallery'}</span>
            </h2>

            <div className="rounded-3xl bg-neutral-900/60 border border-white/10 overflow-hidden shadow-xl">
              <div className="relative aspect-video w-full bg-[#0A0D14]">
                <img
                  src={allImages[activeImageIndex]}
                  alt={`Screenshot ${activeImageIndex + 1}`}
                  className="w-full h-full object-contain"
                />
              </div>

              {allImages.length > 1 && (
                <div className="p-4 border-t border-white/10 flex items-center gap-3 overflow-x-auto no-scrollbar">
                  {allImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-cyan-400 scale-105 shadow-md shadow-cyan-500/20'
                          : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* ================= PANELES / MÓDULOS DEL PROYECTO ================= */}
        {panelsSection && panelsSection.images && panelsSection.images.length > 0 && (
          <div className="mb-16">
            <div className="mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Layers size={20} className="text-cyan-400" />
                <span>{panelsSection.title || (language === 'es' ? 'Paneles y Vistas' : 'Panels & Views')}</span>
              </h2>
              {panelsSection.description && (
                <p className="text-sm text-slate-300 mt-1 font-normal">{panelsSection.description}</p>
              )}
            </div>

            <Swiper
              effect={'coverflow'}
              grabCursor={true}
              centeredSlides={true}
              slidesPerView={'auto'}
              coverflowEffect={{
                rotate: 20,
                stretch: 0,
                depth: 100,
                modifier: 1,
                slideShadows: true,
              }}
              pagination={{ clickable: true }}
              modules={[EffectCoverflow, Pagination]}
              className="w-full py-8"
            >
              {panelsSection.images.map((img: string, idx: number) => (
                <SwiperSlide key={idx} className="!w-[300px] sm:!w-[480px]">
                  <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-neutral-900/60">
                    <img src={img} alt={`Panel ${idx + 1}`} className="w-full h-64 sm:h-80 object-cover" />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        {/* ================= ROLES & PERMISOS ================= */}
        {rolesSection && rolesSection.roles && rolesSection.roles.length > 0 && (
          <div className="mb-16 rounded-3xl bg-neutral-900/60 border border-white/10 p-6 sm:p-10 shadow-xl backdrop-blur-md">
            <div className="mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                <Users size={20} className="text-cyan-400" />
                <span>{rolesSection.title || (language === 'es' ? 'Roles de Usuario' : 'User Roles')}</span>
              </h2>
              {rolesSection.description && (
                <p className="text-sm text-slate-300 mt-1 font-normal">{rolesSection.description}</p>
              )}
            </div>

            {/* Role Tab Buttons */}
            <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-4">
              {rolesSection.roles.map((role: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveRoleTab(idx)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer active:scale-95 ${
                    activeRoleTab === idx
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm'
                      : 'bg-white/[0.04] text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {role.name || `Rol ${idx + 1}`}
                </button>
              ))}
            </div>

            {/* Active Role Content */}
            {rolesSection.roles[activeRoleTab] && (
              <div className="space-y-4">
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                  {rolesSection.roles[activeRoleTab].description}
                </p>

                {rolesSection.roles[activeRoleTab].images &&
                  rolesSection.roles[activeRoleTab].images.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                      {rolesSection.roles[activeRoleTab].images.map((img: string, iIdx: number) => (
                        <div key={iIdx} className="rounded-2xl overflow-hidden border border-white/10">
                          <img src={img} alt="Role preview" className="w-full h-56 object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
              </div>
            )}
          </div>
        )}

        {/* ================= AUTENTICACIÓN & SEGURIDAD ================= */}
        {authSection && (
          <div className="mb-16 rounded-3xl bg-neutral-900/60 border border-white/10 p-6 sm:p-10 shadow-xl backdrop-blur-md">
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-white flex items-center gap-2 mb-3">
              <ShieldCheck size={20} className="text-cyan-400" />
              <span>{authSection.title || (language === 'es' ? 'Autenticación y Seguridad' : 'Auth & Security')}</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed mb-6">
              {authSection.description || (language === 'es'
                ? 'Flujos de autenticación protegidos, hashing de contraseñas y validación de sesiones seguras.'
                : 'Protected authentication flows, credential hashing, and secure session management.')}
            </p>

            {authSection.images && authSection.images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {authSection.images.map((img: string, idx: number) => (
                  <div key={idx} className="rounded-2xl overflow-hidden border border-white/10">
                    <img src={img} alt="Auth preview" className="w-full h-56 object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}