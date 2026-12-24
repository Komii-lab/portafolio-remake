'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Check,
  Loader2,
  Workflow,
  Globe,
  Rocket,
  Briefcase,
  Mail,
  Linkedin,
  Github,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  type LucideIcon,
} from 'lucide-react';

const MY_WHATSAPP = '51907326121';
const STEP_TRANSITION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Step1Option {
  id: string;
  label: string;
  example: string;
  icon: LucideIcon;
  isJob?: boolean;
}

interface Step2Option {
  id: string;
  label: string;
}

interface PortfolioProject {
  id: number;
  title: string;
  short_description?: string | null;
  description?: string | null;
  technologies?: string[] | null;
  project_type?: string | null;
  featured?: boolean | null;
  images?: { image: string }[] | null;
  content_structure?: {
    official_logo?: string | null;
    sections?: Array<{
      desktopImage?: string;
      mobileImage?: string;
      images?: string[];
    }>;
  } | null;
}

function getProjectThumbnail(project: PortfolioProject): string | null {
  if (project.images && project.images.length > 0 && project.images[0]?.image) {
    return project.images[0].image;
  }
  const logo = project.content_structure?.official_logo;
  if (logo) return logo;
  const firstSection = project.content_structure?.sections?.[0];
  if (firstSection?.desktopImage) return firstSection.desktopImage;
  if (firstSection?.images?.[0]) return firstSection.images[0];
  return null;
}

const RECOMMENDATION_RULES: Record<
  string,
  { heading: string; badge: string; keywords: string[] }
> = {
  saas_mvp: {
    heading: 'Casos SaaS similares',
    badge: 'SaaS / MVP',
    keywords: ['ventify', 'komi', 'saas', 'mvp', 'suscrip', 'multi', 'plataforma', 'pos'],
  },
  automate: {
    heading: 'Sistemas de automatización',
    badge: 'Automatización',
    keywords: [
      'ventify',
      'hilos',
      'entrehilos',
      'automatiz',
      'inventario',
      'factur',
      'report',
      'bot',
      'asistente',
      'vix',
      'gestión',
      'gestion',
      'api',
      'python',
    ],
  },
  web_app: {
    heading: 'Webs y apps desarrolladas',
    badge: 'Web / App',
    keywords: [
      'hilos',
      'entrehilos',
      'bravazo',
      'web',
      'app',
      'tienda',
      'reservas',
      'restobar',
      'café',
      'cafe',
      'inmobiliaria',
      'decoraciones',
      'komi',
      'next',
      'react',
    ],
  },
  job_offer: {
    heading: 'Proyectos principales',
    badge: 'Producción',
    keywords: [
      'ventify',
      'hilos',
      'entrehilos',
      'komi',
      'kotlin',
      'android',
      'saas',
      'arquitectura',
      'fullstack',
      'backend',
    ],
  },
};

