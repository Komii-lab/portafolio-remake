'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { trackEvent } from '@/lib/analytics';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';

const MY_WHATSAPP = '51907326121';
const STEP_TRANSITION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface StepOption {
  id: string;
  label: string;
  isJob?: boolean;
}

const STEP1_OPTIONS: StepOption[] = [
  { id: 'automate', label: 'Automatizar un proceso' },
  { id: 'web_app', label: 'Crear una web o app' },
  { id: 'saas_mvp', label: 'Lanzar un SaaS o MVP' },
  { id: 'job_offer', label: 'Oferta laboral', isJob: true },
];

const PROJECT_STEP2_OPTIONS: StepOption[] = [
  { id: 'idea', label: 'Tengo una idea' },
  { id: 'requirements', label: 'Tengo requisitos o diseño' },
  { id: 'existing', label: 'Ya tengo un sistema' },
];

const JOB_STEP2_OPTIONS: StepOption[] = [
  { id: 'remote', label: 'Remoto' },
  { id: 'hybrid', label: 'Híbrido o presencial' },
  { id: 'freelance', label: 'Freelance' },
];

export default function ContactForm() {
  const prefersReducedMotion = useReducedMotion();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [selectedStep1, setSelectedStep1] = useState<StepOption | null>(null);
  const [selectedStep2, setSelectedStep2] = useState<StepOption | null>(null);

  // Para el efecto de check + espera de 220ms antes de avanzar
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);

  const [phone, setPhone] = useState('+51 ');
  const [isOpeningWhatsApp, setIsOpeningWhatsApp] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const phoneInputRef = useRef<HTMLInputElement>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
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

  const handleSelectStep1 = (option: StepOption) => {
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

  const handleSelectStep2 = (option: StepOption) => {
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

  const buildWhatsAppUrl = () => {
    const step1Text = selectedStep1?.label || '';
    const step2Text = selectedStep2?.label || '';
    const cleanPhone = phone.trim();

    const lines = [
      'Hola Marlon, vi tu portafolio.',
      `Necesito: ${step1Text}`,
      selectedStep1?.isJob ? `Modalidad: ${step2Text}` : `Punto actual: ${step2Text}`,
      `Mi WhatsApp: ${cleanPhone}`,
    ];

    return `https://wa.me/${MY_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleContinueWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid || isOpeningWhatsApp) return;

    setIsOpeningWhatsApp(true);

    const whatsappUrl = buildWhatsAppUrl();
    // Abrir WhatsApp en el mismo clic para evitar bloqueo de popups
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    trackEvent('whatsapp_click');
    trackEvent('contact_submit');

    const step1Text = selectedStep1?.label || '';
    const step2Text = selectedStep2?.label || '';

    // Guardar en Supabase sin bloquear la apertura de WhatsApp
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        name: `WhatsApp ${phone.trim()}`,
        phone: phone.trim(),
        subject: `${step1Text} · ${step2Text}`,
        message: `Paso 1: ${step1Text} | Paso 2: ${step2Text} | WhatsApp: ${phone.trim()}`,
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
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-[560px] min-h-[440px] mx-auto p-5 sm:p-8 rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-white/[0.02] flex flex-col justify-between"
    >
      {/* Cabecera discreta: Volver + Barra de progreso de 3 segmentos (4 px) */}
      <div className="mb-6">
        <div className="grid grid-cols-3 gap-2 mb-4" aria-label={`Paso ${step} de 3`}>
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

        <div className="min-h-[28px] flex items-center justify-between gap-2">
          {step > 1 && !isConfirmed ? (
            <button
              type="button"
              onClick={() => goBackToStep(step === 3 ? 2 : 1)}
              className="inline-flex items-center gap-1.5 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-0.5 transition-colors"
            >
              <ArrowLeft size={15} />
              <span>Volver</span>
            </button>
          ) : (
            <span />
          )}

          {/* Etiquetas de resumen con layoutId compartido */}
          {!isConfirmed && (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              {step >= 2 && selectedStep1 && (
                <motion.button
                  type="button"
                  layoutId={prefersReducedMotion ? undefined : `summary-pill-1`}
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
                  layoutId={prefersReducedMotion ? undefined : `summary-pill-2`}
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  onClick={() => goBackToStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors"
                >
                  <span>{selectedStep2.label}</span>
                </motion.button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Contenido principal con altura estable */}
      <div className="flex-1 flex flex-col justify-center">
        {isConfirmed ? (
          <motion.div
            key="confirmed"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="py-8 text-center flex flex-col items-center"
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

                <div className="flex flex-col gap-3">
                  {STEP1_OPTIONS.map((option, idx) => {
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
                        className={`h-16 w-full px-5 rounded-xl border text-left text-base font-medium flex items-center justify-between transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                          isPicked
                            ? 'border-emerald-500 bg-emerald-500/10 text-zinc-900 dark:text-white'
                            : 'border-zinc-200 dark:border-white/10 bg-zinc-50/70 dark:bg-white/[0.02] text-zinc-800 dark:text-zinc-100 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                        }`}
                      >
                        <span>{option.label}</span>
                        {isPicked && (
                          <motion.span
                            initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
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
                            initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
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
                  whileTap={prefersReducedMotion || !isPhoneValid ? undefined : { scale: 0.98 }}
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
  );
}
