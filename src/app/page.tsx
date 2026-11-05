'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, Download, ArrowRight, Github, Code2, Server, Database, Sparkles, Star, CheckCircle2, Cpu, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';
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
  const phrases = [
    'Full-Stack Developer_',
    'Ingeniero de Sistemas_',
    'Software Architect_',
    'Java & Python Specialist_'
  ];
  const [text, setText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [cvUrl, setCvUrl] = useState('/cv-marlon-pecho.pdf');
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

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

  // Typewriter effect
  useEffect(() => {
    const currentPhrase = phrases[phraseIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && text === currentPhrase) {
      timeout = setTimeout(() => setIsDeleting(true), 2200);
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    } else {
      timeout = setTimeout(() => {
        setText(
          isDeleting
            ? currentPhrase.slice(0, text.length - 1)
            : currentPhrase.slice(0, text.length + 1)
        );
      }, isDeleting ? 35 : 75);
    }

    return () => clearTimeout(timeout);
  }, [text, phraseIndex, isDeleting, phrases]);

  const stackCategories = [
    {
      icon: Code2,
      title: 'Frontend Moderno',
      desc: language === 'es'
        ? 'Interfaces dinámicas, reactivas y accesibles con React 19, Next.js 16, TypeScript y Tailwind CSS.'
        : 'High-performance interactive UIs with React 19, Next.js 16, TypeScript, and Tailwind CSS.',
      skills: ['React 19', 'Next.js 16', 'TypeScript', 'Tailwind CSS', 'Framer Motion']
    },
    {
      icon: Server,
      title: 'Backend & APIs',
      desc: language === 'es'
        ? 'Arquitecturas modulares, microservicios y APIs REST escalables con Java (Spring Boot) y Python (FastAPI/Django).'
        : 'Scalable backend services, resilient microservices, and REST APIs built in Java and Python.',
      skills: ['Java', 'Spring Boot', 'Python', 'FastAPI', 'Node.js']
    },
    {
      icon: Database,
      title: 'Bases de Datos & Cloud',
      desc: language === 'es'
        ? 'Modelado relacional robusto, optimización de queries complejas, migraciones y despliegues en la nube.'
        : 'Relational data modeling, complex query tuning, transactional security, and cloud deployment.',
      skills: ['PostgreSQL', 'Supabase', 'SQL Server', 'Docker', 'Git/GitHub']
    },
    {
      icon: Cpu,
      title: 'Ingeniería de Software',
      desc: language === 'es'
        ? 'Buenas prácticas de código limpio, patrones de diseño, arquitectura hexagonal y testing automatizado.'
        : 'Clean code principles, design patterns, scalable architectures, and automated testing.',
      skills: ['Clean Architecture', 'CI/CD', 'Patrones de Diseño', 'Testing', 'Optimización']
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden">
      <Navbar />

      {/* ================= HERO SECTION ================= */}
      <section id="home" className="relative flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 w-full max-w-7xl min-h-[90vh] sm:min-h-screen">
        
        {/* Glows ambientales sutiles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] max-w-[800px] h-[400px] bg-cyan-500/10 blur-[140px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-10 right-10 w-[40vw] max-w-[500px] h-[300px] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full relative z-10">
          
          {/* Columna Izquierda: Información Principal */}
          <motion.div 
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            {/* Badge de Disponibilidad */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-tag-bg border border-border-color shadow-sm mb-6">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
              </span>
              <span className="text-xs font-mono font-medium text-cyan-400 uppercase tracking-wider">
                {t?.hero?.available || 'Disponible para proyectos'}
              </span>
            </div>

            {/* Nombre con Gradiente de Alto Contraste */}
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-3">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-600">
                Marlon Pecho
              </span>
            </h1>

            {/* Subtítulo dinámico con máquina de escribir */}
            <div className="text-xl sm:text-2xl md:text-3xl font-mono font-bold text-text-secondary mb-6 min-h-[2.5rem] flex items-center">
              <span className="text-cyan-400 mr-2">&gt;</span>
              <span>{text}</span>
            </div>

            {/* Descripción Profesional */}
            <p className="text-base sm:text-lg text-text-muted leading-relaxed max-w-2xl mb-8 font-light">
              {language === 'es'
                ? 'Estudiante de Ingeniería de Sistemas y Desarrollador Full-Stack enfocado en software de alto rendimiento, arquitecturas escalables en Java y Python, y experiencias de usuario refinadas y reactivas.'
                : 'Systems Engineering student & Full-Stack Developer specializing in high-performance software, scalable architectures in Java and Python, and modern reactive web experiences.'}
            </p>

            {/* Botones de Acción Táctiles */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 w-full sm:w-auto">
              <Link
                href="/contacto"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold px-6 py-3.5 rounded-full hover:shadow-lg hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95"
              >
                <span>{t?.hero?.connect || 'Conectemos'}</span>
                <ArrowRight size={16} />
              </Link>
              
              <a
                href={cvUrl}
                download
                className="inline-flex items-center justify-center gap-2 bg-tag-bg border border-border-color text-text-secondary px-6 py-3.5 rounded-full hover:border-cyan-400/60 hover:bg-hover-bg transition-all duration-300 hover:-translate-y-0.5 text-sm sm:text-base shrink-0 active:scale-95"
              >
                <span>{language === 'es' ? 'Descargar CV' : 'Download CV'}</span>
                <Download size={16} />
              </a>

              <ProjectLoadingOverlay t={t} />
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-10 mt-8 border-t border-border-subtle w-full max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono text-cyan-400">2+</p>
                <p className="text-xs text-text-muted mt-0.5">{language === 'es' ? 'Años Exp.' : 'Years Exp.'}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono text-text-primary">10+</p>
                <p className="text-xs text-text-muted mt-0.5">{language === 'es' ? 'Proyectos' : 'Projects'}</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-bold font-mono text-emerald-400">100%</p>
                <p className="text-xs text-text-muted mt-0.5">{language === 'es' ? 'Compromiso' : 'Commitment'}</p>
              </div>
            </div>
          </motion.div>

          {/* Columna Derecha: Tarjeta Fotográfica con Efecto Tecnológico */}
          <motion.div 
            className="lg:col-span-5 flex justify-center items-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          >
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96">
              
              {/* Anillo de resplandor exterior */}
              <div className="absolute -inset-3 bg-gradient-to-tr from-cyan-400/30 via-blue-500/20 to-emerald-400/30 rounded-3xl blur-xl opacity-70 animate-pulse pointer-events-none" />
              
              {/* Marco de tarjeta tecnológico */}
              <div className="relative w-full h-full rounded-3xl p-1 bg-gradient-to-br from-cyan-400/50 via-border-color to-blue-500/50 shadow-2xl overflow-hidden">
                <div className="w-full h-full rounded-[22px] overflow-hidden relative bg-surface-alt">
                  <img 
                    src="/principalmarlonpecho.webp" 
                    alt="Marlon Pecho" 
                    className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-60" />
                </div>
              </div>

              {/* Floating Tech Badges */}
              <motion.div 
                className="absolute -top-3 -right-3 px-3 py-1.5 rounded-xl bg-card-bg/90 backdrop-blur-md border border-cyan-400/40 shadow-lg flex items-center gap-1.5 z-20"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span className="text-xs font-mono font-bold text-cyan-400">Next.js &amp; TS</span>
              </motion.div>
              
              <motion.div 
                className="absolute -bottom-3 -left-3 px-3 py-1.5 rounded-xl bg-card-bg/90 backdrop-blur-md border border-emerald-400/40 shadow-lg flex items-center gap-1.5 z-20"
                animate={{ y: [0, 6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-mono font-bold text-emerald-400">Java &amp; Python</span>
              </motion.div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ================= PROYECTOS DESTACADOS ================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
              <Rocket size={14} />
              <span>{language === 'es' ? 'Portafolio Destacado' : 'Featured Portfolio'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary">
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
              <div key={i} className="h-96 rounded-2xl bg-card-bg border border-border-color animate-pulse" />
            ))}
          </div>
        ) : featuredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group relative rounded-2xl overflow-hidden bg-card-bg border border-border-color hover:border-cyan-400/40 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col"
              >
                {/* Imagen del proyecto */}
                <div className="relative aspect-video w-full overflow-hidden bg-surface-alt">
                  {project.images?.[0]?.image ? (
                    <img
                      src={project.images[0].image}
                      alt={project.title}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-text-muted">
                      <Code2 size={40} className="opacity-30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card-bg via-transparent to-transparent" />

                  {/* Badges de estado superiores */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-surface/85 backdrop-blur-md border border-border-color text-text-secondary">
                      {project.project_type === 'company' ? 'Empresa' : 'Personal'}
                    </span>
                    
                    {project.status === 'COMPLETADO' ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                        Completado
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                        En Proceso
                      </span>
                    )}
                  </div>
                </div>

                {/* Contenido de la tarjeta */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-text-primary group-hover:text-cyan-400 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-sm text-text-muted line-clamp-3 mb-4 font-light leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div>
                    {/* Tech tags */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {Array.isArray(project.technologies) &&
                        project.technologies.slice(0, 4).map((tech, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded text-[11px] font-mono bg-tag-bg border border-border-color text-text-secondary"
                          >
                            {tech}
                          </span>
                        ))}
                      {Array.isArray(project.technologies) && project.technologies.length > 4 && (
                        <span className="px-1.5 py-0.5 text-[11px] font-mono text-text-muted">
                          +{project.technologies.length - 4}
                        </span>
                      )}
                    </div>

                    {/* Botones de acción */}
                    <div className="flex items-center gap-2 pt-3 border-t border-border-subtle">
                      <Link
                        href={`/proyectos/${project.id}`}
                        className="flex-1 text-center py-2 px-3 rounded-lg bg-tag-bg hover:bg-hover-bg border border-border-color text-xs font-semibold text-text-secondary hover:text-cyan-400 transition-colors"
                      >
                        {language === 'es' ? 'Ver Detalles' : 'View Details'}
                      </Link>

                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Demo en vivo"
                          className="p-2 rounded-lg bg-tag-bg hover:bg-hover-bg border border-border-color text-text-muted hover:text-cyan-400 transition-colors"
                        >
                          <ExternalLink size={16} />
                        </a>
                      )}

                      {project.github_link && (
                        <a
                          href={project.github_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Código fuente"
                          className="p-2 rounded-lg bg-tag-bg hover:bg-hover-bg border border-border-color text-text-muted hover:text-cyan-400 transition-colors"
                        >
                          <Github size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </section>

      {/* ================= ARQUITECTURA & TECH STACK ================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <Sparkles size={14} />
            <span>{language === 'es' ? 'Capacidades Técnicas' : 'Core Capabilities'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-text-primary mb-4">
            {language === 'es' ? 'Arquitectura & Stack de Ingeniería' : 'Architecture & Engineering Stack'}
          </h2>
          <p className="text-base sm:text-lg text-text-muted font-light leading-relaxed">
            {language === 'es'
              ? 'Construcción integral de soluciones: desde interfaces con experiencia de usuario impecable hasta capas de persistencia y APIs robustas.'
              : 'End-to-end software craftsmanship: from smooth reactive user interfaces to scalable backends and secure relational data layers.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stackCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-card-bg border border-border-color hover:border-cyan-400/40 hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mb-5">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2.5">
                    {cat.title}
                  </h3>
                  <p className="text-sm text-text-muted font-light leading-relaxed mb-6">
                    {cat.desc}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-4 border-t border-border-subtle">
                  {cat.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-0.5 rounded text-[11px] font-mono bg-tag-bg border border-border-color text-text-secondary font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= TESTIMONIOS ================= */}
      <TestimonialsCarousel />

      {/* ================= CTA FINAL ================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-cyan-950/30 via-surface-alt to-blue-950/20 border border-border-color p-8 sm:p-14 lg:p-20 text-center shadow-2xl">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] max-w-[600px] h-[300px] bg-cyan-500/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text-primary mb-6">
              {language === 'es'
                ? '¿Listo para construir software escalable?'
                : 'Ready to build high-grade scalable software?'}
            </h2>
            <p className="text-base sm:text-xl text-text-muted font-light leading-relaxed mb-8">
              {language === 'es'
                ? 'Ya sea una nueva plataforma, la modernización de tu arquitectura existente o la colaboración en proyectos de ingeniería de sistemas, conversemos.'
                : 'Whether you need a new web platform, architecture modernization, or software engineering consulting, let’s talk.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold px-8 py-4 rounded-full text-base hover:shadow-xl hover:shadow-cyan-400/25 transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
              >
                <span>{language === 'es' ? 'Iniciar Conversación' : 'Start a Conversation'}</span>
                <ArrowRight size={18} />
              </Link>

              <a
                href="https://wa.me/51907326121"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-tag-bg border border-border-color text-text-secondary px-8 py-4 rounded-full text-base hover:border-emerald-400/60 hover:text-emerald-400 hover:bg-hover-bg transition-all duration-300 hover:-translate-y-0.5 active:scale-95"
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