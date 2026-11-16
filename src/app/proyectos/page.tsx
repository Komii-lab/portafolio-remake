'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, Github, Code2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Variants } from 'framer-motion';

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
    display_sections?: string[];
    [key: string]: any;
  };
  featured?: boolean;
}

export default function ProyectosPage() {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    let ignore = false;
    const fetchProjects = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('portfolio_project')
        .select('*, images:portfolio_projectimage(image)')
        .order('created_at', { ascending: false });

      if (!error && data && !ignore) {
        const sorted = [...data].sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });
        setProjects(sorted);
      }
      setIsLoading(false);
    };
    fetchProjects();

    const onFocus = () => { fetchProjects(); };
    window.addEventListener('focus', onFocus);
    return () => {
      ignore = true;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const getProjectCategory = (project: Project): 'saas' | 'custom' | 'corporate' => {
    const t = (project.title || '').toLowerCase();
    const d = (project.description || '').toLowerCase();
    
    if (t.includes('ventify') || t.includes('komi') || t.includes('saas') || d.includes('saas') || d.includes('punto de venta') || d.includes('inventario')) {
      return 'saas';
    }
    if (t.includes('café') || t.includes('bravazo') || t.includes('hilos') || t.includes('inmobiliaria') || d.includes('e-commerce') || d.includes('tienda') || d.includes('comanda')) {
      return 'custom';
    }
    return 'corporate';
  };

  const customProjectTypes = Array.from(
    new Set(
      projects
        .map((p) => p.project_type)
        .filter((t): t is string => Boolean(t) && t !== 'personal' && t !== 'company')
    )
  );

  const categories = [
    { id: 'all', label: language === 'es' ? 'Todos los Proyectos' : 'All Projects' },
    { id: 'saas', label: language === 'es' ? 'Productos SaaS' : 'SaaS Products' },
    { id: 'custom', label: language === 'es' ? 'Plataformas y E-commerce' : 'Platforms and E-commerce' },
    { id: 'corporate', label: language === 'es' ? 'Sitios Corporativos' : 'Corporate Sites' },
    ...customProjectTypes.map((type) => ({ id: `type:${type}`, label: type })),
  ];

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  };

  const getProjectSections = (project: Project): string[] => {
    const explicit = project.content_structure?.display_sections;
    if (Array.isArray(explicit)) {
      return explicit;
    }
    if (project.project_type && project.project_type !== 'personal' && project.project_type !== 'company') {
      return [];
    }
    return [getProjectCategory(project)];
  };

  const saasProjects = projects.filter(p => getProjectSections(p).includes('saas'));
  const customProjects = projects.filter(p => getProjectSections(p).includes('custom'));
  const corporateProjects = projects.filter(p => getProjectSections(p).includes('corporate'));
  const otherTypeProjects = projects.filter(p => getProjectSections(p).length === 0);

  const filteredProjects = projects.filter(project => {
    if (activeCategory === 'all') return true;
    if (activeCategory.startsWith('type:')) {
      return project.project_type === activeCategory.slice(5);
    }
    return getProjectSections(project).includes(activeCategory);
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-white/20 overflow-x-hidden">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="max-w-3xl mb-10 sm:mb-14">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              {language === 'es' ? 'Portafolio de Ingeniería' : 'Engineering Portfolio'}
            </span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
            {t.projects?.title || 'Proyectos'}
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed">
            {language === 'es'
              ? 'Sistemas de software, productos SaaS y plataformas a medida diseñadas para automatizar la operación de negocios reales.'
              : 'Software systems, SaaS products, and custom platforms engineered to automate real-world SME business operations.'}
          </p>
        </div>

        {/* SELECTOR DE CATEGORÍAS */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-12 border-b border-zinc-200 dark:border-white/[0.08]">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[38px] px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'btn-theme-primary font-semibold shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-white/[0.05]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-zinc-200/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-white/[0.08] animate-pulse" />
            ))}
          </div>
        )}

        {/* PROYECTOS: Cuando activeCategory === 'all' mostramos los 3 niveles con jerarquía editorial */}
        {!isLoading && activeCategory === 'all' && (
          <div className="space-y-20">
            {/* TIER 1: PRODUCTOS SAAS */}
            {saasProjects.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {language === 'es' ? 'Productos Propios' : 'Proprietary Products'}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                      {language === 'es' ? 'SaaS y plataformas de producto en operación y producción continua.' : 'SaaS and product platforms in active production.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">01 / PRODUCTOS</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {saasProjects.map((project) => (
                    <article
                      key={project.id}
                      className="group relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        {/* Device frame preview */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 border-b border-zinc-200 dark:border-white/[0.08]">
                          {project.images?.[0]?.image ? (
                            <img
                              src={project.images[0].image}
                              alt={project.title}
                              className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-500">
                              <Code2 size={40} className="opacity-40" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                            {project.link && (
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={language === 'es' ? 'Ver en vivo' : 'Live site'}
                                className="min-w-[34px] min-h-[34px] flex items-center justify-center p-2 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white transition-colors"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            {project.github_link && (
                              <a
                                href={project.github_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Código GitHub"
                                className="min-w-[34px] min-h-[34px] flex items-center justify-center p-2 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white transition-colors"
                              >
                                <Github size={14} />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Contenido */}
                        <div className="p-6">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                              SaaS propio
                            </span>
                            <span className="text-zinc-400 dark:text-zinc-600">•</span>
                            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400">
                              En producción
                            </span>
                          </div>

                          <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                            {project.title}
                          </h3>

                          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      {/* Footer de la tarjeta: Tech tags + Link */}
                      <div className="px-6 pb-6 pt-0">
                        <div className="flex flex-wrap gap-1.5 mb-5">
                          {Array.isArray(project.technologies) &&
                            project.technologies.slice(0, 3).map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                          <Link
                            href={`/proyectos/${project.id}`}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-white transition-colors group/link"
                          >
                            <span>{language === 'es' ? 'Ver caso de estudio' : 'View case study'}</span>
                            <span className="inline-block transition-transform group-link:translate-x-1">→</span>
                          </Link>

                          {project.link && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors inline-flex items-center gap-1"
                            >
                              <span>{language === 'es' ? 'Ver en vivo' : 'Live'}</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* TIER 2: PLATAFORMAS A MEDIDA */}
            {customProjects.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {language === 'es' ? 'Plataformas a Medida y E-commerce' : 'Custom Platforms and E-commerce'}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                      {language === 'es' ? 'Sistemas con arquitectura específica desarrollados para empresas y clientes.' : 'Engineered business systems and platforms for clients.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">02 / PLATAFORMAS</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {customProjects.map((project) => (
                    <article
                      key={project.id}
                      className="group relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 border-b border-zinc-200 dark:border-white/[0.08]">
                          {project.images?.[0]?.image ? (
                            <img
                              src={project.images[0].image}
                              alt={project.title}
                              className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-500">
                              <Code2 size={36} className="opacity-40" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                            {project.link && (
                              <a
                                href={project.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={language === 'es' ? 'Ver en vivo' : 'Live site'}
                                className="min-w-[34px] min-h-[34px] flex items-center justify-center p-2 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white transition-colors"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                          </div>
                        </div>

                        <div className="p-5 sm:p-6">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                              {project.company ? `Cliente: ${project.company}` : 'Solución a medida'}
                            </span>
                          </div>

                          <h3 className="font-heading text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                            {project.title}
                          </h3>

                          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {Array.isArray(project.technologies) &&
                            project.technologies.slice(0, 3).map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>

                        <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                          <Link
                            href={`/proyectos/${project.id}`}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-white transition-colors group/link"
                          >
                            <span>{language === 'es' ? 'Ver caso de estudio' : 'View case study'}</span>
                            <span className="inline-block transition-transform group-link:translate-x-1">→</span>
                          </Link>

                          {project.link && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors inline-flex items-center gap-1"
                            >
                              <span>{language === 'es' ? 'Ver en vivo' : 'Live'}</span>
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* TIER 3: SITIOS CORPORATIVOS & OTROS (LISTA EDITORIAL LIMPIA) */}
            {corporateProjects.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {language === 'es' ? 'Sitios Corporativos y Otros Desarrollos' : 'Corporate Sites and Other Work'}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                      {language === 'es' ? 'Ecosistemas web corporativos, optimización de conversión y servicios digitales.' : 'Corporate web ecosystems, conversion optimization, and digital services.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">03 / CORPORATIVOS</span>
                </div>

                <div className="rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-zinc-900/40 divide-y divide-zinc-200 dark:divide-white/[0.08] overflow-hidden">
                  {corporateProjects.map((project) => (
                    <div
                      key={project.id}
                      className="p-5 sm:p-6 hover:bg-zinc-50 dark:hover:bg-white/[0.02] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="max-w-2xl">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                            {project.company || 'Consigueventas'}
                          </span>
                        </div>
                        <h3 className="font-heading text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1">
                          {project.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                          {project.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <div className="flex flex-wrap gap-1.5">
                          {Array.isArray(project.technologies) &&
                            project.technologies.slice(0, 3).map((tech, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-100 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 pl-2 border-l border-zinc-200 dark:border-white/[0.08]">
                          <Link
                            href={`/proyectos/${project.id}`}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-zinc-900 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.08] transition-colors"
                          >
                            {language === 'es' ? 'Detalles' : 'Details'}
                          </Link>
                          {project.link && (
                            <a
                              href={project.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-white/[0.08] transition-colors"
                              title="Visitar sitio"
                            >
                              <ExternalLink size={15} />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* TIER 4: PROYECTOS CON TIPO PERSONALIZADO SIN SECCIÓN FIJA */}
            {otherTypeProjects.length > 0 && (
              <section>
                <div className="flex items-baseline justify-between mb-6 pb-3 border-b border-zinc-200 dark:border-white/[0.08]">
                  <div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                      {language === 'es' ? 'Proyectos Especializados' : 'Specialized Projects'}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                      {language === 'es' ? 'Proyectos clasificados por tipo personalizado.' : 'Projects grouped by custom type.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">04 / ESPECIALIZADOS</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherTypeProjects.map((project) => (
                    <article
                      key={project.id}
                      className="group rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="aspect-[16/10] rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-white/[0.08] mb-4">
                          {project.images?.[0]?.image ? (
                            <img
                              src={project.images[0].image}
                              alt={project.title}
                              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-400">
                              <Code2 size={28} className="opacity-40" />
                            </div>
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                          {project.project_type}
                        </span>
                        <h3 className="font-heading text-lg font-bold text-zinc-900 dark:text-zinc-50 mt-1 mb-1.5">
                          {project.title}
                        </h3>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-4">
                          {project.description}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                        <Link
                          href={`/proyectos/${project.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-white transition-colors"
                        >
                          <span>{language === 'es' ? 'Ver caso de estudio' : 'View case study'}</span>
                          <span>→</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* PROYECTOS FILTRADOS POR CATEGORÍA ESPECÍFICA */}
        {!isLoading && activeCategory !== 'all' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900 border-b border-zinc-200 dark:border-white/[0.08]">
                    {project.images?.[0]?.image ? (
                      <img
                        src={project.images[0].image}
                        alt={project.title}
                        className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-500">
                        <Code2 size={36} className="opacity-40" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={language === 'es' ? 'Ver en vivo' : 'Live site'}
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center p-2 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-zinc-300 hover:text-white transition-colors"
                        >
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                        {project.project_type && project.project_type !== 'personal' && project.project_type !== 'company'
                          ? project.project_type
                          : project.company
                            ? project.company
                            : 'Proyecto'}
                      </span>
                    </div>

                    <h3 className="font-heading text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                      {project.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                      {project.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {Array.isArray(project.technologies) &&
                      project.technologies.slice(0, 3).map((tech, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                  </div>

                  <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                    <Link
                      href={`/proyectos/${project.id}`}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-white transition-colors group/link"
                    >
                      <span>{language === 'es' ? 'Ver caso de estudio' : 'View case study'}</span>
                      <span className="inline-block transition-transform group-link:translate-x-1">→</span>
                    </Link>

                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-mono text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors inline-flex items-center gap-1"
                      >
                        <span>{language === 'es' ? 'Ver en vivo' : 'Live'}</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && filteredProjects.length === 0 && (
          <div className="text-center py-20 bg-white dark:bg-zinc-900/40 rounded-2xl border border-zinc-200 dark:border-white/[0.08] max-w-xl mx-auto">
            <Code2 size={40} className="mx-auto text-zinc-400 mb-3 opacity-40" />
            <h3 className="font-heading text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1">
              {language === 'es' ? 'No se encontraron proyectos' : 'No projects found'}
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">
              {language === 'es' ? 'Prueba seleccionando otra categoría.' : 'Try selecting another category.'}
            </p>
            <button
              onClick={() => setActiveCategory('all')}
              className="btn-theme-primary px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer shadow-sm"
            >
              {language === 'es' ? 'Ver todos los proyectos' : 'View all projects'}
            </button>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
