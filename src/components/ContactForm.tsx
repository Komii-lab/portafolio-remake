'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackEvent } from '@/lib/analytics';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  Globe,
  Rocket,
  Workflow,
  Briefcase,
  Lightbulb,
  Layers,
  Wrench,
  Laptop,
  Building2,
  Clock,
  Terminal,
  User,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';

const WHATSAPP_NUMBER = '51907326121';

interface OptionItem {
  id: string;
  icon: LucideIcon;
  labelEs: string;
  labelEn: string;
  descEs: string;
  descEn: string;
  isJob?: boolean;
}

const INTENT_OPTIONS: OptionItem[] = [
  {
    id: 'web_app',
    icon: Globe,
    labelEs: 'Desarrollo Web / App',
    labelEn: 'Web / App Development',
    descEs: 'Sitios de alto impacto, web apps y plataformas.',
    descEn: 'High-impact sites, web apps and platforms.',
  },
  {
    id: 'saas_mvp',
    icon: Rocket,
    labelEs: 'Sistema SaaS / MVP',
    labelEn: 'SaaS System / MVP',
    descEs: 'Arquitectura escalable lista para producción.',
    descEn: 'Scalable architecture ready for production.',
  },
  {
    id: 'automation',
    icon: Workflow,
    labelEs: 'Automatización / APIs',
    labelEn: 'Automation / APIs',
    descEs: 'Integraciones, flujos y optimización operativa.',
    descEn: 'Integrations, workflows and operational speed.',
  },
  {
    id: 'job_other',
    icon: Briefcase,
    labelEs: 'Propuesta Laboral / Otro',
    labelEn: 'Job Offer / Other',
    descEs: 'Incorporación a equipo técnico o consultoría.',
    descEn: 'Joining a tech team or advisory.',
    isJob: true,
  },
];

const PROJECT_CONTEXT_OPTIONS: OptionItem[] = [
  {
    id: 'idea',
    icon: Lightbulb,
    labelEs: 'Solo tengo una idea',
    labelEn: 'I just have an idea',
    descEs: 'Definimos alcance y ruta técnica.',
    descEn: 'We define scope and technical roadmap.',
  },
  {
    id: 'design_ready',
    icon: Layers,
    labelEs: 'Ya tengo diseño / requisitos',
    labelEn: 'I have design / requirements',
    descEs: 'Listo para pasar a construcción.',
    descEn: 'Ready to move into engineering.',
  },
  {
    id: 'improve_existing',
    icon: Wrench,
    labelEs: 'Mejorar un sistema existente',
    labelEn: 'Improve an existing system',
    descEs: 'Refactor, rendimiento o nuevas funciones.',
    descEn: 'Refactor, performance or new features.',
  },
];

const JOB_CONTEXT_OPTIONS: OptionItem[] = [
  {
    id: 'remote',
    icon: Laptop,
    labelEs: '100% Remoto',
    labelEn: '100% Remote',
    descEs: 'Trabajo distribuido y asíncrono.',
    descEn: 'Distributed and async collaboration.',
  },
  {
    id: 'hybrid',
    icon: Building2,
    labelEs: 'Híbrido / Presencial',
    labelEn: 'Hybrid / On-site',
    descEs: 'Esquema mixto o presencial.',
    descEn: 'Mixed or on-site arrangement.',
  },
  {
    id: 'freelance',
    icon: Clock,
    labelEs: 'Freelance / Por horas',
    labelEn: 'Freelance / Hourly',
    descEs: 'Sprints dedicados o bolsa de horas.',
    descEn: 'Dedicated sprints or hourly retainer.',
  },
];

