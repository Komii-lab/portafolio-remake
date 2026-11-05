'use client';

import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { trackEvent } from '@/lib/analytics';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

const ContactForm = () => {
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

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

      setStatus({
        type: 'success',
        message: t.contact?.submitSuccess || '¡Mensaje enviado con éxito! Te responderé en breve.'
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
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
    <div className="p-6 sm:p-8 rounded-3xl bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 shadow-lg dark:shadow-2xl relative overflow-hidden">
      
      {/* Halo de luz sutil en la esquina */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 blur-3xl pointer-events-none rounded-full" />

      <h3 className="font-heading text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white mb-2">
        {language === 'es' ? 'Envíame un mensaje' : 'Send me a message'}
      </h3>
      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mb-6 font-normal">
        {language === 'es'
          ? 'Completa los campos y recibirás una respuesta técnica en menos de 24 horas.'
          : 'Fill out the form below and you will receive a response within 24 hours.'}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label htmlFor="name" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.name || 'Nombre'} <span className="text-amber-500 dark:text-amber-400">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder={language === 'es' ? 'Tu nombre o empresa' : 'Your name or organization'}
            className="w-full min-h-[46px] px-4 py-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-300 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-xl focus:border-amber-500 dark:focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 focus:bg-white dark:focus:bg-white/[0.06] transition-all outline-none text-base sm:text-sm"
            required
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.email || 'Correo electrónico'} <span className="text-amber-500 dark:text-amber-400">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={language === 'es' ? 'tu@correo.com' : 'you@example.com'}
            className="w-full min-h-[46px] px-4 py-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-300 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-xl focus:border-amber-500 dark:focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 focus:bg-white dark:focus:bg-white/[0.06] transition-all outline-none text-base sm:text-sm"
            required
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
            className="w-full min-h-[46px] px-4 py-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-300 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-xl focus:border-amber-500 dark:focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 focus:bg-white dark:focus:bg-white/[0.06] transition-all outline-none text-base sm:text-sm"
          />
        </div>

        {/* Mensaje */}
        <div>
          <label htmlFor="message" className="block text-xs font-mono uppercase tracking-wider text-zinc-700 dark:text-zinc-300 font-medium mb-1.5">
            {t.contact?.message || 'Mensaje'} <span className="text-amber-500 dark:text-amber-400">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            rows={4}
            value={formData.message}
            onChange={handleChange}
            placeholder={language === 'es' ? 'Cuéntame sobre los requerimientos operativos, stack o metas del proyecto...' : 'Tell me about the operational requirements, stack, or goals...'}
            className="w-full px-4 py-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-300 dark:border-white/10 text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-xl focus:border-amber-500 dark:focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 dark:focus:ring-amber-400/20 focus:bg-white dark:focus:bg-white/[0.06] transition-all outline-none resize-none text-base sm:text-sm"
            required
          />
        </div>

        {/* Botón de Envío: Sólido Ámbar */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold px-8 py-3.5 rounded-xl hover:shadow-[0_0_25px_rgba(245,158,11,0.35)] active:scale-98 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm sm:text-base shadow-lg shadow-amber-500/20"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin text-neutral-950" />
              <span>{language === 'es' ? 'Enviando mensaje...' : 'Sending message...'}</span>
            </>
          ) : (
            <>
              <span>{t.contact?.send || 'Enviar Mensaje'}</span>
              <Send size={16} />
            </>
          )}
        </button>

        {/* Feedback visual inline */}
        {status && (
          <div className={`flex items-center gap-2 p-3.5 rounded-xl text-xs font-medium border ${
            status.type === 'success'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
              : 'bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300'
          }`}>
            {status.type === 'success' ? (
              <CheckCircle2 size={16} className="text-amber-500 dark:text-amber-400 shrink-0" />
            ) : (
              <AlertCircle size={16} className="text-red-500 dark:text-red-400 shrink-0" />
            )}
            <span>{status.message}</span>
          </div>
        )}
      </form>
    </div>
  );
};

export default ContactForm;