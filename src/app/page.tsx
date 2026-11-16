'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, Download, ArrowRight, Github, Code2, Server, Database, CheckCircle2, Cpu, Rocket, Layers, ShieldCheck, Terminal, Cloud } from 'lucide-react';
import { FaWhatsapp, FaJava } from 'react-icons/fa6';
import { 
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiFramer,
  SiSpring, SiPython, SiFastapi, SiNodedotjs,
  SiPostgresql, SiSupabase, SiFirebase, SiDocker,
  SiGithubactions, SiVercel, SiJest
} from 'react-icons/si';
import { DiMsqlServer } from 'react-icons/di';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TestimonialsCarousel from '@/components/TestimonialsCarousel';
import ProjectLoadingOverlay from '@/components/ProjectLoadingOverlay';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';

interface Project {
  id: number;
  title: string;
  description: string;
  link?: string;
  github_link?: string;
  technologies: string[];
  status: 'COMPLETADO' | 'EN DESARROLLO';
  project_type: string;
  company?: string;
  created_at: string;
  images?: { image: string }[];
  content_structure?: {
    official_logo?: string | null;
    sections?: Array<{
      enabled?: boolean;
      desktopImage?: string;
      mobileImage?: string;
      images?: string[];
      roles?: Array<{ images?: string[] }>;
    }>;
    [key: string]: any;
  };
  featured?: boolean;
}