const ContactForm = () => {
  const { language } = useLanguage();
  const isEs = language === 'es';

  const containerRef = useRef<HTMLDivElement>(null);
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0, active: false });

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [selectedIntent, setSelectedIntent] = useState<OptionItem | null>(null);
  const [selectedContext, setSelectedContext] = useState<OptionItem | null>(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const contextOptions = selectedIntent?.isJob ? JOB_CONTEXT_OPTIONS : PROJECT_CONTEXT_OPTIONS;

  const getLabel = (item: OptionItem | null) => {
    if (!item) return '';
    return isEs ? item.labelEs : item.labelEn;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleSelectIntent = (option: OptionItem) => {
    setSelectedIntent(option);
    setSelectedContext(null);
    setDirection(1);
    setStep(2);
  };

  const handleSelectContext = (option: OptionItem) => {
    setSelectedContext(option);
    setDirection(1);
    setStep(3);
  };

  const handleBack = () => {
    setDirection(-1);
    setStatus(null);
    setStep((prev) => (prev === 3 ? 2 : 1));
  };

  const handleReset = () => {
    setDirection(-1);
    setStep(1);
    setSelectedIntent(null);
    setSelectedContext(null);
    setName('');
    setMessage('');
    setStatus(null);
  };

  const buildWhatsAppMessage = () => {
    const cleanName = name.trim();
    const cleanMsg = message.trim();
    const intentLabel = getLabel(selectedIntent);
    const contextLabel = getLabel(selectedContext);

    const lines = [
      cleanName ? `Hola Marlon, soy ${cleanName}. Vi tu portafolio.` : 'Hola Marlon, vi tu portafolio.',
      `• Servicio: ${intentLabel}`,
      selectedIntent?.isJob ? `• Modalidad: ${contextLabel}` : `• Estado actual: ${contextLabel}`,
    ];

    if (cleanMsg) {
      lines.push(`• Detalle: ${cleanMsg}`);
    }

    return lines.join('\n');
  };

  const buildWhatsAppUrl = () => {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`;
  };

  const handleSaveToSupabase = async () => {
    setIsSubmitting(true);
    setStatus(null);

    const intentLabel = getLabel(selectedIntent);
    const contextLabel = getLabel(selectedContext);
    const cleanName = name.trim() || (isEs ? 'Visitante' : 'Visitor');
    const cleanMsg = message.trim() || `${intentLabel} — ${contextLabel}`;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          subject: `${intentLabel} · ${contextLabel}`,
          message: cleanMsg,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al guardar el mensaje');
      }

      setStatus({
        type: 'success',
        message: isEs
          ? '¡Recibido! Te responderé en menos de 24 horas.'
          : 'Received! I will get back to you within 24 hours.',
      });
      trackEvent('contact_submit');
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      setStatus({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : isEs
              ? 'No se pudo guardar el mensaje. Intenta de nuevo o usa WhatsApp.'
              : 'Could not save your message. Please try again or use WhatsApp.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? 28 : -28,
      filter: 'blur(4px)',
    }),
    center: {
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -28 : 28,
      filter: 'blur(4px)',
    }),
  };

  const stepsMeta = [
    { num: 1, code: '01', label: isEs ? 'Objetivo' : 'Goal' },
    { num: 2, code: '02', label: isEs ? 'Contexto' : 'Context' },
    { num: 3, code: '03', label: isEs ? 'Envío' : 'Send' },
  ];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((prev) => ({ ...prev, active: false }))}
      className="group/panel relative w-full h-full flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-white dark:bg-white/[0.02] border border-zinc-200 dark:border-white/10 overflow-hidden shadow-xl shadow-black/[0.03] dark:shadow-black/30"
    >
      {/* Spotlight interactivo que sigue el cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-3xl transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(560px circle at ${spotlight.x}px ${spotlight.y}px, rgba(16, 185, 129, 0.10), rgba(6, 182, 212, 0.04) 40%, transparent 72%)`,
        }}
      />

      {/* Orbe ambiental animado sutil */}
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 blur-3xl"
      />

      <div className="relative z-10 flex-1 flex flex-col justify-between">
        {status?.type === 'success' ? (
          <motion.div
            key="contact-success"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative overflow-hidden py-12 text-center"
          >
            <div className="relative">
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.06, type: 'spring', stiffness: 180, damping: 14 }}
                className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_55px_-10px_rgba(16,185,129,0.6)]"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-emerald-400/40"
                  initial={{ scale: 0.85, opacity: 0.8 }}
                  animate={{ scale: 1.75, opacity: 0 }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                />
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-cyan-400/30"
                  initial={{ scale: 0.85, opacity: 0.6 }}
                  animate={{ scale: 2.0, opacity: 0 }}
                  transition={{ duration: 1.8, delay: 0.15, ease: 'easeOut' }}
                />
                <CheckCircle2 size={42} className="text-emerald-500 dark:text-emerald-400" />
              </motion.div>

              <h4 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                {status.message}
              </h4>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-md mx-auto mb-7">
                {isEs
                  ? 'Tu consulta quedó registrada con todo el contexto seleccionado.'
                  : 'Your inquiry has been saved with all selected context.'}
              </p>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100/80 dark:bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] transition-colors"
              >
                {isEs ? 'Enviar otra consulta' : 'Send another inquiry'}
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stepper profesional con indicador animado layoutId */}
            <div className="mb-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  {step > 1 ? (
                    <motion.button
                      type="button"
                      whileHover={{ x: -2 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleBack}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-white/[0.04] px-3 py-1.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] transition-colors"
                    >
                      <ArrowLeft size={15} />
                      <span>{isEs ? 'Volver' : 'Back'}</span>
                    </motion.button>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                      </span>
                      <span>{isEs ? 'Asistente de contacto' : 'Contact wizard'}</span>
                    </span>
                  )}
                </div>

                {/* Pills de pasos */}
                <div className="flex items-center gap-1.5 rounded-xl bg-zinc-100/80 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/[0.08] p-1">
                  {stepsMeta.map((item) => {
                    const isActive = step === item.num;
                    const isCompleted = step > item.num;
                    return (
                      <div
                        key={item.num}
                        className={`relative px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                          isActive
                            ? 'text-zinc-900 dark:text-white font-semibold'
                            : isCompleted
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="contact-step-pill"
                            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                            className="absolute inset-0 rounded-lg bg-white dark:bg-white/10 shadow-sm border border-zinc-200/60 dark:border-white/10"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          <span>{item.code}</span>
                          <span className="hidden sm:inline">{item.label}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Barra de progreso con brillo */}
              <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                  initial={false}
                  animate={{ width: `${(step / 3) * 100}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                />
              </div>
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              {step === 1 && (
                <motion.div
                  key="step-1"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                >
                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-1.5">
                    {isEs ? '¿En qué te puedo ayudar hoy?' : 'How can I help you today?'}
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-5">
                    {isEs
                      ? 'Selecciona una categoría para comenzar en un clic.'
                      : 'Select a category to start in one click.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {INTENT_OPTIONS.map((option, idx) => {
                      const Icon = option.icon;
                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05, duration: 0.28 }}
                          whileHover={{ y: -3, scale: 1.012 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => handleSelectIntent(option)}
                          className="group relative flex items-center justify-between gap-4 text-left p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.025] hover:border-emerald-500/50 hover:bg-emerald-500/[0.05] dark:hover:bg-emerald-500/[0.07] hover:shadow-lg hover:shadow-emerald-500/[0.06] transition-colors duration-200"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 group-hover:bg-emerald-500/20 transition-transform duration-200">
                              <Icon size={21} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-base font-semibold text-zinc-900 dark:text-zinc-50 mb-0.5">
                                {isEs ? option.labelEs : option.labelEn}
                              </div>
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                                {isEs ? option.descEs : option.descEn}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            size={17}
                            className="shrink-0 text-zinc-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all duration-200"
                          />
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
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                >
                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                    {selectedIntent?.isJob
                      ? isEs
                        ? '¿Qué modalidad de trabajo es?'
                        : 'What work modality is it?'
                      : isEs
                        ? '¿Cuál es el estado actual del proyecto?'
                        : 'What is the current project stage?'}
                  </h3>

                  {selectedIntent && (
                    <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-mono text-emerald-700 dark:text-emerald-300 mb-7">
                      <selectedIntent.icon size={14} />
                      <span>{getLabel(selectedIntent)}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {contextOptions.map((option, idx) => {
                      const Icon = option.icon;
                      return (
                        <motion.button
                          key={option.id}
                          type="button"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.06, duration: 0.28 }}
                          whileHover={{ y: -3, scale: 1.015 }}
                          whileTap={{ scale: 0.985 }}
                          onClick={() => handleSelectContext(option)}
                          className="group relative flex flex-col justify-between text-left p-5 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.025] hover:border-cyan-500/50 hover:bg-cyan-500/[0.05] dark:hover:bg-cyan-500/[0.07] hover:shadow-lg hover:shadow-cyan-500/[0.06] transition-colors duration-200"
                        >
                          <div className="flex items-start justify-between gap-2 mb-4">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 group-hover:scale-110 group-hover:bg-cyan-500/20 transition-transform duration-200">
                              <Icon size={20} />
                            </div>
                            <ArrowRight
                              size={16}
                              className="text-zinc-400 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 group-hover:translate-x-1 transition-all duration-200 mt-1"
                            />
                          </div>
                          <div>
                            <div className="text-base font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                              {isEs ? option.labelEs : option.labelEn}
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                              {isEs ? option.descEs : option.descEn}
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  custom={direction}
                  variants={stepVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.24, ease: 'easeOut' }}
                  className="space-y-5"
                >
                  <div>
                    <h3 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                      {isEs
                        ? '¿Cómo te llamo y cómo prefieres continuar?'
                        : 'What is your name and how should we continue?'}
                    </h3>
                    <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 rounded-xl px-3 py-1.5">
                      {selectedIntent && <selectedIntent.icon size={14} className="text-emerald-500" />}
                      <span>{getLabel(selectedIntent)}</span>
                      <span className="text-zinc-400">/</span>
                      {selectedContext && <selectedContext.icon size={14} className="text-cyan-500" />}
                      <span>{getLabel(selectedContext)}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="funnel-name"
                        className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2"
                      >
                        <User size={13} className="text-zinc-400" />
                        <span>{isEs ? 'Nombre (opcional)' : 'Name (optional)'}</span>
                      </label>
                      <input
                        id="funnel-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isEs ? 'Ej. Carlos Mendoza' : 'e.g. Alex Rivera'}
                        className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="funnel-message"
                        className="flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2"
                      >
                        <MessageSquare size={13} className="text-zinc-400" />
                        <span>{isEs ? 'Mensaje breve (opcional)' : 'Short message (optional)'}</span>
                      </label>
                      <textarea
                        id="funnel-message"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={
                          isEs
                            ? 'Cuéntame en una frase qué necesitas...'
                            : 'Tell me in one sentence what you need...'
                        }
                        className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] px-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15 transition-all resize-none"
                      />
                    </div>
                  </div>

                  {/* Vista previa en vivo del mensaje estructurado */}
                  <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-black/30 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                      <Terminal size={12} className="text-emerald-500" />
                      <span>{isEs ? 'Vista previa del mensaje' : 'Message preview'}</span>
                    </div>
                    <pre className="whitespace-pre-wrap font-mono text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {buildWhatsAppMessage()}
                    </pre>
                  </div>

                  {status?.type === 'error' && (
                    <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-600 dark:text-red-400">
                      <AlertCircle size={15} className="shrink-0" />
                      <span>{status.message}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <motion.a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => trackEvent('whatsapp_click')}
                      className="relative overflow-hidden inline-flex items-center justify-center gap-2.5 w-full rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 text-zinc-950 font-semibold text-sm sm:text-base px-5 py-3.5 shadow-lg shadow-emerald-500/20 transition-all"
                    >
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ['-120%', '220%'] }}
                        transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 2.2, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      />
                      <FaWhatsapp size={19} className="relative z-10" />
                      <span className="relative z-10">
                        {isEs ? 'Enviar por WhatsApp' : 'Send via WhatsApp'}
                      </span>
                    </motion.a>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      onClick={handleSaveToSupabase}
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-white/[0.04] hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] backdrop-blur-sm text-zinc-800 dark:text-zinc-200 font-medium text-sm sm:text-base px-5 py-3.5 transition-all disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Send size={15} />
                      )}
                      <span>
                        {isSubmitting
                          ? isEs
                            ? 'Guardando...'
                            : 'Saving...'
                          : isEs
                            ? 'Guardar y que me contacten'
                            : 'Save and have me contacted'}
                      </span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};

export default ContactForm;
