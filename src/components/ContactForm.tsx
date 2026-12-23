'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackEvent } from '@/lib/analytics';
import { ArrowLeft, CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';

const WHATSAPP_NUMBER = '51907326121';

interface OptionItem {
  id: string;
  emoji: string;
  labelEs: string;
  labelEn: string;
  isJob?: boolean;
}

const INTENT_OPTIONS: OptionItem[] = [
  { id: 'web_app', emoji: '💻', labelEs: 'Desarrollo Web / App', labelEn: 'Web / App Development' },
  { id: 'saas_mvp', emoji: '🚀', labelEs: 'Sistema SaaS / MVP', labelEn: 'SaaS System / MVP' },
  { id: 'automation', emoji: '⚙️', labelEs: 'Automatización / APIs', labelEn: 'Automation / APIs' },
  { id: 'job_other', emoji: '💼', labelEs: 'Propuesta Laboral / Otro', labelEn: 'Job Offer / Other', isJob: true },
];

const PROJECT_CONTEXT_OPTIONS: OptionItem[] = [
  { id: 'idea', emoji: '💡', labelEs: 'Solo tengo una idea', labelEn: 'I just have an idea' },
  { id: 'design_ready', emoji: '📐', labelEs: 'Ya tengo diseño / requisitos', labelEn: 'I have design / requirements' },
  { id: 'improve_existing', emoji: '🔧', labelEs: 'Mejorar un sistema existente', labelEn: 'Improve an existing system' },
];

const JOB_CONTEXT_OPTIONS: OptionItem[] = [
  { id: 'remote', emoji: '🌎', labelEs: '100% Remoto', labelEn: '100% Remote' },
  { id: 'hybrid', emoji: '🏢', labelEs: 'Híbrido / Presencial', labelEn: 'Hybrid / On-site' },
  { id: 'freelance', emoji: '⏱️', labelEs: 'Freelance / Por horas', labelEn: 'Freelance / Hourly' },
];

const ContactForm = () => {
  const { language } = useLanguage();
  const isEs = language === 'es';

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

  const buildWhatsAppUrl = () => {
    const cleanName = name.trim();
    const cleanMsg = message.trim();
    const intentLabel = getLabel(selectedIntent);
    const contextLabel = getLabel(selectedContext);

    const greeting = cleanName
      ? `Hola Marlon, soy ${cleanName}. Vi tu portafolio`
      : 'Hola Marlon, vi tu portafolio';

    const parts = [
      `${greeting} y me interesa conversar sobre: ${intentLabel}.`,
      selectedIntent?.isJob
        ? `Modalidad: ${contextLabel}.`
        : `Estado actual: ${contextLabel}.`,
    ];

    if (cleanMsg) {
      parts.push(`Detalle: ${cleanMsg}.`);
    }

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(parts.join(' '))}`;
  };

  const handleWhatsAppClick = () => {
    trackEvent('whatsapp_click');
    window.open(buildWhatsAppUrl(), '_blank', 'noopener,noreferrer');
  };

  const handleSaveToSupabase = async () => {
    setIsSubmitting(true);
    setStatus(null);

    const intentLabel = getLabel(selectedIntent);
    const contextLabel = getLabel(selectedContext);
    const cleanName = name.trim() || (isEs ? 'Visitante' : 'Visitor');
    const cleanMsg =
      message.trim() ||
      `${intentLabel} — ${contextLabel}`;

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
      x: dir > 0 ? 20 : -20,
    }),
    center: {
      opacity: 1,
      x: 0,
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: dir > 0 ? -20 : 20,
    }),
  };

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-white/[0.02] border border-zinc-200 dark:border-white/10 relative overflow-hidden">
      {status?.type === 'success' ? (
        <motion.div
          key="contact-success"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative overflow-hidden py-10 text-center"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute left-1/2 top-0 h-44 w-44 -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl" />
          </div>

          <div className="relative">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.06, type: 'spring', stiffness: 180, damping: 14 }}
              className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_45px_-12px_rgba(16,185,129,0.55)]"
            >
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-emerald-500/30"
                initial={{ scale: 0.85, opacity: 0.75 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 1.3, ease: 'easeOut' }}
              />
              <CheckCircle2 size={36} className="text-emerald-500 dark:text-emerald-400" />
            </motion.div>

            <h4 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              {status.message}
            </h4>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto mb-6">
              {isEs
                ? 'Tu consulta quedó registrada con el contexto seleccionado.'
                : 'Your inquiry has been saved with your selected context.'}
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100/80 dark:bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] transition-colors"
            >
              {isEs ? 'Enviar otra consulta' : 'Send another inquiry'}
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          {/* Barra de progreso minimalista */}
          <div className="mb-7">
            <div className="flex items-center justify-between text-sm font-mono text-zinc-500 dark:text-zinc-400 mb-3">
              <div className="flex items-center gap-2.5">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft size={16} />
                    <span>{isEs ? 'Volver' : 'Back'}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{isEs ? 'Contacto rápido' : 'Quick contact'}</span>
                  </span>
                )}
              </div>
              <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                {isEs ? `Paso ${step} de 3` : `Step ${step} of 3`}
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-zinc-200 dark:bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                initial={false}
                animate={{ width: `${(step / 3) * 100}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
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
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                  {isEs ? '¿En qué te puedo ayudar hoy?' : 'How can I help you today?'}
                </h3>
                <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
                  {isEs ? 'Elige una opción para comenzar (1 clic).' : 'Choose an option to start (1 click).'}
                </p>

                <div className="grid grid-cols-1 gap-3.5">
                  {INTENT_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelectIntent(option)}
                      className="group flex items-center justify-between w-full text-left px-5 py-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] hover:border-emerald-500/40 hover:bg-emerald-500/[0.06] dark:hover:bg-emerald-500/[0.08] transition-all duration-200"
                    >
                      <span className="flex items-center gap-3.5 text-base sm:text-lg font-medium text-zinc-800 dark:text-zinc-100">
                        <span className="text-xl sm:text-2xl">{option.emoji}</span>
                        <span>{isEs ? option.labelEs : option.labelEn}</span>
                      </span>
                      <span className="text-base font-mono text-zinc-400 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
                        →
                      </span>
                    </button>
                  ))}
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
                transition={{ duration: 0.22, ease: 'easeOut' }}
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
                <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6">
                  {selectedIntent && (
                    <span>
                      {selectedIntent.emoji} {getLabel(selectedIntent)}
                    </span>
                  )}
                </p>

                <div className="grid grid-cols-1 gap-3.5">
                  {contextOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelectContext(option)}
                      className="group flex items-center justify-between w-full text-left px-5 py-4 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] hover:border-cyan-500/40 hover:bg-cyan-500/[0.06] dark:hover:bg-cyan-500/[0.08] transition-all duration-200"
                    >
                      <span className="flex items-center gap-3.5 text-base sm:text-lg font-medium text-zinc-800 dark:text-zinc-100">
                        <span className="text-xl sm:text-2xl">{option.emoji}</span>
                        <span>{isEs ? option.labelEs : option.labelEn}</span>
                      </span>
                      <span className="text-base font-mono text-zinc-400 group-hover:text-cyan-500 dark:group-hover:text-cyan-400 transition-colors">
                        →
                      </span>
                    </button>
                  ))}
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
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="space-y-4"
              >
                <div>
                  <h3 className="font-heading text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                    {isEs ? '¿Cómo te llamo y cómo prefieres continuar?' : 'What is your name and how should we continue?'}
                  </h3>
                  <div className="inline-flex flex-wrap items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 rounded-lg px-2.5 py-1 mt-1">
                    <span>{selectedIntent?.emoji} {getLabel(selectedIntent)}</span>
                    <span className="text-zinc-400">•</span>
                    <span>{selectedContext?.emoji} {getLabel(selectedContext)}</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="funnel-name" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {isEs ? 'Nombre (opcional)' : 'Name (optional)'}
                  </label>
                  <input
                    id="funnel-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEs ? 'Ej. Carlos Mendoza' : 'e.g. Alex Rivera'}
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500/60 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="funnel-message" className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {isEs ? 'Mensaje breve (opcional)' : 'Short message (optional)'}
                  </label>
                  <textarea
                    id="funnel-message"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isEs ? 'Cuéntame en una frase qué necesitas...' : 'Tell me in one sentence what you need...'}
                    className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.03] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-emerald-500/60 transition-colors resize-none"
                  />
                </div>

                {status?.type === 'error' && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{status.message}</span>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleWhatsAppClick}
                    className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-semibold text-sm px-4 py-3 shadow-lg shadow-emerald-500/15 transition-all"
                  >
                    <FaWhatsapp size={17} />
                    <span>{isEs ? 'Enviar por WhatsApp' : 'Send via WhatsApp'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveToSupabase}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100/70 dark:bg-white/[0.04] hover:bg-zinc-200/70 dark:hover:bg-white/[0.08] backdrop-blur-sm text-zinc-800 dark:text-zinc-200 font-medium text-sm px-4 py-2.5 transition-all disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Send size={14} />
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
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
};

export default ContactForm;