export default function HomePage() {
  const { t, language } = useLanguage();
  
  const roles = [
    'Software Engineer · Cofundador de Ventify',
    'Sistemas y Automatización de Negocios',
    'Java, Python y React Specialist'
  ];
  const [roleIndex, setRoleIndex] = useState(0);

  const [cvUrl, setCvUrl] = useState('/cv-marlon-pecho.pdf');
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // Rotador fluido de títulos sin truncamiento
  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [roles.length]);

  // Fetch latest CV
  useEffect(() => {
    const fetchCv = async () => {
      try {
        const res = await fetch('/api/cv');
        if (res.ok) {
          const data = await res.json();
          if (data?.url) {
            setCvUrl(data.url);
            return;
          }
        }
      } catch {}

      try {
        const { data, error } = await supabase
          .from('portfolio_cv')
          .select('url')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();
        if (!error && data?.url) {
          setCvUrl(data.url);
        }
      } catch {}
    };
    fetchCv();
  }, []);

  // Fetch Featured Projects
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data, error } = await supabase
          .from('portfolio_project')
          .select('*, images:portfolio_projectimage(image)')
          .order('created_at', { ascending: false });

        if (!error && data) {
          // La tarjeta grande de la portada es siempre Ventify (proyecto insignia).
          // Las demás destacadas se ordenan por fecha de creación, de más reciente a más antigua.
          const PRIMARY_FEATURED_PROJECT_ID = 6;
          const featured = data.filter((project) => project.featured);
          const primary = featured.find((project) => project.id === PRIMARY_FEATURED_PROJECT_ID) ?? featured[0];
          const secondary = featured
            .filter((project) => project.id !== primary?.id)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          const rest = data
            .filter((project) => !project.featured)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          const sorted = primary ? [primary, ...secondary, ...rest] : [...secondary, ...rest];
          setFeaturedProjects(sorted.slice(0, 3));
        }
      } catch (err) {
        console.error('Error fetching featured projects:', err);
      } finally {
        setLoadingProjects(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-white/20 overflow-x-hidden">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section id="home" className="relative flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-20 w-full max-w-7xl min-h-[85svh]">
        
        {/* Resplandor atmosférico dinámico según configuración de Super Admin */}
        <div className="hero-atmosphere-glow absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[420px] pointer-events-none -z-10 blur-2xl" />
        <div className="hero-glow-cold absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[420px] pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center w-full relative z-10">
          
          {/* Columna Izquierda: Información Principal */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Badge de Disponibilidad: Único punto de color sutil */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-white/[0.08] shadow-sm mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                {language === 'es' ? 'Disponible para nuevos proyectos' : 'Available for new projects'}
              </span>
            </div>

            {/* Titular H1 Personal: Tu nombre grande */}
            <h1 className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 leading-[1.05] mb-3">
              Marlon Pecho
            </h1>

            {/* Subtítulo de Rol */}
            <p className="text-lg sm:text-xl md:text-2xl font-medium text-zinc-600 dark:text-zinc-400 mb-5">
              Software Engineer · Cofundador de Ventify
            </p>

            {/* Copy de 2 líneas concretas de qué construyes y qué está en producción */}
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mb-8 font-normal">
              {language === 'es'
                ? 'Construyo software que automatiza la operación de negocios. Creador de Ventify (punto de venta e inventario en producción) y plataformas a medida para empresas.'
                : 'I engineer software that automates business operations. Creator of Ventify (point-of-sale and inventory in production) and custom platforms for companies.'}
            </p>

            {/* Botones de Acción */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              {/* 1. Primario dinámico */}
              <Link
                href="/proyectos"
                className="btn-theme-primary inline-flex items-center justify-center gap-2 font-semibold px-6 py-3 rounded-full text-sm shrink-0 shadow-sm"
              >
                <span>{language === 'es' ? 'Ver Proyectos' : 'View Projects'}</span>
                <ArrowRight size={15} />
              </Link>

              {/* 2. Secundario: Fantasma */}
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar%20sobre%20un%20proyecto%20de%20software."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white dark:bg-transparent hover:bg-zinc-100 dark:hover:bg-white/[0.05] text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-white/[0.12] hover:border-zinc-400 dark:hover:border-white/20 px-6 py-3 rounded-full transition-colors text-sm shrink-0 active:scale-95 font-medium shadow-sm"
              >
                <FaWhatsapp className="w-4 h-4 text-emerald-600 dark:text-zinc-300" />
                <span>{language === 'es' ? 'Hablemos' : 'Get in touch'}</span>
              </a>
              
              {/* 3. Enlace de texto: Descargar CV */}
              <a
                href={cvUrl}
                download
                className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white text-sm font-medium transition-colors px-2 py-1 underline-offset-4 hover:underline whitespace-nowrap"
              >
                <Download size={14} />
                <span>{language === 'es' ? 'Descargar CV' : 'Download CV'}</span>
              </a>
            </div>
          </motion.div>

          {/* Columna Derecha: Retrato en Color Natural */}
          <motion.div 
            className="lg:col-span-5 flex justify-center items-center"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
          >
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-[4/5] rounded-2xl overflow-hidden border border-white/[0.12] bg-zinc-900 group shadow-2xl shadow-black/80 ring-1 ring-white/10">
              {/* Retrato nítido a todo color */}
              <img 
                src="/principalmarlonpecho.webp" 
                alt="Marlon Pecho · Software Engineer" 
                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
              />
              
              {/* Degradado sutil solo en la base para dar legibilidad a la insignia */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 via-transparent to-transparent pointer-events-none" />

              {/* Insignia de vidrio pequeña DENTRO del marco en la parte inferior */}
              <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-zinc-950/75 backdrop-blur-md border border-white/[0.1] flex items-center justify-between gap-3 shadow-lg">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <p className="text-xs font-semibold text-zinc-100 truncate">Ventify</p>
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">SaaS de Ventas y Inventario en prod.</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/[0.08] text-zinc-300 border border-white/[0.08] shrink-0">
                  Cofundador
                </span>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= PROYECTOS DESTACADOS (BENTO 12 COLUMNAS) ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/[0.08] relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-2">
              {language === 'es' ? 'Trabajo Seleccionado' : 'Selected Work'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-normal">
              {language === 'es'
                ? 'Sistemas transaccionales, productos propios y plataformas en producción.'
                : 'Production systems, proprietary products, and client platforms.'}
            </p>
          </div>

          <Link
            href="/proyectos"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors group shrink-0"
          >
            <span>{language === 'es' ? 'Ver todos los proyectos' : 'View all projects'}</span>
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loadingProjects ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="col-span-12 lg:col-span-7 h-96 rounded-3xl bg-zinc-200/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-white/[0.08] animate-pulse" />
            <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
              <div className="h-44 rounded-3xl bg-zinc-200/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-white/[0.08] animate-pulse" />
              <div className="h-44 rounded-3xl bg-zinc-200/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-white/[0.08] animate-pulse" />
            </div>
          </div>
        ) : featuredProjects.length > 0 ? (
          /* Bento real de 12 columnas: Ventify col-7, proyectos apilados col-5 */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* 1. Proyecto Principal: Ventify (col-span-7) */}
            {featuredProjects[0] && (
              <article className="col-span-12 lg:col-span-7 rounded-3xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 shadow-sm hover:shadow-md transition-all p-6 sm:p-8 flex flex-col justify-between group">
                <Link href={`/proyectos/${featuredProjects[0].id}`} className="block flex-1 flex flex-col justify-between">
                  <div>
                    {/* Metadata Header */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                        {featuredProjects[0].project_type === 'company'
                          ? (featuredProjects[0].company || 'Cliente')
                          : featuredProjects[0].project_type === 'personal'
                            ? 'SaaS Propio · En Producción'
                            : featuredProjects[0].project_type}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors flex items-center gap-1 font-medium">
                        <span>Ver caso</span>
                        <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 mb-2.5">
                      {featuredProjects[0].content_structure?.official_logo && (
                        <img
                          src={featuredProjects[0].content_structure.official_logo}
                          alt={`Logo de ${featuredProjects[0].title}`}
                          className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-contain bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 p-1.5 shrink-0 shadow-sm"
                        />
                      )}
                      <h3 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                        {featuredProjects[0].title}
                      </h3>
                    </div>

                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 lg:line-clamp-3 leading-relaxed mb-5 font-normal">
                      {featuredProjects[0].description}
                    </p>

                    {/* Marco de Dispositivo para la Imagen */}
                    <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-zinc-950 overflow-hidden aspect-[16/10] relative group-hover:border-zinc-300 dark:group-hover:border-white/15 transition-colors">
                      {featuredProjects[0].images?.[0]?.image ? (
                        <img
                          src={featuredProjects[0].images[0].image}
                          alt={featuredProjects[0].title}
                          className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                          <Code2 size={40} className="opacity-40" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                    </div>

                    {/* Galería adicional SOLO para el proyecto principal (Ventify / featuredProjects[0]) en desktop */}
                    {(() => {
                      const primary = featuredProjects[0];
                      const collected: string[] = [];
                      const addImg = (url?: string) => {
                        if (url && typeof url === 'string' && !collected.includes(url)) {
                          collected.push(url);
                        }
                      };
                      primary.images?.forEach((i) => addImg(i.image));
                      primary.content_structure?.sections
                        ?.filter((s) => s?.enabled !== false)
                        .forEach((s) => {
                          addImg(s.desktopImage);
                          addImg(s.mobileImage);
                          s.images?.forEach((img) => addImg(img));
                          s.roles?.forEach((r) => r.images?.forEach((img) => addImg(img)));
                        });
                      const extraImages = collected.slice(1);
                      if (extraImages.length === 0) return null;

                      return (
                        <div className="hidden lg:grid grid-cols-3 gap-3 mt-3">
                          {extraImages.slice(0, 6).map((imgUrl, idx) => {
                            const remainingCount = extraImages.length - 6;
                            const isLastWithMore = idx === 5 && remainingCount > 0;
                            return (
                              <div
                                key={idx}
                                className="relative rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-zinc-950 overflow-hidden aspect-[16/10] group-hover:border-zinc-300 dark:group-hover:border-white/15 transition-colors"
                              >
                                <img
                                  src={imgUrl}
                                  alt={`${primary.title} vista ${idx + 2}`}
                                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                                />
                                {isLastWithMore && (
                                  <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                                    <span className="text-xs font-mono font-semibold text-white">
                                      +{remainingCount}
                                    </span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Tech stack pills (máximo 3, limpias sin +N) */}
                  <div className="flex flex-wrap gap-1.5 pt-5 mt-4 border-t border-zinc-200 dark:border-white/[0.06]">
                    {Array.isArray(featuredProjects[0].technologies) &&
                      featuredProjects[0].technologies.slice(0, 3).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                  </div>
                </Link>
              </article>
            )}

            {/* 2 & 3. Proyectos Complementarios Apilados (col-span-5) */}
            <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
              {featuredProjects.slice(1, 3).map((project) => (
                <article
                  key={project.id}
                  className="rounded-3xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between group flex-1"
                >
                  <Link href={`/proyectos/${project.id}`} className="block flex-1 flex flex-col justify-between">
                    <div>
                      {/* Metadata */}
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                          {project.project_type === 'company'
                            ? (project.company || 'Cliente')
                            : project.project_type === 'personal'
                              ? 'Plataforma Web'
                              : project.project_type}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors flex items-center gap-1 font-medium">
                          <span>Ver caso</span>
                          <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>

                      <h3 className="font-heading text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors mb-1.5">
                        {project.title}
                      </h3>

                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-4 font-normal">
                        {project.description}
                      </p>

                      {/* Marco de Dispositivo compacto */}
                      <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-zinc-950 overflow-hidden aspect-[16/9] relative group-hover:border-zinc-300 dark:group-hover:border-white/15 transition-colors">
                        {project.images?.[0]?.image ? (
                          <img
                            src={project.images[0].image}
                            alt={project.title}
                            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-600">
                            <Code2 size={32} className="opacity-40" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </div>

                    {/* Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-4 mt-3 border-t border-zinc-200 dark:border-white/[0.06]">
                      {Array.isArray(project.technologies) &&
                        project.technologies.slice(0, 3).map((tech, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                    </div>
                  </Link>
                </article>
              ))}
            </div>

          </div>
        ) : null}
      </section>

      {/* ================= TECH STACK ================= */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-1">
              {language === 'es' ? 'Stack Tecnológico' : 'Technology Stack'}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {language === 'es' ? 'Lenguajes, frameworks y bases de datos en producción' : 'Core tools and production technologies'}
            </p>
          </div>
        </div>

        {/* Franja de tecnologías */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { name: 'React 19', icon: SiReact },
            { name: 'Next.js 16', icon: SiNextdotjs },
            { name: 'TypeScript', icon: SiTypescript },
            { name: 'Java Spring', icon: SiSpring },
            { name: 'Python FastAPI', icon: SiFastapi },
            { name: 'PostgreSQL', icon: SiPostgresql },
            { name: 'Supabase', icon: SiSupabase },
            { name: 'Docker', icon: SiDocker },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 shadow-sm transition-colors"
              >
                <Icon size={16} className="text-zinc-500 dark:text-zinc-400 shrink-0" />
                <span className="text-xs font-mono text-zinc-800 dark:text-zinc-200 truncate">{item.name}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <TestimonialsCarousel />

      {/* ================= CIERRE EDITORIAL ================= */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/[0.08]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900/40 border border-zinc-200 dark:border-white/[0.08] shadow-sm">
          <div className="text-center sm:text-left">
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
              {language === 'es' ? '¿Conversamos sobre tu próximo proyecto?' : 'Let’s talk about your next project'}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {language === 'es' ? 'Disponible para consultoría, desarrollo de software y sistemas a medida.' : 'Available for software consulting, engineering, and custom systems.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href="https://wa.me/51907326121?text=Hola%20Marlon,%20me%20gustar%C3%ADa%20conversar%20sobre%20un%20proyecto."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-theme-primary inline-flex items-center gap-2 font-semibold px-5 py-2.5 rounded-full text-xs sm:text-sm active:scale-95 shadow-sm"
            >
              <FaWhatsapp className="w-4 h-4" />
              <span>WhatsApp: 907 326 121</span>
            </a>
            <a
              href="mailto:marlonpecho264@gmail.com"
              className="inline-flex items-center gap-2 bg-zinc-100 dark:bg-transparent text-zinc-800 dark:text-zinc-300 border border-zinc-300 dark:border-white/[0.12] hover:bg-zinc-200 dark:hover:bg-white/[0.05] hover:border-zinc-400 dark:hover:border-white/20 font-medium px-5 py-2.5 rounded-full transition-colors text-xs sm:text-sm active:scale-95"
            >
              <span>marlonpecho264@gmail.com</span>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}