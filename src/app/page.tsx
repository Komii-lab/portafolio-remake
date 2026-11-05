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
    'Ingeniero de Software',
    'Full-Stack Developer',
    'Java & Python Specialist',
    'Arquitecto de Soluciones Cloud'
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
    <div className="min-h-screen bg-[#0E1015] text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section id="home" className="relative flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 w-full max-w-7xl min-h-[90vh] sm:min-h-screen">
        
        {/* Halos de gradiente radial difuso (mesh glows en cyan y azul tenue) */}
        <div className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none -z-10" />
        <div className="absolute top-1/2 right-10 w-[500px] h-[500px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full relative z-10">
          
          {/* Columna Izquierda: Información Principal */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Badge de Disponibilidad */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 shadow-inner mb-6 backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400"></span>
              </span>
              <span className="text-xs font-mono font-medium text-cyan-300 uppercase tracking-wider">
                {t?.hero?.available || 'Disponible para proyectos'}
              </span>
            </div>

            {/* Nombre Principal en Blanco Puro con Alto Contraste */}
            <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-3 leading-[1.08]">
              Marlon Pecho
            </h1>

            {/* Subtítulo dinámico asegurado sin cortes huérfanos */}
            <div className="text-xl sm:text-2xl md:text-3xl font-mono font-semibold mb-6 min-h-[2.8rem] flex items-center justify-center lg:justify-start">
              <span className="text-cyan-400 mr-2.5 font-bold select-none">&gt;</span>
              <div className="inline-block">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={roleIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="text-slate-100 font-bold"
                  >
                    {roles[roleIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="inline-block w-2 h-6 bg-cyan-400 ml-2 animate-pulse rounded-xs" />
            </div>

            {/* Descripción Profesional de Alto Contraste */}
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-8 font-normal">
              {language === 'es'
                ? 'Estudiante de Ingeniería de Sistemas y Desarrollador Full-Stack enfocado en software de alto rendimiento, arquitecturas escalables en Java y Python, y experiencias de usuario refinadas y reactivas.'
                : 'Systems Engineering student & Full-Stack Developer specializing in high-performance software, scalable architectures in Java and Python, and modern reactive web experiences.'}
            </p>

            {/* Botones de Acción Táctiles y Responsivos */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 w-full sm:w-auto">
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar%20sobre%20un%20proyecto."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold px-6 py-3.5 rounded-full hover:shadow-lg hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95 cursor-pointer shadow-md shadow-cyan-500/20"
              >
                <FaWhatsapp className="w-5 h-5 text-slate-950" />
                <span>{language === 'es' ? 'Hablemos por WhatsApp' : 'Chat on WhatsApp'}</span>
              </a>

              <Link
                href="/contacto"
                className="inline-flex items-center justify-center gap-2 bg-white/[0.04] border border-white/10 text-slate-200 px-6 py-3.5 rounded-full hover:border-cyan-400/50 hover:bg-white/[0.08] hover:text-white transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95 font-semibold"
              >
                <span>{t?.hero?.connect || 'Conectemos'}</span>
                <ArrowRight size={16} />
              </Link>
              
              <a
                href={cvUrl}
                download
                className="inline-flex items-center justify-center gap-2 bg-white/[0.04] border border-white/10 text-slate-200 px-6 py-3.5 rounded-full hover:border-cyan-400/50 hover:bg-white/[0.08] hover:text-white transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95 font-semibold"
              >
                <span>{language === 'es' ? 'Descargar CV' : 'Download CV'}</span>
                <Download size={16} />
              </a>

              <ProjectLoadingOverlay t={t} />
            </div>

            {/* Métricas de Impacto: Grid responsivo sin desbordamiento en móviles */}
            <div className="grid grid-cols-3 divide-x divide-white/10 pt-8 mt-8 border-t border-white/10 w-full max-w-lg text-center sm:text-left">
              <div className="pr-3 sm:pr-8">
                <p className="font-mono text-2xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">2+</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Años Exp.' : 'Years Exp.'}
                </p>
              </div>
              <div className="px-3 sm:px-8">
                <p className="font-mono text-2xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">10+</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Proyectos' : 'Projects'}
                </p>
              </div>
              <div className="pl-3 sm:pl-8">
                <p className="font-mono text-2xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">100%</p>
                <p className="text-[10px] sm:text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Compromiso' : 'Commitment'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Columna Derecha: Contenedor con Marco Translúcido Sutil (Sin Borde Duro ni Glow Saturado) */}
          <motion.div 
            className="lg:col-span-5 flex justify-center items-center relative"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.2 }}
          >
            {/* Halo difuso tenue de luz cian detrás de la foto */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none -z-10" />

            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-88 md:h-88 rounded-2xl p-1 bg-gradient-to-b from-white/[0.08] to-white/[0.02] border border-white/10 shadow-2xl shadow-black/80 transition-all duration-500 hover:border-white/20">
              <div className="w-full h-full rounded-[14px] overflow-hidden relative bg-neutral-900">
                <img 
                  src="/principalmarlonpecho.webp" 
                  alt="Marlon Pecho" 
                  className="w-full h-full object-cover object-top filter brightness-[0.95] contrast-[1.03] saturate-[0.88]"
                />
                {/* Sutil máscara inferior para fundirse con la base carbón */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/85 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= PROYECTOS DESTACADOS ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5 relative">
        {/* Mesh glow difuso detrás de las tarjetas destacadas */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[450px] bg-blue-600/10 blur-[140px] rounded-full pointer-events-none -z-10" />

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
              <Rocket size={14} />
              <span>{language === 'es' ? 'Portafolio Destacado' : 'Featured Portfolio'}</span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
              {language === 'es' ? 'Proyectos de Alto Impacto' : 'High-Impact Projects'}
            </h2>
          </div>

          <Link
            href="/proyectos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300 transition-colors group shrink-0"
          >
            <span>{language === 'es' ? 'Ver todos los proyectos' : 'View all projects'}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loadingProjects ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-neutral-900/40 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : featuredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group relative rounded-3xl overflow-hidden bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1 flex flex-col justify-between shadow-xl shadow-black/40 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.04] before:to-transparent before:pointer-events-none"
              >
                <div>
                  {/* Captura de 16:9 estandarizada con gradiente oscuro inferior */}
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0A0D14]">
                    {project.images?.[0]?.image ? (
                      <img
                        src={project.images[0].image}
                        alt={project.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500">
                        <Code2 size={40} className="opacity-30" />
                      </div>
                    )}
                    
                    {/* Gradiente oscuro inferior: from-black/80 via-black/30 to-transparent */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                    {/* Botones discretos flotantes */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Demo"
                          className="p-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-400 hover:border-cyan-400/50 transition-colors"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                      {project.github_link && (
                        <a
                          href={project.github_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub"
                          className="p-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-400 hover:border-cyan-400/50 transition-colors"
                        >
                          <Github size={14} />
                        </a>
                      )}
                    </div>

                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-black/70 backdrop-blur-md border border-white/15 text-neutral-200">
                        {project.project_type === 'company' ? (project.company || 'Empresa') : 'Personal'}
                      </span>
                    </div>
                  </div>

                  {/* Contenido de la tarjeta */}
                  <div className="p-6">
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-2 mb-4 font-normal leading-relaxed">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Footer de la tarjeta */}
                <div className="px-6 pb-6 pt-0">
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {Array.isArray(project.technologies) &&
                      project.technologies.slice(0, 4).map((tech, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-neutral-800/60 border border-white/10 text-neutral-300"
                        >
                          {tech}
                        </span>
                      ))}
                    {Array.isArray(project.technologies) && project.technologies.length > 4 && (
                      <span className="px-1.5 py-1 text-[11px] font-mono text-slate-500">
                        +{project.technologies.length - 4}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/proyectos/${project.id}`}
                    className="block w-full text-center py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/30 text-xs font-semibold text-slate-200 hover:text-cyan-300 transition-all duration-200"
                  >
                    {language === 'es' ? 'Ver Detalles' : 'View Details'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      {/* ================= BENTO GRID: STACK TECNOLÓGICO Y ARQUITECTURA ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5 relative">
        {/* Mesh glow difuso detrás del bento grid */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-cyan-500/10 blur-[150px] rounded-full pointer-events-none -z-10" />

        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <span>{language === 'es' ? 'Stack de Ingeniería' : 'Engineering Stack'}</span>
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
            {language === 'es' ? 'Arquitectura & Capacidades Técnicas' : 'Architecture & Core Capabilities'}
          </h2>
          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            {language === 'es'
              ? 'Diseño integral de software con estándares profesionales: desde interfaces reactivas hasta microservicios y capas de datos resilientes.'
              : 'End-to-end software craftsmanship: from smooth reactive user interfaces to scalable backends and secure relational data layers.'}
          </p>
        </div>

        {/* ESTRUCTURA BENTO ASIMÉTRICA: Rompiendo la cuadrícula homogénea */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          
          {/* Card 1: Frontend Architecture (Spans 2 cols) */}
          <div className="lg:col-span-2 group relative p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent before:pointer-events-none flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center shadow-inner group-hover:scale-105 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/30 transition-all">
                  <Code2 size={24} />
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20">
                  Core Specialty
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-3">
                Frontend Architecture &amp; Modern UX
              </h3>
              <p className="text-sm text-slate-300 font-normal leading-relaxed mb-6 max-w-xl">
                Desarrollo de interfaces reactivas, accesibles y de ultra alto rendimiento con Next.js 16 (App Router, Server Components), React 19, TypeScript y Tailwind CSS v4. Enfoque riguroso en Core Web Vitals y diseño adaptativo fluido.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'React 19', icon: SiReact, color: '#61DAFB' },
                  { name: 'Next.js 16', icon: SiNextdotjs, color: '#FFFFFF' },
                  { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
                  { name: 'Tailwind CSS', icon: SiTailwindcss, color: '#06B6D4' },
                  { name: 'Framer Motion', icon: SiFramer, color: '#0055FF' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-neutral-800/60 border border-white/10 text-neutral-300 hover:text-white transition-colors"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                ⚡ Cero CLS • Server Actions • Sub-second First Contentful Paint
              </p>
            </div>
          </div>

          {/* Card 2: Backend & Distributed Microservices (Spans 1 col) */}
          <div className="lg:col-span-1 group relative p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent before:pointer-events-none flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center mb-5 shadow-inner group-hover:scale-105 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/30 transition-all">
                <Server size={24} />
              </div>

              <h3 className="font-heading text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-3">
                Backend &amp; Microservicios
              </h3>
              <p className="text-sm text-slate-300 font-normal leading-relaxed mb-6">
                APIs RESTful y microservicios modulares de alta concurrencia construidos con Java (Spring Boot) y Python (FastAPI).
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Java', icon: FaJava, color: '#ED8B00' },
                  { name: 'Spring Boot', icon: SiSpring, color: '#6DB33F' },
                  { name: 'Python', icon: SiPython, color: '#3776AB' },
                  { name: 'FastAPI', icon: SiFastapi, color: '#009688' },
                  { name: 'Node.js', icon: SiNodedotjs, color: '#5FA04E' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-neutral-800/60 border border-white/10 text-neutral-300 hover:text-white transition-colors"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                🔒 REST APIs • WebSockets • Latencia &lt; 50ms
              </p>
            </div>
          </div>

          {/* Card 3: Bases de Datos & Persistencia (Spans 1 col) */}
          <div className="lg:col-span-1 group relative p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent before:pointer-events-none flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center mb-5 shadow-inner group-hover:scale-105 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/30 transition-all">
                <Database size={24} />
              </div>

              <h3 className="font-heading text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-3">
                Bases de Datos &amp; Persistencia
              </h3>
              <p className="text-sm text-slate-300 font-normal leading-relaxed mb-6">
                Diseño relacional riguroso, políticas de seguridad a nivel de fila (RLS), migraciones y afinamiento de queries complejas.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'PostgreSQL', icon: SiPostgresql, color: '#4169E1' },
                  { name: 'Supabase', icon: SiSupabase, color: '#3ECF8E' },
                  { name: 'SQL Server', icon: DiMsqlServer, color: '#CC292B' },
                  { name: 'Firebase', icon: SiFirebase, color: '#FFCA28' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-neutral-800/60 border border-white/10 text-neutral-300 hover:text-white transition-colors"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                📊 ACID • Índices B-Tree • Optimización de Consultas
              </p>
            </div>
          </div>

          {/* Card 4: DevOps, Cloud & Patrones de Ingeniería (Spans 2 cols) */}
          <div className="lg:col-span-2 group relative p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 shadow-xl shadow-black/40 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.05] before:to-transparent before:pointer-events-none flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center shadow-inner group-hover:scale-105 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/30 transition-all">
                  <Cpu size={24} />
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold text-neutral-300 bg-white/[0.05] border border-white/10">
                  Ingeniería &amp; DevOps
                </span>
              </div>

              <h3 className="font-heading text-xl sm:text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-3">
                DevOps, CI/CD &amp; Patrones de Software
              </h3>
              <p className="text-sm text-slate-300 font-normal leading-relaxed mb-6 max-w-xl">
                Contenedorización con Docker, integración y despliegue continuo mediante GitHub Actions, arquitectura hexagonal, pruebas unitarias automatizadas y principios SOLID aplicados a entornos productivos.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-2">
                {[
                  { name: 'Docker', icon: SiDocker, color: '#2496ED' },
                  { name: 'GitHub Actions', icon: SiGithubactions, color: '#2088FF' },
                  { name: 'Vercel', icon: SiVercel, color: '#FFFFFF' },
                  { name: 'Testing Automatizado', icon: SiJest, color: '#C21325' },
                  { name: 'Arquitectura Hexagonal', icon: ShieldCheck, color: '#06B6D4' },
                ].map((skill, sIdx) => {
                  const SkillIcon = skill.icon;
                  return (
                    <span
                      key={sIdx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono bg-neutral-800/60 border border-white/10 text-neutral-300 hover:text-white transition-colors"
                    >
                      <SkillIcon size={14} style={{ color: skill.color }} />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                🚀 CI/CD Pipelines • Clean Code • 99.9% Uptime
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <TestimonialsCarousel />

      {/* ================= CTA FINAL ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#101522] via-[#0D111A] to-[#0A0D14] border border-white/10 p-8 sm:p-14 lg:p-16 text-center shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
              {language === 'es'
                ? '¿Listo para construir software escalable?'
                : 'Ready to build high-grade scalable software?'}
            </h2>
            <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed mb-8">
              {language === 'es'
                ? 'Ya sea una nueva plataforma, la modernización de tu arquitectura existente o la colaboración en proyectos de ingeniería de sistemas, conversemos.'
                : 'Whether you need a new web platform, architecture modernization, or software engineering consulting, let’s talk.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20me%20gustar%C3%ADa%20iniciar%20una%20conversaci%C3%B3n%20sobre%20un%20proyecto%20de%20software."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold px-8 py-4 rounded-full text-base hover:shadow-xl hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 active:scale-95 cursor-pointer shadow-lg shadow-cyan-500/20"
              >
                <FaWhatsapp className="w-5 h-5 text-slate-950" />
                <span>{language === 'es' ? 'Iniciar Conversación (WhatsApp)' : 'Start a Conversation (WhatsApp)'}</span>
                <ArrowRight size={18} />
              </a>

              <Link
                href="/contacto"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/[0.05] border border-white/10 text-slate-200 px-8 py-4 rounded-full text-base hover:border-cyan-400/50 hover:text-cyan-300 hover:bg-white/[0.08] transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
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