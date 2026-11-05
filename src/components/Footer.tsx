'use client';

import Link from 'next/link';
import { Github, Linkedin, Mail, ArrowUp } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
  const { t, language } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-zinc-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#09090b]/90 backdrop-blur-xl text-zinc-600 dark:text-zinc-300 transition-colors z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        
        {/* Composición Equilibrada de Tres Columnas */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-6">
          
          {/* Columna 1: Marca & Disponibilidad (5 cols) */}
          <div className="md:col-span-5 space-y-3.5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 dark:bg-white text-zinc-50 dark:text-zinc-950 flex items-center justify-center font-mono font-bold text-xs shadow-sm group-hover:opacity-85 transition-opacity">
                &lt;/&gt;
              </div>
              <span className="font-heading font-bold text-base text-zinc-900 dark:text-zinc-50 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                Marlon Pecho
              </span>
            </Link>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-sm leading-relaxed font-normal">
              {language === 'es'
                ? 'Software Engineer · Cofundador de Ventify. Construyo software que automatiza la operación de tu negocio, de la idea al sistema en producción.'
                : 'Software Engineer · Ventify Co-founder. Building software systems that automate business operations, from initial concept to production.'}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-700 dark:text-zinc-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{t.hero?.available || 'Disponible para proyectos'}</span>
            </div>
          </div>

          {/* Columna 2: Enlaces de Navegación (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {language === 'es' ? 'Navegación' : 'Navigation'}
            </h4>
            <ul className="space-y-1 text-xs font-medium">
              <li>
                <Link href="/" className="block py-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
                  {t.nav?.home || 'Inicio'}
                </Link>
              </li>
              <li>
                <Link href="/sobre-mi" className="block py-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
                  {t.nav?.about || 'Sobre Mí'}
                </Link>
              </li>
              <li>
                <Link href="/proyectos" className="block py-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
                  {t.nav?.projects || 'Proyectos'}
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="block py-1 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">
                  {t.nav?.contact || 'Contacto'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Conexión Rápida & Redes (4 cols) */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-semibold">
              {language === 'es' ? 'Conexión Directa' : 'Direct Connect'}
            </h4>
            
            <div className="flex items-center gap-2">
              <a
                href="https://wa.me/51907326121"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-all active:scale-95"
              >
                <FaWhatsapp size={17} />
              </a>
              <a
                href="https://github.com/MP-make"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-all active:scale-95"
              >
                <Github size={17} />
              </a>
              <a
                href="https://www.linkedin.com/in/marlon-pecho-530443385/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-all active:scale-95"
              >
                <Linkedin size={17} />
              </a>
              <a
                href="mailto:marlonpecho264@gmail.com"
                aria-label="Email"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.08] flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:border-zinc-300 dark:hover:border-white/20 transition-all active:scale-95"
              >
                <Mail size={17} />
              </a>
            </div>

            <p className="text-[11px] text-zinc-500 font-mono">
              Lima, Perú • UTC-5
            </p>
          </div>

        </div>

        {/* Franja horizontal limpia con separador tenue */}
        <div className="pt-6 border-t border-zinc-200 dark:border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Marlon Pecho. {t.footer?.rights || 'Todos los derechos reservados.'}</p>
          
          <button
            onClick={scrollToTop}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-all text-xs font-mono cursor-pointer active:scale-95"
          >
            <span>{language === 'es' ? 'Volver arriba' : 'Back to top'}</span>
            <ArrowUp size={13} />
          </button>
        </div>

      </div>
    </footer>
  );
}
