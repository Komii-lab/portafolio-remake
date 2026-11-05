'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ExternalLink, Github, Code2, Rocket } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'fullstack' | 'saas' | 'company' | 'personal'>('all');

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

  const filteredProjects = projects.filter(project => {
    // Filter by category
    if (activeCategory === 'personal' && project.project_type !== 'personal') return false;
    if (activeCategory === 'company' && project.project_type !== 'company') return false;
    if (activeCategory === 'saas') {
      const isSaas = 
        project.title?.toLowerCase().includes('saas') || 
        project.title?.toLowerCase().includes('pos') ||
        project.description?.toLowerCase().includes('saas') ||
        project.description?.toLowerCase().includes('plataforma') ||
        project.description?.toLowerCase().includes('gestión');
      if (!isSaas) return false;
    }
    if (activeCategory === 'fullstack') {
      const isFullStack = Array.isArray(project.technologies) &&
        project.technologies.some(t => ['react', 'next', 'java', 'python', 'node', 'spring', 'fastapi'].includes(t.toLowerCase()));
      if (!isFullStack) return false;
    }

    // Filter by search query
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const titleMatch = project.title?.toLowerCase().includes(q);
    const descMatch = project.description?.toLowerCase().includes(q);
    const techMatch = Array.isArray(project.technologies) &&
      project.technologies.some(t => t.toLowerCase().includes(q));
    const companyMatch = project.company?.toLowerCase().includes(q);

    return titleMatch || descMatch || techMatch || companyMatch;
  });

  const categories = [
    { id: 'all', label: language === 'es' ? 'Todos' : 'All' },
    { id: 'fullstack', label: 'Full Stack' },
    { id: 'saas', label: 'SaaS / Web' },
    { id: 'company', label: language === 'es' ? 'Empresa' : 'Company' },
    { id: 'personal', label: language === 'es' ? 'Personal' : 'Personal' },
  ] as const;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } }
  };

  return (
    <div className="min-h-screen bg-[#0E1015] text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* Mesh glows sutiles en cyan y azul */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-cyan-500/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/10 blur-[140px] rounded-full" />
      </div>

      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="max-w-3xl mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Rocket size={14} />
            <span>{language === 'es' ? 'Portafolio de Ingeniería' : 'Engineering Portfolio'}</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-4">
            {t.projects?.title || 'Proyectos'}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            {t.projects?.subtitle || 'Explora soluciones full-stack, arquitecturas de software y aplicaciones web interactivas desarrolladas con altos estándares de código.'}
          </p>
        </div>

        {/* BARRA DE HERRAMIENTAS UNIFICADA EN UNA SOLA FILA HORIZONTAL LIMPIA */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-2.5 sm:p-2 rounded-2xl bg-neutral-900/40 border border-white/10 backdrop-blur-md shadow-lg mb-10">
          
          {/* Selector de categorías tipo pastilla a la izquierda con scroll táctil suave */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0 -mx-1 px-1">
            {categories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer active:scale-95 ${
                    active
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Campo de búsqueda con icono a la derecha */}
          <div className="relative w-full md:w-80 shrink-0">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'es' ? 'Buscar por tecnología o título...' : 'Search by tech or title...'}
              className="w-full min-h-[42px] pl-10 pr-9 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-base sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.07] transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-cyan-400"
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-3xl bg-neutral-900/40 border border-white/10 animate-pulse" />
            ))}
          </div>
        )}

        {/* Projects Grid: Tarjetas Estandarizadas 16:9 con Estructura Fija y Gradiente Inferior from-black/80 via-black/30 */}
        {!isLoading && filteredProjects.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {filteredProjects.map((project) => (
              <motion.article
                key={project.id}
                variants={itemVariants}
                className="group relative rounded-3xl overflow-hidden bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1 flex flex-col justify-between shadow-xl shadow-black/40 before:absolute before:inset-0 before:rounded-3xl before:bg-gradient-to-b before:from-white/[0.04] before:to-transparent before:pointer-events-none"
              >
                <div>
                  {/* Nivel 1: Portada 16:9 fija con gradiente oscuro from-black/80 via-black/30 to-transparent */}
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
                    
                    {/* Gradiente oscuro inferior: from-black/80 via-black/30 to-transparent para contraste impecable */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                    {/* Botón flotante discreto de enlace externo / GitHub (arriba a la derecha) */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Demo en vivo"
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-400 hover:border-cyan-400/50 transition-colors active:scale-95"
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
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center p-2 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-slate-300 hover:text-cyan-400 hover:border-cyan-400/50 transition-colors active:scale-95"
                        >
                          <Github size={15} />
                        </a>
                      )}
                    </div>

                    {/* Badge de tipo de proyecto (arriba a la izquierda) */}
                    <div className="absolute top-3 left-3 z-10">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-black/70 backdrop-blur-md border border-white/15 text-neutral-200">
                        {project.project_type === 'company' ? (project.company || 'Empresa') : 'Personal'}
                      </span>
                    </div>
                  </div>

                  {/* Nivel 2: Título en tipografía sólida y breve resumen descriptivo (máximo 2 líneas) */}
                  <div className="p-6">
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-400 font-normal leading-relaxed line-clamp-2 mb-4">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Niveles 3 y 4: Pills de tecnologías y Botón de acción secundario sutil */}
                <div className="px-6 pb-6 pt-0">
                  {/* Nivel 3: Fila de etiquetas de tecnologías usadas (pills en gris oscuro translúcido) */}
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {Array.isArray(project.technologies) &&
                      project.technologies.slice(0, 4).map((tech, idx) => (
                        <span
                          key={idx}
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

                  {/* Nivel 4: Botón de acción secundario sutil ("Ver detalles") */}
                  <div className="pt-3 border-t border-white/10">
                    <Link
                      href={`/proyectos/${project.id}`}
                      className="w-full min-h-[44px] flex items-center justify-center text-center py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-cyan-500/30 text-xs sm:text-sm font-semibold text-slate-200 hover:text-cyan-300 transition-all duration-200 active:scale-98"
                    >
                      {language === 'es' ? 'Ver detalles' : 'View case study'}
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

        {/* Empty state */}
        {!isLoading && filteredProjects.length === 0 && (
          <div className="text-center py-20 bg-neutral-900/40 rounded-3xl border border-white/10 max-w-xl mx-auto">
            <Code2 size={48} className="mx-auto text-slate-500 mb-4 opacity-40" />
            <h3 className="font-heading text-lg font-bold text-white mb-1">
              {language === 'es' ? 'No se encontraron proyectos' : 'No projects found'}
            </h3>
            <p className="text-sm text-slate-400 mb-6">
              {language === 'es' ? 'Prueba con otro término de búsqueda o categoría.' : 'Try adjusting your search query or filters.'}
            </p>
            <button
              onClick={() => { setSearchQuery(''); setActiveCategory('all'); }}
              className="px-4 py-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/20 cursor-pointer"
            >
              {language === 'es' ? 'Restablecer filtros' : 'Reset filters'}
            </button>
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
