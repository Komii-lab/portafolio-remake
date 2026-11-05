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
  project_type: 'personal' | 'company';
  company?: string;
  created_at: string;
  images?: { image: string }[];
  featured?: boolean;
}

export default function HomePage() {
  const { t, language } = useLanguage();
  
  const roles = [
    'Software Engineer · Cofundador de Ventify',
    'Sistemas & Automatización de Negocios',
    'Java, Python & React Specialist'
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
          const sorted = [...data].sort((a, b) => {
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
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
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-amber-500/30 overflow-x-hidden">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section id="home" className="relative flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-20 w-full max-w-7xl min-h-[85svh]">
        
        {/* Un solo halo difuso direccional en ámbar suave desplazado detrás del hero */}
        <div className="absolute top-20 right-1/4 w-[600px] h-[600px] bg-amber-500/10 blur-[150px] rounded-full pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full relative z-10">
          
          {/* Columna Izquierda: 60% Información Principal */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Badge de Disponibilidad - Único badge conservado */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 shadow-inner mb-6 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
              </span>
              <span className="text-xs font-mono font-medium text-amber-600 dark:text-amber-300 uppercase tracking-wider">
                {t?.hero?.available || 'Disponible para proyectos'}
              </span>
            </div>

            {/* Identidad & Titular de Negocio */}
            <div className="mb-4">
              <p className="text-xs sm:text-sm font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-semibold mb-3">
                Marlon Pecho · Software Engineer
              </p>
              <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-zinc-900 dark:text-white leading-[1.08] mb-4">
                Construyo software que automatiza la operación de tu negocio.
              </h1>
            </div>

            {/* Subtítulo con prueba concreta */}
            <p className="text-base sm:text-xl text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl mb-8 font-normal">
              {language === 'es'
                ? 'Ventify, Komi y plataformas a medida para pymes peruanas, de la idea al sistema en producción.'
                : 'Ventify, Komi, and custom platforms for growing businesses, from concept to production.'}
            </p>

            {/* Tres Botones de Acción con Jerarquía Rigurosa */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto mb-8">
              {/* 1. Primario: WhatsApp Directo */}
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar%20sobre%20un%20proyecto%20de%20software."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-7 py-3.5 rounded-full shadow-lg shadow-amber-500/20 active:scale-95 transition-all text-sm sm:text-base shrink-0 cursor-pointer"
              >
                <FaWhatsapp className="w-5 h-5 text-slate-950" />
                <span>{language === 'es' ? 'Hablemos por WhatsApp' : 'Chat on WhatsApp'}</span>
              </a>

              {/* 2. Secundario: Ver Proyectos Fantasma */}
              <Link
                href="/proyectos"
                className="inline-flex items-center justify-center gap-2 bg-white dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-slate-200 px-6 py-3.5 rounded-full hover:border-amber-500/50 dark:hover:border-amber-400/50 hover:bg-zinc-100 dark:hover:bg-white/[0.08] hover:text-zinc-950 dark:hover:text-white transition-all text-sm sm:text-base shrink-0 active:scale-95 font-semibold shadow-sm"
              >
                <span>{language === 'es' ? 'Ver Proyectos' : 'View Projects'}</span>
                <ArrowRight size={16} />
              </Link>
              
              {/* 3. Enlace de texto: Descargar CV */}
              <a
                href={cvUrl}
                download
                className="inline-flex items-center justify-center gap-2 text-zinc-600 hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-300 text-sm font-semibold transition-colors py-2 px-3"
              >
                <Download size={15} />
                <span>{language === 'es' ? 'Descargar CV' : 'Download CV'}</span>
              </a>

              <ProjectLoadingOverlay t={t} />
            </div>

            {/* Franja de Estadísticas Fina: 3 columnas en una sola fila */}
            <div className="grid grid-cols-3 divide-x divide-zinc-200 dark:divide-white/10 pt-6 border-t border-zinc-200 dark:border-white/10 w-full max-w-lg text-center sm:text-left">
              <div className="pr-3 sm:pr-6">
                <p className="font-mono text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight tabular-nums">Ventify</p>
                <p className="text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'En Producción' : 'In Production'}
                </p>
              </div>
              <div className="px-3 sm:px-6">
                <p className="font-mono text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight tabular-nums">10+</p>
                <p className="text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Proyectos Entregados' : 'Projects Delivered'}
                </p>
              </div>
              <div className="pl-3 sm:pl-6">
                <p className="font-mono text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight tabular-nums">3+</p>
                <p className="text-[10px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Años Desarrollo' : 'Years Dev'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Columna Derecha: 40% Composición Asimétrica Retrato + Ventify Product Card */}
          <motion.div 
            className="lg:col-span-5 flex justify-center items-center relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
          >
            <div className="relative w-full max-w-md">
              {/* Tarjeta principal con el retrato */}
              <div className="relative w-64 h-64 sm:w-76 sm:h-76 md:w-80 md:h-80 mx-auto rounded-2xl p-1 bg-gradient-to-b from-zinc-200/80 to-zinc-100 dark:from-white/[0.08] dark:to-white/[0.02] border border-zinc-200 dark:border-white/10 shadow-xl shadow-zinc-300/40 dark:shadow-2xl dark:shadow-black/80 transition-all duration-500 hover:border-amber-500/40 dark:hover:border-amber-400/30">
                <div className="w-full h-full rounded-[14px] overflow-hidden relative bg-zinc-100 dark:bg-neutral-900">
                  <img 
                    src="/principalmarlonpecho.webp" 
                    alt="Marlon Pecho - Software Engineer" 
                    className="w-full h-full object-cover object-top filter brightness-[0.98] dark:brightness-[0.95] contrast-[1.03] saturate-[0.88]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 dark:from-[#09090b]/90 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>

              {/* Floating Product Badge de Ventify superpuesto (vende producto, no solo cara) */}
              <motion.div 
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="absolute -bottom-6 sm:-bottom-8 left-1/2 -translate-x-1/2 sm:translate-x-0 sm:left-4 right-auto p-3.5 sm:p-4 rounded-2xl bg-white/95 dark:bg-neutral-900/90 backdrop-blur-xl border border-zinc-200 dark:border-white/10 shadow-xl flex items-center gap-3.5 min-w-[260px] sm:min-w-[280px]"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 dark:bg-amber-400/15 border border-amber-500/30 dark:border-amber-400/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Rocket size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white tracking-wide">Ventify SaaS</p>
                    <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                      Activo
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                    Automatización de ventas e inventario
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= PROYECTOS DESTACADOS ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/5 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-2">
              {language === 'es' ? 'Sistemas & Proyectos en Producción' : 'Production Systems & Platforms'}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-normal">
              {language === 'es'
                ? 'Soluciones activas diseñadas para resolver problemas concretos de operación, venta y escala.'
                : 'Live software engineered to solve real business operations, sales, and scalability challenges.'}
            </p>
          </div>

          <Link
            href="/proyectos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300 transition-colors group shrink-0"
          >
            <span>{language === 'es' ? 'Ver todos los proyectos' : 'View all projects'}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loadingProjects ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-zinc-200/50 dark:bg-neutral-900/40 border border-zinc-200 dark:border-white/10 animate-pulse" />
            ))}
          </div>
        ) : featuredProjects.length > 0 ? (
          /* Bento asimétrico: Ventify / Proyecto principal en 2 cols, proyectos complementarios en 1 col */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProjects.map((project, idx) => {
              const isLarge = idx === 0;

              return (
                <article
                  key={project.id}
                  className={`group relative rounded-3xl overflow-hidden bg-white/80 dark:bg-gradient-to-b dark:from-neutral-900/80 dark:via-neutral-900/60 dark:to-neutral-950/90 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 dark:hover:border-amber-400/30 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-1 flex flex-col justify-between shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40 ${
                    isLarge ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'
                  }`}
                >
                  <Link href={`/proyectos/${project.id}`} className="block flex-1 flex flex-col justify-between">
                    <div>
                      {/* Portada 16:10 con marco estilizado y gradiente sutil */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-[#0e0e11] border-b border-zinc-200 dark:border-white/5">
                        {project.images?.[0]?.image ? (
                          <img
                            src={project.images[0].image}
                            alt={project.title}
                            className="w-full h-full object-cover object-top group-hover:scale-103 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-slate-500">
                            <Code2 size={40} className="opacity-30" />
                          </div>
                        )}
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-black/80 via-black/10 dark:via-black/20 to-transparent pointer-events-none" />

                        {/* Botones discretos flotantes de demo/github */}
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                          {project.link && (
                            <span
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(project.link, '_blank');
                              }}
                              aria-label="Demo"
                              className="p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-300 hover:text-amber-400 hover:border-amber-400/50 transition-colors cursor-pointer"
                            >
                              <ExternalLink size={14} />
                            </span>
                          )}
                          {project.github_link && (
                            <span
                              onClick={(e) => {
                                e.preventDefault();
                                window.open(project.github_link, '_blank');
                              }}
                              aria-label="GitHub"
                              className="p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-300 hover:text-amber-400 hover:border-amber-400/50 transition-colors cursor-pointer"
                            >
                              <Github size={14} />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Contenido con anatomía limpia: Categoría arriba, título y resultado */}
                      <div className="p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            {project.project_type === 'company' ? (project.company || 'Empresa') : 'SaaS / Producto'}
                          </span>
                          <span className="text-xs text-zinc-500 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:translate-x-1 transition-all flex items-center gap-1 font-semibold">
                            <span>Ver caso</span>
                            <ArrowRight size={13} />
                          </span>
                        </div>

                        <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors mb-2">
                          {project.title}
                        </h3>

                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 font-normal leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Chips de tecnologías reales (máximo 3, sin desbordamiento) */}
                    <div className="px-6 sm:px-7 pb-6 pt-0">
                      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-zinc-200 dark:border-white/5">
                        {Array.isArray(project.technologies) &&
                          project.technologies.slice(0, 3).map((tech, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-zinc-100 dark:bg-neutral-800/60 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-neutral-300"
                            >
                              {tech}
                            </span>
                          ))}
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        ) : null}
      </section>

      {/* ================= BENTO GRID: CAPACIDADES TÉCNICAS & ARQUITECTURA ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/5 relative">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-3">
            {language === 'es' ? 'Capacidades de Ingeniería & Arquitectura' : 'Engineering & Solution Capabilities'}
          </h2>
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            {language === 'es'
              ? 'Organizado por los problemas que resuelvo: desde software de caja y transacciones hasta plataformas web y capas de datos escalables.'
              : 'Organized by business problems solved: from retail point-of-sale systems to web platforms and robust data layers.'}
          </p>
        </div>

        {/* ESTRUCTURA BENTO: Organizado por Soluciones de Negocio */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          
          {/* Card 1: Puntos de Venta & Gestión de Inventario (Spans 2 cols) */}
          <div className="lg:col-span-2 group relative p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-gradient-to-b dark:from-neutral-900/80 dark:via-neutral-900/60 dark:to-neutral-950/90 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 dark:hover:border-amber-400/30 transition-all duration-300 shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-white/[0.04] border border-amber-500/20 dark:border-white/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner group-hover:scale-105 transition-all">
                  <Rocket size={22} />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/30 dark:border-amber-400/20">
                  Especialidad Principal
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors mb-2">
                Puntos de Venta &amp; Gestión de Inventario
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed mb-6 max-w-xl">
                Diseño de sistemas transaccionales con control de stock en tiempo real, emisión de comprobantes, apertura/cierre de caja, reportes de margen y cobros integrados para comercios.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'React 19', icon: SiReact, color: '#61DAFB' },
                  { name: 'PostgreSQL', icon: SiPostgresql, color: '#4169E1' },
                  { name: 'Node.js', icon: SiNodedotjs, color: '#5FA04E' },
                  { name: 'Supabase RLS', icon: SiSupabase, color: '#3ECF8E' },
                  { name: 'Stripe Payments', icon: Code2, color: '#635BFF' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-zinc-100 dark:bg-neutral-800/60 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-neutral-300"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                ⭐ En producción en: Ventify SaaS (Ventas e Inventario)
              </p>
            </div>
          </div>

          {/* Card 2: E-commerce & Plataformas Web (Spans 1 col) */}
          <div className="lg:col-span-1 group relative p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-gradient-to-b dark:from-neutral-900/80 dark:via-neutral-900/60 dark:to-neutral-950/90 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 dark:hover:border-amber-400/30 transition-all duration-300 shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-white/[0.04] border border-amber-500/20 dark:border-white/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 shadow-inner group-hover:scale-105 transition-all">
                <Code2 size={22} />
              </div>

              <h3 className="font-heading text-xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors mb-2">
                E-commerce &amp; Plataformas Web
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed mb-6">
                Catálogos digitales, carritos de compra, pasarelas de pago y aplicaciones interactivas orientadas a la conversión.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Next.js 16', icon: SiNextdotjs, color: '#09090b' },
                  { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
                  { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-zinc-100 dark:bg-neutral-800/60 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-neutral-300"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                ⭐ En producción en: Komi, Café de Barrio
              </p>
            </div>
          </div>

          {/* Card 3: Automatización de Procesos & APIs (Spans 1 col) */}
          <div className="lg:col-span-1 group relative p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-gradient-to-b dark:from-neutral-900/80 dark:via-neutral-900/60 dark:to-neutral-950/90 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 dark:hover:border-amber-400/30 transition-all duration-300 shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-white/[0.04] border border-amber-500/20 dark:border-white/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 shadow-inner group-hover:scale-105 transition-all">
                <Server size={22} />
              </div>

              <h3 className="font-heading text-xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors mb-2">
                Automatización &amp; APIs Backend
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed mb-6">
                Microservicios, webhooks, colas asíncronas y contratos REST robustos para sincronización de datos empresariales.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Java Spring', icon: SiSpring, color: '#6DB33F' },
                  { name: 'Python FastAPI', icon: SiFastapi, color: '#009688' },
                  { name: 'Docker', icon: SiDocker, color: '#2496ED' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-zinc-100 dark:bg-neutral-800/60 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-neutral-300"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                🔒 Clean Architecture &amp; SOLID
              </p>
            </div>
          </div>

          {/* Card 4: Arquitectura de Datos & Persistencia (Spans 2 cols) */}
          <div className="lg:col-span-2 group relative p-7 sm:p-8 rounded-3xl bg-white/80 dark:bg-gradient-to-b dark:from-neutral-900/80 dark:via-neutral-900/60 dark:to-neutral-950/90 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 dark:hover:border-amber-400/30 transition-all duration-300 shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-white/[0.04] border border-amber-500/20 dark:border-white/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-inner group-hover:scale-105 transition-all">
                  <Database size={22} />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold text-zinc-700 dark:text-neutral-300 bg-zinc-100 dark:bg-white/[0.05] border border-zinc-200 dark:border-white/10">
                  Persistencia &amp; Seguridad
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors mb-2">
                Arquitectura de Datos &amp; Persistencia Relacional
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed mb-6 max-w-xl">
                Modelado de bases de datos relacionales, políticas de seguridad a nivel de fila (RLS), integridad referencial y afinamiento de consultas de alta concurrencia.
              </p>
            </div>

            <div className="space-y-3.5 pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'PostgreSQL', icon: SiPostgresql, color: '#4169E1' },
                  { name: 'SQL Server', icon: DiMsqlServer, color: '#CC292B' },
                  { name: 'Supabase RLS', icon: SiSupabase, color: '#3ECF8E' },
                  { name: 'Firebase', icon: SiFirebase, color: '#FFCA28' },
                  { name: 'CI/CD Actions', icon: SiGithubactions, color: '#2088FF' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-zinc-100 dark:bg-neutral-800/60 border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-neutral-300"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                📊 Modelado Relacional • Row-Level Security • Cero Pérdida de Datos
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <TestimonialsCarousel />

      {/* ================= CTA FINAL ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-white/5">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 dark:from-[#121215] dark:via-[#09090b] dark:to-[#121215] border border-amber-200/60 dark:border-white/10 p-8 sm:p-14 lg:p-16 text-center shadow-xl dark:shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/10 blur-[140px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4">
              {language === 'es'
                ? '¿Listo para automatizar la operación de tu negocio?'
                : 'Ready to automate your business operations?'}
            </h2>
            <p className="text-base sm:text-xl text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed mb-8">
              {language === 'es'
                ? 'Ya sea una nueva plataforma, la modernización de tu flujo de ventas o la creación de un sistema a medida, conversemos.'
                : 'Whether you need a new retail system, workflow automation, or a custom web platform, let’s talk.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20me%20gustar%C3%ADa%20iniciar%20una%20conversaci%C3%B3n%20sobre%20un%20proyecto%20de%20software."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-8 py-4 rounded-full text-base shadow-xl shadow-amber-500/20 transition-all duration-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                <FaWhatsapp className="w-5 h-5 text-slate-950" />
                <span>{language === 'es' ? 'Iniciar Conversación (WhatsApp)' : 'Start a Conversation (WhatsApp)'}</span>
                <ArrowRight size={18} />
              </a>

              <Link
                href="/contacto"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-white/[0.05] border border-zinc-300 dark:border-white/10 text-zinc-800 dark:text-slate-200 px-8 py-4 rounded-full text-base hover:border-amber-500/50 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-zinc-50 dark:hover:bg-white/[0.08] transition-all duration-300 hover:-translate-y-0.5 active:scale-95 font-semibold shadow-sm"
              >
                <span>{language === 'es' ? 'Formulario de Contacto' : 'Contact Form'}</span>
                <ExternalLink size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}