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

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-amber-500/30 overflow-x-hidden flex flex-col justify-between">
      
      {/* Mallas radiales difusas en tonos cálidos */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-amber-500/10 blur-[160px] rounded-full" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-600/5 blur-[140px] rounded-full" />
      </div>

      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <motion.div 
            className="text-center mb-12 sm:mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
              <span>{language === 'es' ? 'Canal de Comunicación' : 'Direct Channel'}</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-4">
              {t.contact?.title || 'Contacto'}
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-normal leading-relaxed">
              {t.contact?.description || '¿Tienes un proyecto, propuesta técnica o consulta de software? Escríbeme y coordinaremos una llamada o intercambio técnico.'}
            </p>
          </motion.div>

          {/* DISTRIBUCIÓN EN DOS COLUMNAS (SPLIT 50/50) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* Columna Izquierda: Canales Directos con Microinteracción de Copiado */}
            <motion.div
              className="lg:col-span-6 space-y-5"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div>
                <h2 className="font-heading text-2xl font-bold text-zinc-900 dark:text-white mb-2">
                  {t.contact?.contactInfo || 'Canales Directos'}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-normal">
                  {language === 'es'
                    ? 'Haz clic en cualquier tarjeta para abrir o copiar sus datos al portapapeles:'
                    : 'Click any channel card to open or copy details directly to your clipboard:'}
                </p>
              </div>

              <div className="space-y-3.5">
                {contactChannels.map((channel) => {
                  const Icon = channel.icon;
                  const isCopied = copiedKey === channel.key;

                  return (
                    <div
                      key={channel.key}
                      className="group relative flex items-center justify-between p-4 sm:p-5 bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 rounded-2xl hover:border-amber-500/40 hover:bg-zinc-50 dark:hover:bg-zinc-900/80 transition-all duration-300 shadow-md dark:shadow-lg shadow-zinc-200/50 cursor-pointer"
                      onClick={() => handleCopy(channel.copyValue, channel.key)}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <div className={`p-3 rounded-xl border transition-all shrink-0 ${
                          channel.key === 'whatsapp'
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 group-hover:bg-emerald-500/25'
                            : 'bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 group-hover:scale-105 group-hover:bg-amber-500/15'
                        }`}>
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
                              {channel.label}
                            </span>
                            <span className={`inline-flex items-center px-2 py-0.2 rounded-full text-[10px] font-mono border ${
                              channel.key === 'whatsapp'
                                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                            }`}>
                              {channel.indicator}
                            </span>
                          </div>
                          <p className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white truncate group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors">
                            {channel.value}
                          </p>
                        </div>
                      </div>

                      {/* Botones de Acción: Copiar y Enlace Externo */}
                      <div className="flex items-center gap-1.5 ml-2 sm:ml-3 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleCopy(channel.copyValue, channel.key, e)}
                          title="Copiar al portapapeles"
                          className={`min-h-[42px] px-2.5 sm:px-3 rounded-xl border transition-all text-xs flex items-center justify-center gap-1 font-mono cursor-pointer active:scale-95 ${
                            isCopied
                              ? 'bg-amber-400 text-neutral-950 border-amber-400 font-bold scale-105'
                              : 'bg-zinc-100 dark:bg-white/[0.04] border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:border-amber-500/40'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check size={15} />
                              <span className="hidden sm:inline">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={15} />
                              <span className="hidden sm:inline">Copiar</span>
                            </>
                          )}
                        </button>

                        <a
                          href={channel.actionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Abrir enlace"
                          className="min-w-[42px] min-h-[42px] flex items-center justify-center p-2 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-500/40 transition-colors active:scale-95"
                        >
                          <ExternalLink size={16} />
                        </a>
                      </div>
                    </div>
                  );
                })}

                {/* Ubicación y Disponibilidad */}
                <div className="flex items-center gap-3 p-4 bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/80 dark:border-white/10 rounded-2xl text-xs font-mono text-zinc-700 dark:text-zinc-300 shadow-sm">
                  <MapPin size={16} className="text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Lima, Perú • UTC-5 (Disponible para contratación remota / proyectos)</span>
                </div>
              </div>
            </motion.div>

            {/* Columna Derecha: Formulario de Contacto (Split 50/50) */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, x: 20 }}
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