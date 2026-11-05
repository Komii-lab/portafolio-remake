'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import TestimonialsCarousel from '@/components/TestimonialsCarousel';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { 
  Code2, Database, Globe, Zap, Users, Github, ExternalLink, Download,
  Briefcase, GraduationCap, Server, Cloud, Terminal,
  Layers, ShieldCheck, Calendar, MapPin, CheckCircle2
} from 'lucide-react';
import { FaWhatsapp, FaJava } from 'react-icons/fa6';
import { 
  SiReact, SiNextdotjs, SiTypescript, SiTailwindcss, SiFramer, SiHtml5, SiSass,
  SiSpring, SiPython, SiFastapi, SiNodedotjs, SiDjango, SiPostman,
  SiDocker, SiGit, SiGithubactions, SiVercel, SiLinux, SiGnubash, SiJest,
  SiPostgresql, SiSupabase, SiFirebase
} from 'react-icons/si';
import { DiMsqlServer } from 'react-icons/di';

interface TimelineEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  type: 'work' | 'education';
}

export default function SobreMi() {
  const { t, language } = useLanguage();
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [cvUrl, setCvUrl] = useState('/cv-marlon-pecho.pdf');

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

  useEffect(() => {
    const fetchTimeline = async () => {
      const { data, error } = await supabase
        .from('portfolio_timeline')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!error && data) {
        setTimelineEvents(data as TimelineEvent[]);
      }
      setLoading(false);
    };
    fetchTimeline();
  }, []);

  const workEvents = timelineEvents.filter(e => e.type === 'work');
  const educationEvents = timelineEvents.filter(e => e.type === 'education');

  const stats = [
    { icon: Zap, label: t.aboutPage?.yearsExp || 'Años de Experiencia', value: '2+' },
    { icon: Globe, label: t.aboutPage?.projectsCompleted || 'Proyectos Desarrollados', value: '10+' },
    { icon: Users, label: t.aboutPage?.satisfiedClients || 'Clientes Satisfechos', value: '9+' },
  ];

  const skillGroups = [
    {
      category: 'Frontend',
      badge: 'Client & UI Architecture',
      icon: SiReact,
      color: '#61DAFB',
      skills: [
        { name: 'React 19', level: '3 años', badge: 'Avanzado', icon: SiReact, color: '#61DAFB' },
        { name: 'Next.js 16', level: '2+ años', badge: 'Avanzado', icon: SiNextdotjs, color: '#FFFFFF' },
        { name: 'TypeScript', level: '2+ años', badge: 'Avanzado', icon: SiTypescript, color: '#3178C6' },
        { name: 'Tailwind CSS', level: '3 años', badge: 'Experto', icon: SiTailwindcss, color: '#06B6D4' },
        { name: 'Framer Motion', level: '2 años', badge: 'Intermedio', icon: SiFramer, color: '#0055FF' },
        { name: 'HTML5 & SCSS', level: '4 años', badge: 'Experto', icon: SiHtml5, color: '#E34F26' }
      ]
    },
    {
      category: 'Backend',
      badge: 'APIs & Hexagonal Systems',
      icon: FaJava,
      color: '#ED8B00',
      skills: [
        { name: 'Java', level: '2 años', badge: 'Avanzado', icon: FaJava, color: '#ED8B00' },
        { name: 'Spring Boot', level: '2 años', badge: 'Avanzado', icon: SiSpring, color: '#6DB33F' },
        { name: 'Python', level: '2 años', badge: 'Avanzado', icon: SiPython, color: '#3776AB' },
        { name: 'FastAPI', level: '2 años', badge: 'Avanzado', icon: SiFastapi, color: '#009688' },
        { name: 'Node.js', level: '2+ años', badge: 'Avanzado', icon: SiNodedotjs, color: '#5FA04E' },
        { name: 'Django REST', level: '1+ años', badge: 'Intermedio', icon: SiDjango, color: '#092E20' },
        { name: 'APIs RESTful (Postman)', level: '3 años', badge: 'Experto', icon: SiPostman, color: '#FF6C37' }
      ]
    },
    {
      category: 'Cloud',
      badge: 'DevOps & Infrastructure',
      icon: SiDocker,
      color: '#2496ED',
      skills: [
        { name: 'Docker', level: '2 años', badge: 'Intermedio', icon: SiDocker, color: '#2496ED' },
        { name: 'GitHub Actions', level: '3 años', badge: 'Avanzado', icon: SiGithubactions, color: '#2088FF' },
        { name: 'Git', level: '3 años', badge: 'Avanzado', icon: SiGit, color: '#F05032' },
        { name: 'Vercel / Cloud', level: '2 años', badge: 'Avanzado', icon: SiVercel, color: '#FFFFFF' },
        { name: 'Linux / Bash', level: '2 años', badge: 'Intermedio', icon: SiLinux, color: '#FCC624' },
        { name: 'Testing (Jest)', level: '2 años', badge: 'Avanzado', icon: SiJest, color: '#C21325' }
      ]
    },
    {
      category: 'DB',
      badge: 'Databases & Storage',
      icon: SiPostgresql,
      color: '#4169E1',
      skills: [
        { name: 'PostgreSQL', level: '3 años', badge: 'Avanzado', icon: SiPostgresql, color: '#4169E1' },
        { name: 'Supabase', level: '2 años', badge: 'Avanzado', icon: SiSupabase, color: '#3ECF8E' },
        { name: 'Microsoft SQL Server', level: '2 años', badge: 'Intermedio', icon: DiMsqlServer, color: '#CC292B' },
        { name: 'Firebase', level: '2 años', badge: 'Intermedio', icon: SiFirebase, color: '#FFCA28' },
        { name: 'Modelado Relacional', level: '3 años', badge: 'Avanzado', icon: SiPostgresql, color: '#38BDF8' },
        { name: 'Optimización Queries', level: '2 años', badge: 'Avanzado', icon: SiPostgresql, color: '#06B6D4' }
      ]
    }
  ];

  return (
    <div className="min-h-screen relative font-sans text-foreground bg-background selection:bg-cyan-500/30 overflow-x-hidden">
      
      {/* Mallas radiales sutiles de atmósfera */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] radial-mesh-cyan" />
        <div className="absolute bottom-1/3 right-10 w-[550px] h-[550px] radial-mesh-blue" />
      </div>

      <Navbar />

      <main className="pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 relative z-10 max-w-7xl mx-auto">
        
        {/* ================= HERO SECTION ================= */}
        <motion.div 
          className="flex flex-col items-center text-center mb-16 sm:mb-20 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Badge Tech */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-6">
            <Code2 size={14} />
            <span>{language === 'es' ? 'Perfil Profesional' : 'Professional Profile'}</span>
          </div>
          
          {/* Título de Alto Contraste */}
          <h1 className="font-heading text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white mb-6">
            {t.aboutPage?.title || 'Sobre Mí'}
          </h1>
          
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal mb-8">
            {t.aboutPage?.description ||
              'Soy Marlon Pecho, estudiante avanzado de Ingeniería de Sistemas y Desarrollador Full-Stack enfocado en arquitecturas escalables, ingeniería de software limpia y creación de soluciones digitales de alto impacto.'}
          </p>

          {/* Botones de Acción Responsivos */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <a
              href="https://wa.me/51907326121?text=Hola%20Marlon,%20vi%20tu%20perfil%20en%20Sobre%20M%C3%AD%20y%20me%20gustar%C3%ADa%20contactarte."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold rounded-full hover:shadow-lg hover:shadow-cyan-400/25 transition-all duration-300 text-sm sm:text-base active:scale-95 cursor-pointer shadow-md shadow-cyan-500/20"
            >
              <FaWhatsapp size={18} className="text-slate-950" />
              <span>{language === 'es' ? 'Hablemos por WhatsApp' : 'Chat on WhatsApp'}</span>
            </a>

            <a
              href={cvUrl}
              download
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white/[0.04] border border-white/10 rounded-full text-slate-200 hover:text-white hover:border-cyan-400/50 hover:bg-white/[0.08] transition-all duration-300 text-sm sm:text-base font-semibold active:scale-95"
            >
              <Download size={16} />
              <span>{t.aboutPage?.downloadCV || 'Descargar CV'}</span>
            </a>

            <a
              href="https://github.com/MP-make"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white/[0.04] border border-white/10 rounded-full text-slate-200 hover:text-white hover:border-cyan-400/50 hover:bg-white/[0.08] transition-all duration-300 text-sm sm:text-base font-semibold active:scale-95"
            >
              <Github size={16} className="text-cyan-400" />
              <span>GitHub</span>
            </a>
          </div>
        </motion.div>

        {/* ================= STATS SECTION ================= */}
        <motion.section 
          className="mb-16 sm:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div
                  key={index}
                  className="p-6 rounded-2xl bg-neutral-900/40 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 flex flex-col items-center text-center shadow-lg"
                >
                  <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-3">
                    <Icon size={22} />
                  </div>
                  <p className="font-mono text-3xl sm:text-4xl font-extrabold text-white tracking-tight tabular-nums mb-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* ================= LÍNEA DE TIEMPO EN 2 COLUMNAS PARALELAS ================= */}
        <motion.section 
          className="mb-16 sm:mb-24"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              {language === 'es' ? 'Trayectoria & Formación' : 'Experience & Education'}
            </h2>
            <p className="text-sm text-slate-400 font-normal max-w-xl mx-auto">
              {language === 'es'
                ? 'Evolución profesional continua entre desarrollo práctico en empresas y formación académica en ingeniería.'
                : 'Continuous professional growth balancing practical industry engineering and academic rigor.'}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Columna Izquierda: Experiencia Profesional */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/10 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
                    <Briefcase size={16} />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-white">
                    {language === 'es' ? 'Experiencia Profesional' : 'Work Experience'}
                  </h3>
                  <span className="ml-auto text-xs font-mono text-slate-500 font-medium">
                    {workEvents.length} roles
                  </span>
                </div>

                <div className="space-y-4">
                  {workEvents.map((event) => (
                    <article
                      key={event.id}
                      className="p-5 rounded-2xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 relative group shadow-xl shadow-black/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-mono font-semibold text-cyan-300">
                          {event.subtitle}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-white/[0.05] text-neutral-300 border border-white/10">
                            {event.description.toLowerCase().includes('remoto') ? 'Remoto' : 'Híbrido / Presencial'}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-white/[0.04]">
                            {event.date}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-heading text-base sm:text-lg font-bold text-white mb-2">
                        {event.title}
                      </h4>

                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                        {event.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Columna Derecha: Educación & Certificaciones */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-white/10 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center">
                    <GraduationCap size={16} />
                  </div>
                  <h3 className="font-heading text-xl font-bold text-white">
                    {language === 'es' ? 'Educación & Certificaciones' : 'Education & Certifications'}
                  </h3>
                  <span className="ml-auto text-xs font-mono text-slate-500 font-medium">
                    {educationEvents.length} registros
                  </span>
                </div>

                <div className="space-y-4">
                  {educationEvents.map((event) => (
                    <article
                      key={event.id}
                      className="p-5 rounded-2xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 relative group shadow-xl shadow-black/40"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-mono font-semibold text-neutral-300">
                          {event.subtitle}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-white/[0.05] text-neutral-300 border border-white/10">
                            {event.date.includes('Presente') ? 'En curso' : 'Completado'}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono text-slate-400 bg-white/[0.04]">
                            {event.date}
                          </span>
                        </div>
                      </div>

                      <h4 className="font-heading text-base sm:text-lg font-bold text-white mb-2">
                        {event.title}
                      </h4>

                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                        {event.description}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

            </div>
          )}
        </motion.section>

        {/* ================= MATRIZ DE HABILIDADES TÉCNICAS (SIN BARRAS PORCENTUALES) ================= */}
        <motion.section
          className="mb-16 sm:mb-20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              {t.aboutPage?.technologiesSkills || 'Habilidades & Tecnologías'}
            </h2>
            <p className="text-sm text-slate-400 font-normal max-w-xl mx-auto">
              Competencias técnicas demostradas en producción, agrupadas por especialidad y años de experiencia práctica.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skillGroups.map((group, gIdx) => {
              const CategoryIcon = group.icon;
              return (
                <div
                  key={gIdx}
                  className="p-6 rounded-2xl bg-gradient-to-b from-neutral-900/80 via-neutral-900/60 to-neutral-950/90 backdrop-blur-md border border-white/10 hover:border-cyan-500/30 transition-all duration-300 shadow-xl shadow-black/40"
                >
                  <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/10 text-cyan-400 flex items-center justify-center shadow-inner">
                        <CategoryIcon size={18} />
                      </div>
                      <h3 className="font-heading text-lg font-bold text-white">
                        {group.category}
                      </h3>
                    </div>
                    {group.badge && (
                      <span className="text-[11px] font-mono text-neutral-300 px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10">
                        {group.badge}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {group.skills.map((skill, sIdx) => {
                      const SkillIcon = skill.icon;
                      return (
                        <div
                          key={sIdx}
                          className="flex items-center justify-between p-3 rounded-xl bg-neutral-800/40 hover:bg-neutral-800/70 border border-white/5 hover:border-white/15 transition-all duration-200 group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SkillIcon size={18} style={{ color: skill.color }} className="group-hover:scale-110 transition-transform shrink-0" />
                            <span className="text-xs sm:text-sm font-semibold text-neutral-200 group-hover:text-white truncate">
                              {skill.name}
                            </span>
                          </div>

                          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-medium bg-neutral-800/80 text-neutral-300 border border-white/10 shrink-0 ml-2">
                            {skill.badge}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* ================= TESTIMONIOS ================= */}
        <TestimonialsCarousel />

      </main>

      <Footer />
    </div>
  );
}