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
      value: 'in/marlon-pecho-530443385',
      copyValue: 'https://www.linkedin.com/in/marlon-pecho-530443385/',
      actionUrl: 'https://www.linkedin.com/in/marlon-pecho-530443385/',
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

      <main className="relative z-10 pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="max-w-6xl mx-auto">
          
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

          {/* DISTRIBUCIÓN EN DOS COLUMNAS (SPLIT 50/50) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* Columna Izquierda: Canales Directos con 1 Sola Acción por Tarjeta */}
            <motion.div
              className="lg:col-span-6 space-y-5"
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div>
                <h2 className="font-heading text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
                  {t.contact?.contactInfo || 'Canales Directos'}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 font-normal">
                  {language === 'es'
                    ? 'Selecciona un canal para conectar directamente:'
                    : 'Select a channel to reach out directly:'}
                </p>
              </div>

              <div className="space-y-3">
                {contactChannels.map((channel) => {
                  const Icon = channel.icon;
                  const isCopied = copiedKey === channel.key;
                  const isEmail = channel.key === 'email';

                  return (
                    <div
                      key={channel.key}
                      onClick={() => handleChannelClick(channel)}
                      className="group relative flex items-center justify-between p-4 sm:p-5 bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20 rounded-2xl transition-all duration-200 cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200 shrink-0">
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 font-medium">
                              {channel.label}
                            </span>
                            <span className="inline-flex items-center px-2 py-0.2 rounded text-[10px] font-mono bg-zinc-100 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-white/[0.08]">
                              {channel.indicator}
                            </span>
                          </div>
                          <p className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-50 truncate group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-colors">
                            {channel.value}
                          </p>
                        </div>
                      </div>

                      {/* Una sola acción por tarjeta */}
                      <div className="ml-3 shrink-0">
                        {isEmail ? (
                          <span
                            className={`min-h-[38px] px-3 rounded-lg border text-xs flex items-center justify-center gap-1 font-mono transition-all ${
                              isCopied
                                ? 'bg-zinc-900 dark:bg-white text-zinc-50 dark:text-zinc-950 border-transparent font-medium'
                                : 'bg-zinc-100 dark:bg-white/[0.04] border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-white'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check size={14} />
                                <span className="hidden sm:inline">Copiado</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} />
                                <span className="hidden sm:inline">Copiar</span>
                              </>
                            )}
                          </span>
                        ) : (
                          <span className="min-w-[38px] min-h-[38px] flex items-center justify-center p-2 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors">
                            <ExternalLink size={15} />
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Ubicación y Disponibilidad */}
                <div className="flex items-center gap-3 p-4 bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-white/[0.08] rounded-2xl text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  <MapPin size={16} className="text-zinc-500 shrink-0" />
                  <span>Lima, Perú • UTC-5 (Disponible para contratación remota y proyectos)</span>
                </div>
              </div>
            </motion.div>

            {/* Columna Derecha: Formulario de Contacto (Split 50/50) */}
            <motion.div
              className="lg:col-span-6"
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