'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { ExternalLink, Github, Code2, Rocket, Star, Briefcase, User, Search, Layers, CheckCircle2, Clock } from 'lucide-react';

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
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'personal' | 'company'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { t, language } = useLanguage();

  useEffect(() => {
    let ignore = false;
    const fetchProjects = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('portfolio_project')
        .select('*, images:portfolio_projectimage(image)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching projects:', error);
      } else if (data && !ignore) {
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
    // Filter by tab
    if (activeTab === 'personal' && project.project_type !== 'personal') return false;
    if (activeTab === 'company' && project.project_type !== 'company') return false;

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

  const personalCount = projects.filter(p => p.project_type === 'personal').length;
  const companyCount = projects.filter(p => p.project_type === 'company').length;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
            <Rocket size={14} />
            <span>{language === 'es' ? 'Portafolio de Ingeniería' : 'Engineering Portfolio'}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-600 bg-clip-text text-transparent">
              {t.projects?.title || 'Proyectos'}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-text-muted font-light leading-relaxed">
            {t.projects?.subtitle || 'Explora soluciones full-stack, arquitecturas de software y aplicaciones web interactivas desarrolladas con altos estándares de código.'}
          </p>

          {/* Quick counts */}
          <div className="flex flex-wrap items-center gap-4 mt-6 text-xs sm:text-sm font-mono text-text-muted">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>{projects.length} {language === 'es' ? 'proyectos totales' : 'total projects'}</span>
            </div>
            <span className="text-border-color">•</span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{personalCount} {language === 'es' ? 'personales' : 'personal'}</span>
            </div>
            <span className="text-border-color">•</span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span>{companyCount} {language === 'es' ? 'empresariales' : 'company'}</span>
            </div>
          </div>
        </div>

        {/* Filter Controls: Tabs + Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-10 pb-6 border-b border-border-subtle">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-card-bg border border-border-color shadow-sm self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                activeTab === 'all'
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-400/20'
                  : 'text-text-secondary hover:text-cyan-400 hover:bg-hover-bg'
              }`}
            >
              <span>{language === 'es' ? 'Todos' : 'All'}</span>
              <span className="ml-1.5 text-[11px] opacity-80">({projects.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('personal')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                activeTab === 'personal'
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-400/20'
                  : 'text-text-secondary hover:text-cyan-400 hover:bg-hover-bg'
              }`}
            >
              <User size={15} />
              <span>{t.projects?.personal || 'Personal'}</span>
              <span className="ml-0.5 text-[11px] opacity-80">({personalCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('company')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all shrink-0 ${
                activeTab === 'company'
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-400/20'
                  : 'text-text-secondary hover:text-cyan-400 hover:bg-hover-bg'
              }`}
            >
              <Briefcase size={15} />
              <span>{t.projects?.company || 'Empresa'}</span>
              <span className="ml-0.5 text-[11px] opacity-80">({companyCount})</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72 shrink-0">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'es' ? 'Buscar por tecnología o título...' : 'Search by tech or title...'}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-card-bg border border-border-color text-xs sm:text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted hover:text-cyan-400"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-card-bg border border-border-color animate-pulse" />
            ))}
          </div>
        )}

        {/* Projects Grid */}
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
                className="group relative rounded-2xl overflow-hidden bg-card-bg border border-border-color hover:border-cyan-400/40 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Media container */}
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

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase bg-surface/90 backdrop-blur-md border border-border-color text-text-secondary">
                        {project.project_type === 'company' ? (project.company || 'Empresa') : 'Personal'}
                      </span>

                      {project.status === 'COMPLETADO' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                          <CheckCircle2 size={12} />
                          <span>{t.projects?.completed || 'Completado'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 backdrop-blur-md">
                          <Clock size={12} />
                          <span>{t.projects?.inProgress || 'En Progreso'}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-text-primary group-hover:text-cyan-400 transition-colors mb-2.5">
                      {project.title}
                    </h3>
                    <p className="text-sm text-text-muted font-light leading-relaxed line-clamp-3 mb-4">
                      {project.description}
                    </p>
                  </div>
                </div>

                {/* Footer of Card: Tech tags & Actions */}
                <div className="px-6 pb-6 pt-0">
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {Array.isArray(project.technologies) &&
                      project.technologies.slice(0, 4).map((tech, idx) => (
                        <span
                          key={idx}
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

                  <div className="flex items-center gap-2 pt-4 border-t border-border-subtle">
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
                        aria-label="Demo"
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
                        aria-label="GitHub"
                        className="p-2 rounded-lg bg-tag-bg hover:bg-hover-bg border border-border-color text-text-muted hover:text-cyan-400 transition-colors"
                      >
                        <Github size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}

        {/* Empty state */}
        {!isLoading && filteredProjects.length === 0 && (
          <div className="text-center py-20 px-4 rounded-3xl bg-card-bg border border-border-color max-w-md mx-auto">
            <Layers size={48} className="mx-auto text-text-muted mb-4 opacity-40" />
            <h3 className="text-lg font-bold text-text-primary mb-2">
              {language === 'es' ? 'No se encontraron proyectos' : 'No projects found'}
            </h3>
            <p className="text-sm text-text-muted mb-6">
              {language === 'es'
                ? 'Intenta con otro término de búsqueda o cambia la categoría activa.'
                : 'Try searching for another keyword or switch categories.'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setActiveTab('all');
              }}
              className="px-4 py-2 rounded-xl bg-tag-bg border border-border-color text-xs font-semibold text-cyan-400 hover:bg-hover-bg transition-colors"
            >
              {language === 'es' ? 'Limpiar Filtros' : 'Reset Filters'}
            </button>
          </div>
        )}

        {/* GitHub CTA */}
        <div className="mt-20 text-center border-t border-border-subtle pt-16">
          <p className="text-text-muted text-sm mb-4 font-light">
            {t.projects?.viewMore || '¿Buscas ver más código y contribuciones?'}
          </p>
          <a
            href="https://github.com/MP-make"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-tag-bg border border-border-color hover:border-cyan-400/50 hover:bg-hover-bg text-text-secondary hover:text-cyan-400 transition-all active:scale-95 text-sm font-semibold shadow-sm"
          >
            <Github size={18} />
            <span>{t.projects?.visitGithub || 'Visitar perfil en GitHub'}</span>
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