function getRecommendedProjects(
  projects: PortfolioProject[],
  step1Id: string
): PortfolioProject[] {
  if (!projects.length) return [];
  const rule = RECOMMENDATION_RULES[step1Id] || RECOMMENDATION_RULES.job_offer;

  const scored = projects.map((project, originalIdx) => {
    const haystack = [
      project.title,
      project.short_description,
      project.description,
      project.project_type,
      ...(project.technologies || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    let score = project.featured ? 2 : 0;
    rule.keywords.forEach((kw, kwIdx) => {
      if (haystack.includes(kw)) {
        // Prioridad mayor a las primeras palabras clave (ej. Ventify, Komi)
        score += Math.max(3, 12 - kwIdx);
      }
    });

    return { project, score, originalIdx };
  });

  scored.sort((a, b) => b.score - a.score || a.originalIdx - b.originalIdx);
  return scored.slice(0, 2).map((item) => item.project);
}

const STEP1_OPTIONS: Step1Option[] = [
  {
    id: 'automate',
    label: 'Automatizar un proceso',
    example: 'Ventas, inventario, reportes',
    icon: Workflow,
  },
  {
    id: 'web_app',
    label: 'Crear una web o app',
    example: 'Tienda, reservas, panel',
    icon: Globe,
  },
  {
    id: 'saas_mvp',
    label: 'Lanzar un SaaS o MVP',
    example: 'De la idea al primer cliente',
    icon: Rocket,
  },
  {
    id: 'job_offer',
    label: 'Oferta laboral',
    example: 'Remoto, híbrido o freelance',
    icon: Briefcase,
    isJob: true,
  },
];

const PROJECT_STEP2_OPTIONS: Step2Option[] = [
  { id: 'idea', label: 'Tengo una idea' },
  { id: 'requirements', label: 'Tengo requisitos o diseño' },
  { id: 'existing', label: 'Ya tengo un sistema' },
];

const JOB_STEP2_OPTIONS: Step2Option[] = [
  { id: 'remote', label: 'Remoto' },
  { id: 'hybrid', label: 'Híbrido o presencial' },
  { id: 'freelance', label: 'Freelance' },
];

function ChatPreview({
  lines,
  hasSelection,
  prefersReducedMotion,
}: {
  lines: string[];
  hasSelection: boolean;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <div className="relative w-full">
      {/* Un solo resplandor tenue y fijo detrás del chat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-3xl bg-emerald-500/[0.07] blur-2xl"
      />

      <div className="relative rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0f1115] overflow-hidden shadow-lg shadow-black/[0.04] dark:shadow-black/30">
        {/* Cabecera de chat con foto real */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-200 dark:border-white/10">
          <img
            src="/principalmarlonpecho.webp"
            alt="Marlon Pecho"
            className="h-10 w-10 rounded-full object-cover border border-zinc-200 dark:border-white/10 shrink-0"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 leading-tight">
              Marlon Pecho
            </p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">
              Responde en menos de 24 h
            </p>
          </div>
        </div>

        {/* Cuerpo del chat */}
        <div className="p-5 min-h-[220px] flex flex-col justify-end bg-zinc-50/70 dark:bg-black/20">
          <div className="ml-auto max-w-[90%] rounded-2xl rounded-br-sm bg-emerald-600 dark:bg-emerald-500/15 border border-emerald-600/20 dark:border-emerald-500/30 px-4 py-3 text-sm text-white dark:text-zinc-100">
            {!hasSelection ? (
              <div className="flex items-center gap-1.5 py-1" aria-label="Escribiendo">
                <span className="h-1.5 w-1.5 rounded-full bg-white/80 dark:bg-emerald-400/80 animate-bounce [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/80 dark:bg-emerald-400/80 animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-white/80 dark:bg-emerald-400/80 animate-bounce [animation-delay:300ms]" />
              </div>
            ) : (
              <div className="space-y-1.5 leading-relaxed">
                {lines.map((line, index) => (
                  <motion.p
                    key={`${index}-${line}`}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.15 }
                        : { type: 'spring', stiffness: 320, damping: 26, duration: 0.3 }
                    }
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectShowcasePanel({
  projects,
  step,
  selectedStep1Id,
  prefersReducedMotion,
}: {
  projects: PortfolioProject[];
  step: 1 | 2 | 3;
  selectedStep1Id: string | null;
  prefersReducedMotion: boolean | null;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const carouselProjects = projects.slice(0, 6);
  const recommended = selectedStep1Id
    ? getRecommendedProjects(projects, selectedStep1Id)
    : [];
  const rule = selectedStep1Id
    ? RECOMMENDATION_RULES[selectedStep1Id] || RECOMMENDATION_RULES.job_offer
    : null;

  useEffect(() => {
    if (step !== 1 || carouselProjects.length <= 1 || isPaused || prefersReducedMotion) {
      return;
    }
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % carouselProjects.length);
    }, 4200);
    return () => clearInterval(interval);
  }, [step, carouselProjects.length, isPaused, prefersReducedMotion]);

  if (!projects.length) return null;

  const currentProject = carouselProjects[activeIndex % carouselProjects.length];
  const currentThumb = currentProject ? getProjectThumbnail(currentProject) : null;

  return (
    <div className="mt-4">
      <AnimatePresence mode="wait">
        {step === 1 && currentProject ? (
          <motion.div
            key="project-carousel"
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
            transition={{ duration: 0.22 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0f1115] p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Proyectos recientes
              </span>
              {carouselProjects.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Proyecto anterior"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev - 1 + carouselProjects.length) % carouselProjects.length
                      )
                    }
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Siguiente proyecto"
                    onClick={() =>
                      setActiveIndex((prev) => (prev + 1) % carouselProjects.length)
                    }
                    className="h-7 w-7 rounded-lg border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentProject.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Link
                  href={`/proyectos/${currentProject.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3.5 rounded-xl p-2 -m-2 hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors"
                >
                  {currentThumb ? (
                    <img
                      src={currentThumb}
                      alt={currentProject.title}
                      className="h-16 w-24 sm:h-20 sm:w-28 rounded-lg object-cover border border-zinc-200 dark:border-white/10 shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-24 sm:h-20 sm:w-28 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-white/[0.04] shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-50 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {currentProject.title}
                      </p>
                      <ExternalLink
                        size={14}
                        className="shrink-0 text-zinc-400 group-hover:text-emerald-500 transition-colors"
                      />
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1">
                      {currentProject.short_description || currentProject.description}
                    </p>
                    {currentProject.technologies && currentProject.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {currentProject.technologies.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-zinc-100 dark:bg-white/[0.05] px-2 py-0.5 text-[11px] text-zinc-600 dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            </AnimatePresence>

            {carouselProjects.length > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-3">
                {carouselProjects.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    aria-label={`Ver ${proj.title}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === activeIndex % carouselProjects.length
                        ? 'w-4 bg-emerald-500'
                        : 'w-1.5 bg-zinc-300 dark:bg-white/20'
                    }`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        ) : step >= 2 && recommended.length > 0 ? (
          <motion.div
            key={`recommended-${selectedStep1Id}`}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
            transition={{ duration: 0.24 }}
            className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0f1115] p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {rule?.heading || 'Proyectos relacionados'}
              </span>
              {rule && (
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  {rule.badge}
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {recommended.map((proj) => {
                const thumb = getProjectThumbnail(proj);
                return (
                  <Link
                    key={proj.id}
                    href={`/proyectos/${proj.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.02] p-2.5 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-colors"
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={proj.title}
                        className="h-14 w-20 rounded-lg object-cover border border-zinc-200 dark:border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="h-14 w-20 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-white/[0.04] shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {proj.title}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-0.5">
                        {proj.short_description || proj.description}
                      </p>
                      {proj.technologies && proj.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {proj.technologies.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded bg-zinc-100 dark:bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-zinc-600 dark:text-zinc-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <ExternalLink
                      size={13}
                      className="shrink-0 text-zinc-400 group-hover:text-emerald-500 transition-colors"
                    />
                  </Link>
                );
              })}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function ContactForm() {
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [selectedStep1, setSelectedStep1] = useState<Step1Option | null>(null);
  const [selectedStep2, setSelectedStep2] = useState<Step2Option | null>(null);
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);

  const [phone, setPhone] = useState('+51 ');
  const [isOpeningWhatsApp, setIsOpeningWhatsApp] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);

  const cardRef = useRef<HTMLDivElement>(null);
  const [borderLight, setBorderLight] = useState({ x: 0, y: 0, active: false });

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let ignore = false;
    supabase
      .from('portfolio_project')
      .select(
        'id, title, short_description, description, technologies, project_type, featured, images:portfolio_projectimage(image), content_structure'
      )
      .order('featured', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && !ignore) {
          setProjects(data as PortfolioProject[]);
        }
      });

    return () => {
      ignore = true;
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (step === 3 && !isConfirmed) {
      const timer = setTimeout(() => {
        phoneInputRef.current?.focus();
      }, 260);
      return () => clearTimeout(timer);
    }
  }, [step, isConfirmed]);

  const step2Options = selectedStep1?.isJob ? JOB_STEP2_OPTIONS : PROJECT_STEP2_OPTIONS;

  const phoneDigits = phone.replace(/\D/g, '');
  const isPhoneValid = phoneDigits.length >= 8 && phoneDigits.length <= 15;

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setBorderLight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleSelectStep1 = (option: Step1Option) => {
    if (pendingOptionId) return;
    setSelectedStep1(option);
    setSelectedStep2(null);
    setPendingOptionId(option.id);

    advanceTimerRef.current = setTimeout(() => {
      setPendingOptionId(null);
      setDirection(1);
      setStep(2);
    }, 220);
  };

  const handleSelectStep2 = (option: Step2Option) => {
    if (pendingOptionId) return;
    setSelectedStep2(option);
    setPendingOptionId(option.id);

    advanceTimerRef.current = setTimeout(() => {
      setPendingOptionId(null);
      setDirection(1);
      setStep(3);
    }, 220);
  };

  const goBackToStep = (targetStep: 1 | 2) => {
    if (pendingOptionId) return;
    setDirection(-1);
    setIsConfirmed(false);
    setIsOpeningWhatsApp(false);
    setStep(targetStep);
  };

  // Mismo texto para la burbuja del chat y para wa.me
  const chatLines: string[] = [];
  if (selectedStep1) {
    chatLines.push('Hola Marlon, vi tu portafolio.');
    chatLines.push(`Necesito: ${selectedStep1.label}`);
  }
  if (selectedStep2) {
    chatLines.push(
      selectedStep1?.isJob
        ? `Modalidad: ${selectedStep2.label}`
        : `Punto actual: ${selectedStep2.label}`
    );
  }
  if (phoneDigits.length > 2) {
    chatLines.push(`Mi WhatsApp: ${phone.trim()}`);
  }

  const buildWhatsAppUrl = () => {
    return `https://wa.me/${MY_WHATSAPP}?text=${encodeURIComponent(chatLines.join('\n'))}`;
  };

  const handleContinueWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid || isOpeningWhatsApp) return;

    setIsOpeningWhatsApp(true);

    const whatsappUrl = buildWhatsAppUrl();
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    trackEvent('whatsapp_click');
    trackEvent('contact_submit');

    const step1Text = selectedStep1?.label || '';
    const step2Text = selectedStep2?.label || '';

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        name: `WhatsApp ${phone.trim()}`,
        phone: phone.trim(),
        subject: `${step1Text} · ${step2Text}`,
        message: chatLines.join(' | '),
      }),
    }).catch(() => {});

    setTimeout(() => {
      setIsOpeningWhatsApp(false);
      setIsConfirmed(true);
    }, 320);
  };

  const stepVariants = {
    enter: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0 }
        : { opacity: 0, x: dir > 0 ? 24 : -24 },
    center: {
      opacity: 1,
      x: 0,
      transition: prefersReducedMotion
        ? { duration: 0.18 }
        : { duration: 0.24, ease: STEP_TRANSITION_EASE },
    },
    exit: (dir: number) =>
      prefersReducedMotion
        ? { opacity: 0, transition: { duration: 0.14 } }
        : { opacity: 0, x: dir > 0 ? -24 : 24, transition: { duration: 0.16 } },
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Columna izquierda: Título + Embudo + Enlaces */}
        <div className="lg:col-span-6 w-full max-w-[560px] mx-auto lg:mx-0">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-5">
            Cuéntame qué necesitas
          </h1>

          {/* Tarjeta del embudo (alto mínimo fijo 500 px) */}
          <motion.div
            ref={cardRef}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={() => setBorderLight((prev) => ({ ...prev, active: false }))}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative w-full min-h-[500px] p-5 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.02] flex flex-col"
          >
            {/* Luz suave esmeralda que sigue al cursor en el borde de la tarjeta */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
                style={{
                  opacity: borderLight.active ? 1 : 0,
                  padding: '1px',
                  background: `radial-gradient(280px circle at ${borderLight.x}px ${borderLight.y}px, rgba(16, 185, 129, 0.5), transparent 70%)`,
                  WebkitMask:
                    'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />
            )}

            {/* Barra de progreso de 3 segmentos (4 px) */}
            <div className="grid grid-cols-3 gap-2 mb-5" aria-label={`Paso ${step} de 3`}>
              {[1, 2, 3].map((segment) => {
                const filled = isConfirmed ? true : step >= segment;
                return (
                  <div
                    key={segment}
                    className="h-1 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-emerald-500 rounded-full origin-left"
                      initial={false}
                      animate={{ scaleX: filled ? 1 : 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeOut' }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Fila de Volver + etiquetas (solo visible en pasos 2 y 3 para evitar hueco en paso 1) */}
            {step > 1 && !isConfirmed && (
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => goBackToStep(step === 3 ? 2 : 1)}
                  className="inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-0.5 transition-colors"
                >
                  <ArrowLeft size={15} />
                  <span>Volver</span>
                </button>

                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {selectedStep1 && (
                    <motion.button
                      type="button"
                      layoutId={prefersReducedMotion ? undefined : 'summary-pill-1'}
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      onClick={() => goBackToStep(1)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
                    >
                      <span>{selectedStep1.label}</span>
                    </motion.button>
                  )}

                  {step === 3 && selectedStep2 && (
                    <motion.button
                      type="button"
                      layoutId={prefersReducedMotion ? undefined : 'summary-pill-2'}
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      onClick={() => goBackToStep(2)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
                    >
                      <span>{selectedStep2.label}</span>
                    </motion.button>
                  )}
                </div>
              </div>
            )}

            {/* Contenido del paso */}
            <div className="flex-1 flex flex-col justify-start">
              {isConfirmed ? (
                <motion.div
                  key="confirmed"
                  role="status"
                  aria-live="polite"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="my-auto py-8 text-center flex flex-col items-center"
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-7 w-7 text-emerald-500"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: prefersReducedMotion ? 1 : 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: 'easeOut' }}
                      />
                    </svg>
                  </div>

                  <p className="text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4 max-w-xs">
                    Listo. Envía el mensaje en WhatsApp para terminar.
                  </p>

                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded px-2 py-1"
                  >
                    Abrir WhatsApp otra vez
                  </a>
                </motion.div>
              ) : (
                <AnimatePresence mode="wait" custom={direction}>
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      custom={direction}
                      variants={stepVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                    >
                      <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-5">
                        ¿Qué necesitas resolver?
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {STEP1_OPTIONS.map((option, idx) => {
                          const Icon = option.icon;
                          const isPicked = pendingOptionId === option.id;
                          return (
                            <motion.button
                              key={option.id}
                              type="button"
                              layoutId={
                                !prefersReducedMotion && isPicked ? 'summary-pill-1' : undefined
                              }
                              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.2,
                                delay: prefersReducedMotion ? 0 : idx * 0.04,
                              }}
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                              onClick={() => handleSelectStep1(option)}
                              className={`group h-[120px] w-full p-4 rounded-xl border text-left flex flex-col justify-between transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                isPicked
                                  ? 'border-emerald-500 bg-emerald-500/10 text-zinc-900 dark:text-white'
                                  : 'border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] text-zinc-800 dark:text-zinc-100 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                              }`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <Icon
                                  size={20}
                                  className={`transition-all duration-150 ${
                                    isPicked
                                      ? 'text-emerald-500'
                                      : 'text-zinc-500 dark:text-zinc-400 group-hover:-translate-y-0.5 group-hover:text-emerald-500'
                                  }`}
                                />
                                {isPicked && (
                                  <motion.span
                                    initial={
                                      prefersReducedMotion
                                        ? { opacity: 0 }
                                        : { scale: 0.6, opacity: 0 }
                                    }
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.15 }}
                                    className="text-emerald-500"
                                  >
                                    <Check size={17} strokeWidth={2.5} />
                                  </motion.span>
                                )}
                              </div>

                              <div>
                                <div className="text-sm sm:text-base font-medium text-zinc-900 dark:text-zinc-50 leading-snug">
                                  {option.label}
                                </div>
                                <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                                  {option.example}
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      custom={direction}
                      variants={stepVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                    >
                      <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-5">
                        {selectedStep1?.isJob ? '¿Qué modalidad?' : '¿En qué punto estás?'}
                      </h2>

                      <div className="flex flex-col gap-3">
                        {step2Options.map((option, idx) => {
                          const isPicked = pendingOptionId === option.id;
                          return (
                            <motion.button
                              key={option.id}
                              type="button"
                              layoutId={
                                !prefersReducedMotion && isPicked ? 'summary-pill-2' : undefined
                              }
                              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.2,
                                delay: prefersReducedMotion ? 0 : idx * 0.04,
                              }}
                              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                              onClick={() => handleSelectStep2(option)}
                              className={`h-16 w-full px-5 rounded-xl border text-left text-base font-medium flex items-center justify-between transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                                isPicked
                                  ? 'border-emerald-500 bg-emerald-500/10 text-zinc-900 dark:text-white'
                                  : 'border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] text-zinc-800 dark:text-zinc-100 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                              }`}
                            >
                              <span>{option.label}</span>
                              {isPicked && (
                                <motion.span
                                  initial={
                                    prefersReducedMotion
                                      ? { opacity: 0 }
                                      : { scale: 0.6, opacity: 0 }
                                  }
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ duration: 0.15 }}
                                  className="text-emerald-500"
                                >
                                  <Check size={18} strokeWidth={2.5} />
                                </motion.span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.form
                      key="step-3"
                      custom={direction}
                      variants={stepVariants}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      onSubmit={handleContinueWhatsApp}
                      className="flex flex-col gap-5"
                    >
                      <h2 className="text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                        ¿A qué número te escribo?
                      </h2>

                      <div>
                        <label
                          htmlFor="whatsapp-number"
                          className="block text-sm text-zinc-600 dark:text-zinc-400 mb-2"
                        >
                          WhatsApp
                        </label>
                        <input
                          ref={phoneInputRef}
                          id="whatsapp-number"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+51 900 000 000"
                          className="h-14 w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] px-4 text-lg text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-colors"
                        />
                      </div>

                      <motion.button
                        type="submit"
                        disabled={!isPhoneValid || isOpeningWhatsApp}
                        whileTap={
                          prefersReducedMotion || !isPhoneValid ? undefined : { scale: 0.98 }
                        }
                        className={`h-14 w-full rounded-xl font-semibold text-base flex items-center justify-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                          isPhoneValid
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer'
                            : 'bg-zinc-200 dark:bg-white/10 text-zinc-400 dark:text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        {isOpeningWhatsApp ? (
                          <>
                            <Loader2 size={18} className="animate-spin" />
                            <span>Abriendo WhatsApp…</span>
                          </>
                        ) : (
                          <span>Continuar por WhatsApp</span>
                        )}
                      </motion.button>
                    </motion.form>
                  )}
                </AnimatePresence>
              )}
            </div>
          </motion.div>

          {/* Vista previa en celular: aparece solo en el paso 3 */}
          {step === 3 && (
            <div className="mt-6 lg:hidden">
              <ChatPreview
                lines={chatLines}
                hasSelection={Boolean(selectedStep1)}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          )}

          {/* Fila pequeña de enlaces directos debajo */}
          <nav
            aria-label="Canales directos"
            className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="mailto:marlonpecho264@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Mail size={15} />
              <span>Correo</span>
            </a>

            <a
              href="https://www.linkedin.com/in/marlon-pecho"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Linkedin size={15} />
              <span>LinkedIn</span>
            </a>

            <a
              href="https://github.com/MP-make"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Github size={15} />
              <span>GitHub</span>
            </a>
          </nav>
        </div>

        {/* Columna derecha en escritorio: Vista previa en vivo del chat + Proyectos */}
        <div className="hidden lg:block lg:col-span-6 lg:pt-14">
          <ChatPreview
            lines={chatLines}
            hasSelection={Boolean(selectedStep1)}
            prefersReducedMotion={prefersReducedMotion}
          />
          <ProjectShowcasePanel
            projects={projects}
            step={step}
            selectedStep1Id={selectedStep1?.id || null}
            prefersReducedMotion={prefersReducedMotion}
          />
        </div>
      </div>
    </div>
  );
}
