'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, Download, ArrowRight, Github, Code2, Server, Database, Sparkles, CheckCircle2, Cpu, Rocket, Layers, ShieldCheck, Terminal, Cloud } from 'lucide-react';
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

  // Smooth role rotation without character truncation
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

  const stackCategories = [
    {
      icon: Code2,
      accent: 'cyan',
      title: 'Frontend Architecture',
      desc: language === 'es'
        ? 'Interfaces dinámicas, reactivas y accesibles con Next.js 16, React 19, TypeScript y Tailwind CSS.'
        : 'High-performance interactive UIs with Next.js 16, React 19, TypeScript, and Tailwind CSS.',
      skills: [
        { name: 'React 19', icon: Code2 },
        { name: 'Next.js 16', icon: Layers },
        { name: 'TypeScript', icon: Terminal },
        { name: 'Tailwind CSS', icon: Sparkles },
        { name: 'Framer Motion', icon: Sparkles }
      ]
    },
    {
      icon: Server,
      accent: 'blue',
      title: 'Backend & APIs',
      desc: language === 'es'
        ? 'Arquitecturas modulares, microservicios y APIs REST escalables con Java (Spring Boot) y Python (FastAPI).'
        : 'Scalable backend services, resilient microservices, and REST APIs built with Java and Python.',
      skills: [
        { name: 'Java', icon: Server },
        { name: 'Spring Boot', icon: Cpu },
        { name: 'Python', icon: Terminal },
        { name: 'FastAPI', icon: Server },
        { name: 'Node.js', icon: Code2 }
      ]
    },
    {
      icon: Database,
      accent: 'sky',
      title: 'Bases de Datos & Cloud',
      desc: language === 'es'
        ? 'Modelado relacional robusto, optimización de queries complejas, migraciones y persistencia segura.'
        : 'Relational data modeling, complex query tuning, transactional security, and cloud deployment.',
      skills: [
        { name: 'PostgreSQL', icon: Database },
        { name: 'Supabase', icon: Database },
        { name: 'SQL Server', icon: Database },
        { name: 'Docker', icon: Cloud },
        { name: 'Git & GitHub', icon: Terminal }
      ]
    },
    {
      icon: Cpu,
      accent: 'purple',
      title: 'Ingeniería de Software',
      desc: language === 'es'
        ? 'Buenas prácticas de código limpio, patrones de diseño, arquitectura hexagonal y testing automatizado.'
        : 'Clean code principles, design patterns, scalable architectures, and automated testing.',
      skills: [
        { name: 'Clean Architecture', icon: ShieldCheck },
        { name: 'CI/CD Pipelines', icon: Cloud },
        { name: 'Testing Unitario', icon: CheckCircle2 },
        { name: 'Patrones GoF', icon: Layers },
        { name: 'Optimización Web', icon: Sparkles }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section id="home" className="relative flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 w-full max-w-7xl min-h-[90vh] sm:min-h-screen">
        
        {/* Mallas de gradientes radiales difusos (alta dispersión de volumen) */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] radial-mesh-cyan pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[550px] h-[550px] radial-mesh-blue pointer-events-none -z-10" />
        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[80vw] max-w-[900px] h-[350px] bg-cyan-600/5 blur-[160px] rounded-full pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full relative z-10">
          
          {/* Columna Izquierda: Información Principal */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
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

            {/* Subtítulo dinámico asegurado: visualización completa sin truncamiento */}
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

            {/* Botones de Acción Táctiles */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 w-full sm:w-auto">
              <Link
                href="/contacto"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold px-6 py-3.5 rounded-full hover:shadow-lg hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95"
              >
                <span>{t?.hero?.connect || 'Conectemos'}</span>
                <ArrowRight size={16} />
              </Link>
              
              <a
                href={cvUrl}
                download
                className="inline-flex items-center justify-center gap-2 bg-white/[0.04] border border-white/10 text-slate-200 px-6 py-3.5 rounded-full hover:border-cyan-400/50 hover:bg-white/[0.08] hover:text-white transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95"
              >
                <span>{language === 'es' ? 'Descargar CV' : 'Download CV'}</span>
                <Download size={16} />
              </a>

              <ProjectLoadingOverlay t={t} />
            </div>

            {/* Métricas de Impacto: Bloque abierto con separadores verticales ultrafinos */}
            <div className="flex items-center divide-x divide-white/10 pt-8 mt-8 border-t border-white/10 w-full max-w-lg">
              <div className="pr-6 sm:pr-8 text-left">
                <p className="font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">2+</p>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Años Exp.' : 'Years Exp.'}
                </p>
              </div>
              <div className="px-6 sm:px-8 text-left">
                <p className="font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums">10+</p>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Proyectos' : 'Projects'}
                </p>
              </div>
              <div className="pl-6 sm:pl-8 text-left">
                <p className="font-mono text-3xl sm:text-4xl font-extrabold text-cyan-400 tracking-tight tabular-nums">100%</p>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-mono">
                  {language === 'es' ? 'Compromiso' : 'Commitment'}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Columna Derecha: Fotografía de Estudio Digital con Borde Translúcido y Sombra Difusa */}
          <motion.div 
            className="lg:col-span-5 flex justify-center items-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          >
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-92 md:h-92">
              
              {/* Halo difuso envolvente de tridimensionalidad */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-cyan-500/25 via-blue-500/20 to-sky-400/20 rounded-3xl blur-2xl opacity-80 pointer-events-none" />
              
              {/* Marco digital limpio de 1px */}
              <div className="relative w-full h-full rounded-3xl p-1 bg-gradient-to-br from-white/20 via-white/5 to-cyan-500/30 shadow-[0_20px_60px_-15px_rgba(34,211,238,0.25)] overflow-hidden border border-white/10">
                <div className="w-full h-full rounded-[22px] overflow-hidden relative bg-[#101522]">
                  <img 
                    src="/principalmarlonpecho.webp" 
                    alt="Marlon Pecho" 
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700 filter contrast-[1.04] brightness-[0.98]"
                  />
                  {/* Máscara de iluminación de estudio */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-transparent to-black/20 opacity-70" />
                </div>
              </div>

              {/* Insignia Tecnológica Flotante Superior */}
              <motion.div 
                className="absolute -top-3 -right-3 px-3 py-1.5 rounded-xl bg-[#101522]/90 backdrop-blur-md border border-cyan-400/30 shadow-xl flex items-center gap-1.5 z-20"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-xs font-mono font-bold text-cyan-300">Next.js &amp; TS</span>
              </motion.div>
              
              {/* Insignia Tecnológica Flotante Inferior */}
              <motion.div 
                className="absolute -bottom-3 -left-3 px-3 py-1.5 rounded-xl bg-[#101522]/90 backdrop-blur-md border border-blue-400/30 shadow-xl flex items-center gap-1.5 z-20"
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                <span className="text-xs font-mono font-bold text-blue-300">Java &amp; Python</span>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= PROYECTOS DESTACADOS ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] radial-mesh-cyan pointer-events-none -z-10" />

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
              <div key={i} className="h-96 rounded-2xl bg-[#101522] border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : featuredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group relative rounded-2xl overflow-hidden bg-[#101522] border border-white/10 hover:border-cyan-400/40 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Captura de 16:9 con gradiente oscuro inferior */}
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
                    {/* Gradiente oscuro inferior que garantiza la legibilidad de la tarjeta */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#101522] via-[#101522]/50 to-transparent" />

                    {/* Botón flotante discreto de enlaces externos */}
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

                    {/* Insignia de tipo */}
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-black/60 backdrop-blur-md border border-white/15 text-slate-200">
                        {project.project_type === 'company' ? 'Empresa' : 'Personal'}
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
                          className="px-2 py-0.5 rounded text-[11px] font-mono bg-white/[0.05] border border-white/10 text-slate-300"
                        >
                          {tech}
                        </span>
                      ))}
                    {Array.isArray(project.technologies) && project.technologies.length > 4 && (
                      <span className="px-1.5 py-0.5 text-[11px] font-mono text-slate-500">
                        +{project.technologies.length - 4}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/proyectos/${project.id}`}
                    className="block w-full text-center py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-cyan-400/50 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition-all duration-200"
                  >
                    {language === 'es' ? 'Ver Detalles' : 'View Details'}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      {/* ================= BLOQUE DE STACK TECNOLÓGICO (BENTO CARDS) ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5 relative">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <Sparkles size={14} />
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

        {/* Cuadrícula Bento con borde luminoso y elevación sutil */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stackCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="group relative p-6 rounded-2xl bg-gradient-to-b from-[#131826] to-[#0E121C] border border-white/10 hover:border-cyan-400/40 hover:shadow-[0_0_30px_rgba(34,211,238,0.12)] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-105 group-hover:bg-cyan-500/15 transition-all">
                    <Icon size={24} />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-white group-hover:text-cyan-300 transition-colors mb-2.5">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-slate-400 font-normal leading-relaxed mb-6">
                    {cat.desc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                  {cat.skills.map((skill, sIdx) => {
                    const SkillIcon = skill.icon;
                    return (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono bg-white/[0.04] border border-white/10 text-slate-300 group-hover:border-cyan-400/20 transition-colors"
                      >
                        <SkillIcon size={12} className="text-cyan-400" />
                        <span>{skill.name}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <TestimonialsCarousel />

      {/* ================= CTA FINAL ================= */}
      <section className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-white/5">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#101522] via-[#0D111A] to-[#0A0D14] border border-white/10 p-8 sm:p-14 lg:p-16 text-center shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] radial-mesh-cyan pointer-events-none" />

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

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold px-8 py-4 rounded-full text-base hover:shadow-xl hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
              >
                <span>{language === 'es' ? 'Iniciar Conversación' : 'Start a Conversation'}</span>
                <ArrowRight size={18} />
              </Link>

              <a
                href="https://wa.me/51907326121"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white/[0.05] border border-white/10 text-slate-200 px-8 py-4 rounded-full text-base hover:border-cyan-400/50 hover:text-cyan-300 hover:bg-white/[0.08] transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
              >
                <span>WhatsApp</span>
                <ExternalLink size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}