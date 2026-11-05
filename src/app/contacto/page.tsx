'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { Mail, Github, ExternalLink, MessageSquare, Linkedin, Sparkles, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Contacto() {
  const { t, language } = useLanguage();

  return (
    <div className="min-h-screen bg-background text-foreground relative selection:bg-cyan-500/30 overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div 
            className="text-center mb-14 sm:mb-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-4">
              <Sparkles size={14} />
              <span>{language === 'es' ? 'Canal de Comunicación' : 'Direct Channel'}</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight mb-4">
              <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-600 bg-clip-text text-transparent">
                {t.contact?.title || 'Contacto'}
              </span>
            </h1>

            <p className="text-base sm:text-xl text-text-muted max-w-2xl mx-auto font-light leading-relaxed">
              {t.contact?.description || '¿Tienes un proyecto, propuesta técnica o consulta? Escríbeme y responderé en breve.'}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Contact Details Column */}
            <motion.div
              className="lg:col-span-5 space-y-6"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div>
                <h2 className="text-2xl font-bold text-text-primary mb-2">
                  {t.contact?.contactInfo || 'Información de Contacto'}
                </h2>
                <p className="text-sm text-text-muted font-light mb-6">
                  {language === 'es'
                    ? 'Conéctate a través de cualquiera de los siguientes canales directos:'
                    : 'Feel free to reach out through any of these direct communication channels:'}
                </p>
              </div>

              <div className="space-y-3.5">
                {/* Email Direct */}
                <a
                  href="mailto:marlonpecho264@gmail.com"
                  className="flex items-center gap-4 p-4 sm:p-5 bg-card-bg border border-border-color rounded-2xl hover:border-cyan-400/50 hover:bg-hover-bg transition-all duration-300 group shadow-sm active:scale-98"
                >
                  <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl group-hover:scale-105 transition-transform">
                    <Mail size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-mono text-text-muted uppercase tracking-wider">{t.contact?.email || 'Email'}</p>
                    <p className="text-sm sm:text-base text-text-primary font-semibold truncate group-hover:text-cyan-400 transition-colors">
                      marlonpecho264@gmail.com
                    </p>
                  </div>
                </a>

                {/* WhatsApp Direct */}
                <a
                  href="https://wa.me/51907326121"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 sm:p-5 bg-card-bg border border-border-color rounded-2xl hover:border-emerald-400/50 hover:bg-hover-bg transition-all duration-300 group shadow-sm active:scale-98"
                >
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl group-hover:scale-105 transition-transform">
                    <MessageSquare size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-mono text-text-muted uppercase tracking-wider">{t.contact?.whatsapp || 'WhatsApp'}</p>
                    <p className="text-sm sm:text-base text-text-primary font-semibold group-hover:text-emerald-400 transition-colors">
                      +51 907-326-121
                    </p>
                  </div>
                </a>

                {/* LinkedIn */}
                <a
                  href="https://www.linkedin.com/in/marlon-pecho-530443385/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 sm:p-5 bg-card-bg border border-border-color rounded-2xl hover:border-blue-400/50 hover:bg-hover-bg transition-all duration-300 group shadow-sm active:scale-98"
                >
                  <div className="p-3 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl group-hover:scale-105 transition-transform">
                    <Linkedin size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-mono text-text-muted uppercase tracking-wider">{t.contact?.linkedin || 'LinkedIn'}</p>
                    <p className="text-sm sm:text-base text-text-primary font-semibold flex items-center gap-1 group-hover:text-blue-400 transition-colors">
                      <span>Marlon Pecho</span>
                      <ExternalLink size={14} />
                    </p>
                  </div>
                </a>

                {/* GitHub */}
                <a
                  href="https://github.com/MP-make"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 sm:p-5 bg-card-bg border border-border-color rounded-2xl hover:border-cyan-400/50 hover:bg-hover-bg transition-all duration-300 group shadow-sm active:scale-98"
                >
                  <div className="p-3 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded-xl group-hover:scale-105 transition-transform">
                    <Github size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-mono text-text-muted uppercase tracking-wider">{t.contact?.github || 'GitHub'}</p>
                    <p className="text-sm sm:text-base text-text-primary font-semibold flex items-center gap-1 group-hover:text-cyan-400 transition-colors">
                      <span>MP-make</span>
                      <ExternalLink size={14} />
                    </p>
                  </div>
                </a>

                {/* Location */}
                <div className="flex items-center gap-4 p-4 bg-tag-bg border border-border-subtle rounded-2xl text-xs text-text-muted font-mono">
                  <MapPin size={18} className="text-cyan-400 shrink-0" />
                  <span>Lima, Perú • UTC-5 (Disponible remoto / híbrido)</span>
                </div>
              </div>
            </motion.div>

            {/* Interactive Form Column */}
            <motion.div
              className="lg:col-span-7"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="bg-card-bg border border-border-color rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 blur-[90px] rounded-full pointer-events-none" />

                <div className="relative z-10">
                  <h2 className="text-2xl sm:text-3xl font-bold text-text-primary mb-2">
                    {t.contact?.sendMessage || 'Enviar un Mensaje'}
                  </h2>
                  <p className="text-sm text-text-muted font-light mb-8">
                    {language === 'es'
                      ? 'Completa el formulario y recibirás una respuesta técnica en menos de 24 horas.'
                      : 'Fill out this form and you will receive a response within 24 hours.'}
                  </p>

                  <ContactForm />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}