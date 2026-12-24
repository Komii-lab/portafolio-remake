'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { Mail, Github, ExternalLink, Linkedin, MapPin, Copy, Check } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Contacto() {
  const { t, language } = useLanguage();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2200);
  };

  const contactChannels = [
    {
      key: 'email',
      icon: Mail,
      label: t.contact?.email || 'Correo Electrónico',
      value: 'marlonpecho264@gmail.com',
      copyValue: 'marlonpecho264@gmail.com',
      actionUrl: 'mailto:marlonpecho264@gmail.com',
      indicator: language === 'es' ? 'Respuesta en < 24h' : 'Response in < 24h',
      accent: 'cyan'
    },
    {
      key: 'whatsapp',
      icon: FaWhatsapp,
      label: t.contact?.whatsapp || 'WhatsApp Directo',
      value: '+51 907-326-121',
      copyValue: '+51907326121',
      actionUrl: 'https://wa.me/51907326121?text=Hola%20Marlon,%20te%20contacto%20desde%20tu%20sitio%20web.',
      indicator: language === 'es' ? 'Mensajería instantánea' : 'Instant messaging',
      accent: 'emerald'
    },
    {
      key: 'linkedin',
      icon: Linkedin,
      label: 'LinkedIn',
      value: 'in/marlon-pecho',
      copyValue: 'https://www.linkedin.com/in/marlon-pecho',
      actionUrl: 'https://www.linkedin.com/in/marlon-pecho',
      indicator: language === 'es' ? 'Red profesional' : 'Professional network',
      accent: 'blue'
    },
    {
      key: 'github',
      icon: Github,
      label: 'GitHub',
      value: 'github.com/MP-make',
      copyValue: 'https://github.com/MP-make',
      actionUrl: 'https://github.com/MP-make',
      indicator: language === 'es' ? 'Repositorios y código' : 'Code repositories',
      accent: 'sky'
    }
  ];

  const handleChannelClick = (channel: typeof contactChannels[0]) => {
    if (channel.key === 'email') {
      handleCopy(channel.copyValue, channel.key);
    } else {
      window.open(channel.actionUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-white/20 overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-32 pb-20 px-4 sm:px-8 lg:px-12 w-full flex-1">
        <div className="w-full max-w-[1480px] mx-auto">
          
          {/* Header */}
          <motion.div 
            className="text-center mb-12 sm:mb-16"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {language === 'es' ? 'Canal Directo' : 'Direct Channel'}
              </span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
              {t.contact?.title || 'Contacto'}
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto font-normal leading-relaxed">
              {t.contact?.description || '¿Tienes un proyecto, propuesta técnica o consulta de software? Escríbeme y coordinaremos una llamada o intercambio técnico.'}
            </p>
          </motion.div>

          {/* DISTRIBUCIÓN ASIMÉTRICA: Canales compactos (3 cols) + Embudo protagonista (9 cols) con misma altura */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            
            {/* Columna Izquierda: Canales Directos */}
            <motion.div
              className="lg:col-span-3 flex flex-col justify-between gap-4 h-full"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div>
                <h2 className="font-heading text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
                  {t.contact?.contactInfo || 'Canales Directos'}
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                  {language === 'es'
                    ? 'Selecciona un canal para conectar:'
                    : 'Select a channel to reach out:'}
                </p>
              </div>

              <div className="flex-1 flex flex-col justify-between gap-2.5">
                {contactChannels.map((channel) => {
                  const Icon = channel.icon;
                  const isCopied = copiedKey === channel.key;
                  const isEmail = channel.key === 'email';

                  return (
                    <div
                      key={channel.key}
                      onClick={() => handleChannelClick(channel)}
                      className="group relative flex items-center justify-between p-3.5 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 rounded-xl transition-all duration-200 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="p-2 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200 shrink-0">
                          <Icon size={17} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 font-medium">
                              {channel.label}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-50 truncate group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors">
                            {channel.value}
                          </p>
                        </div>
                      </div>

                      {/* Una sola acción por tarjeta */}
                      <div className="ml-2 shrink-0">
                        {isEmail ? (
                          <span
                            className={`min-h-[32px] px-2.5 rounded-lg border text-[11px] flex items-center justify-center gap-1 font-mono transition-all ${
                              isCopied
                                ? 'btn-theme-primary border-transparent font-medium shadow-sm'
                                : 'bg-zinc-100 dark:bg-white/[0.04] border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white'
                            }`}
                          >
                            {isCopied ? <Check size={13} /> : <Copy size={13} />}
                          </span>
                        ) : (
                          <span className="min-w-[32px] min-h-[32px] flex items-center justify-center p-1.5 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                            <ExternalLink size={13} />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Ubicación y Disponibilidad */}
                <div className="flex items-center gap-2.5 p-3.5 bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-white/[0.08] rounded-xl text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                  <MapPin size={15} className="text-emerald-500 shrink-0" />
                  <span>Lima, Perú • UTC-5</span>
                </div>
              </div>
            </motion.div>

            {/* Columna Derecha: Formulario de Contacto Protagonista (9 cols, misma altura) */}
            <motion.div
              className="lg:col-span-9 flex"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <ContactForm />
            </motion.div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}