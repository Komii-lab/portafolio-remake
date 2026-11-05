'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackEvent } from '@/lib/analytics';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const ContactForm = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [lastSubmittedName, setLastSubmittedName] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (status) setStatus(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al enviar el mensaje');
      }

      setLastSubmittedName(formData.name.trim());
      setStatus({
        type: 'success',
        message: t.contact?.submitSuccess || '¡Mensaje enviado con éxito! Te responderé en breve.'
      });
      setFormData({ name: '', phone: '', email: '', subject: '', message: '' });
      trackEvent('contact_submit');
      
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      setStatus({
        type: 'error',
        message: error instanceof Error 
          ? error.message 
          : (t.contact?.submitError || 'No se pudo enviar el mensaje. Intenta de nuevo.')
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] relative overflow-hidden">
      
      {status?.type !== 'success' && (
        <>
          <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            {language === 'es' ? 'Envíame un mensaje' : 'Send me a message'}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mb-6 font-normal">
            {language === 'es'
              ? 'Completa los campos y recibirás una respuesta técnica en menos de 24 horas.'
              : 'Fill out the form below and you will receive a response within 24 hours.'}
          </p>
        </>
      )}

      {status?.type === 'success' ? (
        <motion.div
          key="contact-success"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative overflow-hidden py-8 sm:py-10 text-center"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
            <div className="absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-emerald-500/10 blur-3xl" />
          </div>

          <div className="relative">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.08, type: 'spring', stiffness: 170, damping: 14 }}
              className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_50px_-12px_rgba(16,185,129,0.55)]"
            >
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-emerald-500/30"
                initial={{ scale: 0.85, opacity: 0.75 }}
                animate={{ scale: 1.55, opacity: 0 }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
              />
              <CheckCircle2 size={36} className="text-emerald-500 dark:text-emerald-400" />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.4 }}
              className="mb-3 font-mono text-[11px] uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400"
            >
              {language === 'es' ? 'Mensaje recibido' : 'Message received'}
            </motion.p>

            <motion.h4
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.45 }}
              className="font-heading text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            >
              {language === 'es' ? 'Mensaje enviado' : 'Message sent'}
              {lastSubmittedName ? `, ${lastSubmittedName}` : ''}.
            </motion.h4>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.45 }}
              className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400"
            >
              {language === 'es'
                ? 'Tu mensaje llegó correctamente. Te responderé por WhatsApp en menos de 24 horas.'
                : 'Your message was received. I will reply on WhatsApp within 24 hours.'}
            </motion.p>

            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.45 }}
              onClick={() => {
                setStatus(null);
                setLastSubmittedName('');
              }}
              className="mt-7 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg border border-zinc-200 bg-white px-7 py-3 text-sm font-semibold text-zinc-800 shadow-sm transition-all duration-300 hover:border-zinc-300 hover:bg-zinc-50 active:scale-[0.99] dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-100 dark:hover:bg-white/[0.08] sm:w-auto"
            >
              {language === 'es' ? 'Enviar otro mensaje' : 'Send another message'}
            </motion.button>
          </div>
        </motion.div>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label htmlFor="name" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.name || 'Nombre'} <span className="text-zinc-400">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={language === 'es' ? 'Tu nombre o empresa' : 'Your name or organization'}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 rounded-lg focus:border-zinc-400 dark:focus:border-white/30 focus:ring-1 focus:ring-white/20 outline-none transition-all text-sm"
            required
          />
        </div>

        {/* WhatsApp / Celular */}
        <div>
          <label htmlFor="phone" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.phone || 'WhatsApp / Celular'} <span className="text-zinc-400">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            inputMode="tel"
            autoComplete="tel"
            placeholder={language === 'es' ? 'Ej: +51 999 999 999' : 'e.g., +1 555 123 4567'}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 rounded-lg focus:border-zinc-400 dark:focus:border-white/30 focus:ring-1 focus:ring-white/20 outline-none transition-all text-sm"
            required
          />
          <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-500">
            {language === 'es'
              ? 'Incluye el código de país para poder responderte por WhatsApp.'
              : 'Include your country code so I can reply via WhatsApp.'}
          </p>
        </div>

        {/* Email opcional */}
        <div>
          <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.email || 'Correo electrónico'}{' '}
            <span className="text-zinc-400">
              {language === 'es' ? '(opcional)' : '(optional)'}
            </span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            placeholder={language === 'es' ? 'tu@correo.com' : 'you@example.com'}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 rounded-lg focus:border-zinc-400 dark:focus:border-white/30 focus:ring-1 focus:ring-white/20 outline-none transition-all text-sm"
          />
        </div>

        {/* Asunto */}
        <div>
          <label htmlFor="subject" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {language === 'es' ? 'Asunto / Tipo de Proyecto' : 'Subject / Project Type'}
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder={language === 'es' ? 'Ej: Desarrollo Full-Stack / Automatización' : 'e.g., Full-Stack Development / Automation'}
            className="w-full min-h-[44px] px-3.5 py-2.5 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 rounded-lg focus:border-zinc-400 dark:focus:border-white/30 focus:ring-1 focus:ring-white/20 outline-none transition-all text-sm"
          />
        </div>

        {/* Mensaje */}
        <div>
          <label htmlFor="message" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.message || 'Mensaje'} <span className="text-zinc-400">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            placeholder={language === 'es' ? 'Cuéntame sobre los requerimientos operativos, stack o metas del proyecto...' : 'Tell me about the operational requirements, stack, or goals...'}
            className="w-full px-3.5 py-2.5 bg-zinc-50 dark:bg-white/[0.02] border border-zinc-200 dark:border-white/[0.08] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 rounded-lg focus:border-zinc-400 dark:focus:border-white/30 focus:ring-1 focus:ring-white/20 outline-none resize-none transition-all text-sm"
            required
          />
        </div>

        {/* Botón de Envío Dinámico */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-theme-primary w-full min-h-[46px] inline-flex items-center justify-center gap-2 font-semibold px-8 py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm sm:text-base shadow-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>{language === 'es' ? 'Enviando mensaje...' : 'Sending message...'}</span>
            </>
          ) : (
            <>
              <span>{t.contact?.send || 'Enviar Mensaje'}</span>
              <Send size={15} />
            </>
          )}
        </button>

        {/* Feedback visual inline (solo errores; el éxito tiene su propia vista) */}
        {status?.type === 'error' && (
          <div className="flex items-center gap-2 p-3 rounded-lg text-xs font-medium border bg-red-500/10 border-red-500/20 text-red-700 dark:text-red-300">
            <AlertCircle size={15} className="text-red-500 shrink-0" />
            <span>{status.message}</span>
          </div>
        )}
      </form>
      )}
    </div>
  );
};

export default ContactForm;