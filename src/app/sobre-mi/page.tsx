'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Timeline from '@/components/Timeline';
import TestimonialsCarousel from '@/components/TestimonialsCarousel';
import { supabase } from '@/lib/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, Database, Globe, Smartphone, Zap, Users, Github, ExternalLink, Briefcase, GraduationCap } from 'lucide-react';

interface TimelineEvent {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  type: 'work' | 'education';
}

export default function SobreMi() {
  const { t } = useLanguage();
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [activeType, setActiveType] = useState<'work' | 'education'>('work');
  const [loading, setLoading] = useState(true);
  const [cvUrl, setCvUrl] = useState('/cv-marlon-pecho.pdf');

  useEffect(() => {
    const fetchCv = async () => {
      const { data, error } = await supabase
        .from('portfolio_cv')
        .select('url')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      if (!error && data) {
        setCvUrl(data.url);
      }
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

  const filteredEvents = timelineEvents.filter(e => e.type === activeType);

  const stats = [
    { icon: Zap, label: t.aboutPage.yearsExp, value: '2' },
    { icon: Globe, label: t.aboutPage.projectsCompleted, value: '10' },
    { icon: Users, label: t.aboutPage.satisfiedClients, value: '9' },
  ];

  return (
    <div className="min-h-screen relative font-sans text-text-secondary selection:bg-cyan-500/30 bg-surface z-0">
      
      {/* ================= ELEMENTOS DE FONDO TECNOLÓGICOS ================= */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Glow Principal (Cyan) */}
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-cyan-900/10 blur-[150px] rounded-full mix-blend-screen" />
        
        {/* Resplandor inferior (Azul profundo) */}
        <div className="absolute bottom-[-20%] right-[10%] w-[50vw] h-[50vw] bg-blue-900/10 blur-[150px] rounded-full mix-blend-screen" />
        
        {/* Constelación / Nodos de fondo (Simulado con SVG para estética Tech) */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="tech-dots" x="0" y="0" width="50" height="50" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="#22d3ee" opacity="0.5"/>
                <path d="M 2 2 L 50 50" stroke="#22d3ee" strokeWidth="0.5" opacity="0.1" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="100%" height="100%" fill="url(#tech-dots)" />
          </svg>
        </div>
      </div>

      <Navbar />

      <main className="pt-24 sm:pt-32 pb-24 px-4 sm:px-6 relative z-10 max-w-7xl mx-auto">
        
        {/* ================= HERO SECTION ================= */}
        <motion.div 
          className="flex flex-col items-center text-center mb-20 sm:mb-28"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Icono Principal Tech */}
          <motion.div
            className="relative w-20 h-20 sm:w-28 sm:h-28 mx-auto mb-6 sm:mb-10 flex items-center justify-center group"
            whileHover={{ scale: 1.05 }}
          >
            <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full group-hover:bg-cyan-400/30 transition-all duration-500"></div>
            <div className="absolute inset-0 border border-cyan-500/30 rounded-full animate-[spin_10s_linear_infinite]"></div>
            <div className="absolute inset-2 border border-blue-500/30 rounded-full animate-[spin_7s_linear_infinite_reverse]"></div>
            <div className="relative w-12 h-12 sm:w-16 sm:h-16 bg-card-bg border border-cyan-500/50 rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.2)] flex items-center justify-center rotate-45 group-hover:shadow-[0_0_30px_rgba(34,211,238,0.4)] transition-shadow duration-500">
              <Code size={24} className="text-cyan-400 -rotate-45 sm:size-32" />
            </div>
          </motion.div>
          
          {/* Título Colosal - Blanco Sólido */}
          <motion.h1 
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black tracking-tighter mb-6 sm:mb-8 leading-tight gradient-title"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {t.aboutPage.title}
          </motion.h1>
          
          <motion.p 
            className="text-base sm:text-xl md:text-2xl text-text-secondary leading-relaxed font-light max-w-3xl mx-auto text-center px-2 sm:px-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            {t.aboutPage.description}
          </motion.p>

          {/* Botones de Acción Glassmorphism */}
          <motion.div 
            className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-5 mt-8 sm:mt-12 w-full sm:w-auto px-4 sm:px-0"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <a
              href="https://github.com/MP-make"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-3.5 bg-card-bg border border-border-color rounded-full text-text-secondary hover:bg-hover-bg hover:text-text-primary hover:border-cyan-500/50 transition-all duration-300 shadow-[0_0_20px_rgba(0,0,0,0.5)] hover:shadow-[0_0_20px_rgba(34,211,238,0.15)] group text-sm sm:text-base"
            >
              <Github size={18} className="group-hover:text-cyan-400 transition-colors shrink-0" />
              <span className="font-semibold tracking-wide">GitHub</span>
            </a>
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-3.5 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400 hover:text-cyan-100 transition-all duration-300 shadow-[0_0_20px_rgba(34,211,238,0.1)] hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] group text-sm sm:text-base"
            >
              <ExternalLink size={18} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
              <span className="font-semibold tracking-wide">{t.aboutPage.downloadCV}</span>
            </a>
          </motion.div>
        </motion.div>

        {/* ================= STATS SECTION ================= */}
        <motion.section 
          className="mb-20 sm:mb-32 relative"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* Línea conectora de fondo */}
          <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent -z-10 hidden md:block"></div>
          
          {/* Grid ajustado a 3 columnas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto px-2 sm:px-0">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="relative group p-6 sm:p-8 bg-card-bg/80 backdrop-blur-md border border-border-subtle rounded-2xl sm:rounded-3xl hover:border-cyan-500/30 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_15px_30px_rgba(34,211,238,0.05)] overflow-hidden"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                {/* Borde superior luminoso on hover */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="p-3 sm:p-4 bg-primary-dim rounded-xl sm:rounded-2xl mb-4 sm:mb-5 group-hover:scale-110 transition-transform duration-500 border border-cyan-500/10 group-hover:border-cyan-500/30">
                    <stat.icon className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-400" />
                  </div>
                  <div className="text-3xl sm:text-5xl font-black text-text-primary mb-1 sm:mb-2 drop-shadow-md group-hover:text-transparent bg-clip-text bg-gradient-to-r group-hover:from-cyan-300 group-hover:to-cyan-100 transition-colors duration-300">
                    {stat.value}
                  </div>
                  <div className="text-[10px] sm:text-sm font-medium text-text-muted uppercase tracking-widest">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* ================= TIMELINE SECTION ================= */}
        <motion.section 
          className="mb-20 sm:mb-32"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight mb-4 px-4">
              <span className="gradient-title drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">{t.aboutPage.experienceEducation}</span>
            </h2>
            <div className="w-20 sm:w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full"></div>
          </div>

          {/* Tabs */}
          <div className="flex items-center justify-center mb-8">
            <div className="relative flex p-1 rounded-full bg-card-bg/60 border border-border-color shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)] w-full max-w-xs mx-auto">
              <div
                className="absolute top-1 bottom-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_12px_rgba(34,211,238,0.3)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                style={{
                  left: activeType === 'work' ? '4px' : 'calc(50% + 2px)',
                  width: 'calc(50% - 6px)'
                }}
              />
              <button
                onClick={() => setActiveType('work')}
                className="relative z-10 flex-1 flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-colors duration-300"
              >
                <Briefcase size={18} />
                <span className={activeType === 'work' ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary'}>
                  Experiencia
                </span>
              </button>
              <button
                onClick={() => setActiveType('education')}
                className="relative z-10 flex-1 flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold tracking-wide transition-colors duration-300"
              >
                <GraduationCap size={18} />
                <span className={activeType === 'education' ? 'text-text-primary' : 'text-text-muted hover:text-text-secondary'}>
                  Educación
                </span>
              </button>
            </div>
          </div>
          
          <div className="bg-card-bg p-4 sm:p-8 md:p-12 rounded-2xl sm:rounded-[2.5rem] border border-border-color shadow-2xl">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeType}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <Timeline events={filteredEvents} />
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </motion.section>

        {/* ================= SKILLS SECTION ================= */}
        <motion.section
          className="mb-16 sm:mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight mb-4 px-4">
              <span className="gradient-title drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">{t.aboutPage.technologiesSkills}</span>
            </h2>
            <div className="w-20 sm:w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[
              { name: 'React / Next.js', level: 'Avanzado', icon: Code },
              { name: 'Node.js / Python', level: 'Avanzado', icon: Database },
              { name: 'PostgreSQL / Firebase', level: 'Intermedio', icon: Database },
              { name: 'Tailwind CSS', level: 'Avanzado', icon: Globe },
              { name: 'WordPress / Woo', level: 'Experto', icon: Smartphone },
              { name: 'UI/UX Design', level: 'Intermedio', icon: Zap },
            ].map((skill, index) => {
              const getProgressWidth = (level: string) => {
                switch (level) {
                  case 'Avanzado': return '85%';
                  case 'Intermedio': return '65%';
                  case 'Experto': return '98%';
                  default: return '50%';
                }
              };

              return (
                <motion.div
                  key={index}
                  className="bg-card-bg rounded-2xl sm:rounded-3xl border border-border-subtle p-5 sm:p-8 hover:border-cyan-500/40 hover:bg-hover-bg transition-all duration-500 group relative overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  {/* Resplandor de fondo sutil */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full group-hover:bg-cyan-500/10 transition-colors duration-500"></div>

                  <div className="flex items-center gap-5 mb-8 relative z-10">
                    <div className="p-3.5 bg-tag-bg border border-border-subtle rounded-xl group-hover:border-cyan-500/30 group-hover:shadow-[0_0_15px_rgba(34,211,238,0.2)] transition-all duration-300">
                      <skill.icon className="text-cyan-400" size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-text-primary group-hover:text-cyan-100 transition-colors">{skill.name}</h3>
                  </div>

                  <div className="space-y-4 relative z-10">
                    <div className="flex justify-between items-end">
                      <span className="text-xs font-medium text-text-muted uppercase tracking-widest">Nivel</span>
                      <span className="text-sm font-bold text-cyan-400 bg-cyan-950/50 px-3 py-1 rounded-full border border-cyan-500/20">{skill.level}</span>
                    </div>
                    
                    {/* Barra de progreso Tech */}
                    <div className="w-full bg-code-bg rounded-full h-2.5 overflow-hidden border border-border-subtle shadow-inner">
                      <motion.div 
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-cyan-300 relative" 
                        style={{ width: getProgressWidth(skill.level) }}
                        initial={{ width: 0 }}
                        whileInView={{ width: getProgressWidth(skill.level) }}
                        transition={{ duration: 1.5, delay: 0.2 + (index * 0.1), ease: "easeOut" }}
                        viewport={{ once: true }}
                      >
                        {/* Brillo en la punta de la barra */}
                        <div className="absolute top-0 right-0 w-10 h-full bg-white/30 blur-[2px]"></div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        <TestimonialsCarousel />

        {/* ================= CALL TO ACTION ================= */}
        <motion.section 
          className="text-center mt-20 sm:mt-32 py-12 sm:py-16 px-4 sm:px-6 relative rounded-2xl sm:rounded-[3rem] overflow-hidden border border-border-subtle bg-card-bg"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {/* Background Glows for CTA */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl bg-cyan-900/20 blur-[100px] rounded-full pointer-events-none"></div>

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-text-primary mb-4 sm:mb-6 tracking-tight">
              <span className="gradient-title">{t.aboutPage.ctaTitle}</span>
            </h2>
            <p className="text-base sm:text-xl text-text-muted mb-8 sm:mb-10 max-w-2xl mx-auto font-light leading-relaxed px-2 sm:px-0">
              {t.aboutPage.ctaDesc}
            </p>
            
            <Link 
              href="/contacto"
              className="inline-flex items-center gap-3 px-8 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-white font-bold text-base sm:text-lg hover:shadow-[0_0_40px_rgba(34,211,238,0.4)] transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <Zap size={20} className="fill-white shrink-0" />
              {t.aboutPage.contactNow}
            </Link>
          </div>
        </motion.section>

      </main>

      <Footer />
    </div>
  );
}