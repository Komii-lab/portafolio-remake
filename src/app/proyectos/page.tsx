'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ExternalLink, Github, Code2, Rocket } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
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

export default function ProyectosPage() {
  const { t, language } = useLanguage();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'all' | 'saas' | 'custom' | 'corporate'>('all');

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

  const categories = [
    { id: 'all', label: language === 'es' ? 'Todos los Proyectos' : 'All Projects' },
    { id: 'saas', label: language === 'es' ? 'Productos SaaS' : 'SaaS Products' },
    { id: 'custom', label: language === 'es' ? 'Plataformas & E-commerce' : 'Platforms & E-commerce' },
    { id: 'corporate', label: language === 'es' ? 'Sitios Corporativos' : 'Corporate Sites' },
  ] as const;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  };

  const filteredProjects = projects.filter(project => {
    if (activeCategory === 'all') return true;
    return getProjectCategory(project) === activeCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-amber-500/30 overflow-x-hidden">
      
      {/* Halo de luz cálido y difuso */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-amber-500/10 blur-[160px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-600/5 blur-[140px] rounded-full" />
      </div>

      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="max-w-3xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Rocket size={14} />
            <span>{language === 'es' ? 'Soluciones en Producción' : 'Production Solutions'}</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4">
            {t.projects?.title || 'Proyectos'}
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-normal leading-relaxed">
            {language === 'es'
              ? 'Sistemas de software, productos SaaS y plataformas a medida diseñadas para automatizar la operación de pymes y negocios reales.'
              : 'Software systems, SaaS products, and custom platforms engineered to automate real-world SME business operations.'}
          </p>
        </div>

        {/* SELECTOR DE CATEGORÍAS TIPO PASTILLA */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-10 border-b border-zinc-200 dark:border-white/10">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer active:scale-95 ${
                  active
                    ? 'bg-amber-400 text-neutral-950 font-bold shadow-md shadow-amber-500/20'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.05] border border-transparent'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-zinc-200/50 dark:bg-neutral-900/40 border border-zinc-200 dark:border-white/10 animate-pulse" />
            ))}
          </div>
        )}

        {/* Projects Grid: Tarjetas Estandarizadas 16:10 con Contraste y Acabado Técnico */}
        {!isLoading && filteredProjects.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {filteredProjects.map((project) => {
              const category = getProjectCategory(project);
              const categoryLabel = categories.find(c => c.id === category)?.label || 'Solución';

              return (
                <motion.article
                  key={project.id}
                  variants={itemVariants}
                  className="group relative rounded-3xl overflow-hidden bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 hover:border-amber-500/40 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-1 flex flex-col justify-between shadow-lg dark:shadow-xl shadow-zinc-200/50 dark:shadow-black/40"
                >
                  <div>
                    {/* Nivel 1: Portada 16:10 limpia con marco sutil */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                      {project.images?.[0]?.image ? (
                        <img
                          src={project.images[0].image}
                          alt={project.title}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-400 dark:text-zinc-500">
                          <Code2 size={40} className="opacity-30" />
                        </div>
                      )}
                      
                      {/* Gradiente oscuro inferior para contraste impecable */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-zinc-950 via-black/10 dark:via-zinc-950/40 to-transparent pointer-events-none" />

                      {/* Botón flotante discreto de enlace externo / GitHub (arriba a la derecha) */}
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Demo en vivo"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center p-2 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-zinc-300 hover:text-amber-400 hover:border-amber-400/50 transition-colors active:scale-95"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}
                        {project.github_link && (
                          <a
                            href={project.github_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Código GitHub"
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center p-2 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 text-zinc-300 hover:text-amber-400 hover:border-amber-400/50 transition-colors active:scale-95"
                          >
                            <Github size={15} />
                          </a>
                        )}
                      </div>

                      {/* Badge semántico de categoría (arriba a la izquierda) */}
                      <div className="absolute top-3 left-3 z-10">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold tracking-wider uppercase bg-black/80 backdrop-blur-md border border-amber-500/20 text-amber-300">
                          {categoryLabel}
                        </span>
                      </div>
                    </div>

                    {/* Nivel 2: Título en tipografía técnica y resumen descriptivo breve */}
                    <div className="p-6">
                      <h3 className="font-heading text-lg sm:text-xl font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-2">
                        {project.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-normal leading-relaxed line-clamp-2">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  {/* Niveles 3 y 4: Pills de tecnologías (máx 3) y Enlace a caso de estudio */}
                  <div className="px-6 pb-6 pt-0">
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {Array.isArray(project.technologies) &&
                        project.technologies.slice(0, 3).map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      {Array.isArray(project.technologies) && project.technologies.length > 3 && (
                        <span className="px-1.5 py-1 text-[11px] font-mono text-zinc-500">
                          +{project.technologies.length - 3}
                        </span>
                      )}
                    </div>

                    {/* Nivel 4: Enlace limpio a caso de estudio */}
                    <div className="pt-3 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between">
                      <Link
                        href={`/proyectos/${project.id}`}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors py-1 group/btn cursor-pointer"
                      >
                        <span>{language === 'es' ? 'Ver caso de estudio' : 'View case study'}</span>
                        <span className="inline-block transition-transform group-hover/btn:translate-x-1">→</span>
                      </Link>

                      {project.company && (
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                          {project.company}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}

        {/* Empty state */}
        {!isLoading && filteredProjects.length === 0 && (
          <div className="text-center py-20 bg-white/80 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200 dark:border-white/10 max-w-xl mx-auto shadow-sm">
            <Code2 size={48} className="mx-auto text-zinc-400 dark:text-zinc-500 mb-4 opacity-40" />
            <h3 className="font-heading text-lg font-bold text-zinc-900 dark:text-white mb-1">
              {language === 'es' ? 'No se encontraron proyectos' : 'No projects found'}
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
              {language === 'es' ? 'Prueba seleccionando otra categoría de soluciones.' : 'Try selecting another solution category.'}
            </p>
            <button
              onClick={() => setActiveCategory('all')}
              className="px-4 py-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/20 cursor-pointer"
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
