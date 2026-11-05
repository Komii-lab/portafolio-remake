'use client';

import Link from 'next/link';
import { Github, Linkedin, Mail, MessageSquare, ArrowUp, Code2, Heart } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function Footer() {
  const { t, language } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-border-color bg-surface-alt/70 backdrop-blur-lg text-text-secondary transition-colors z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Brand & Bio */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center font-mono font-bold shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                &lt;/&gt;
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight text-text-primary group-hover:text-cyan-400 transition-colors">
                  Marlon Pecho
                </span>
                <p className="text-xs text-text-muted font-mono">
                  Software Engineer &amp; Full-Stack Dev
                </p>
              </div>
            </Link>

            <p className="text-sm text-text-muted max-w-md leading-relaxed font-light">
              {language === 'es'
                ? 'Diseño e implemento software escalable, arquitecturas resilientes con Java/Python y experiencias de usuario modernas con React y Next.js.'
                : 'Architecting scalable software, resilient backend systems with Java/Python, and ultra-responsive modern frontend with React and Next.js.'}
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-tag-bg border border-border-color text-xs text-cyan-400">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{t.hero?.available || 'Disponible para proyectos'}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted font-semibold">
              {language === 'es' ? 'Navegación' : 'Navigation'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-text-muted hover:text-cyan-400 transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/sobre-mi" className="text-text-muted hover:text-cyan-400 transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/proyectos" className="text-text-muted hover:text-cyan-400 transition-colors">
                  {t.nav.projects}
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="text-text-muted hover:text-cyan-400 transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted font-semibold">
              {language === 'es' ? 'Conexión Directa' : 'Get in Touch'}
            </h4>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://github.com/MP-make"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 rounded-xl bg-tag-bg border border-border-color flex items-center justify-center text-text-muted hover:text-cyan-400 hover:border-cyan-400/40 hover:bg-hover-bg transition-all active:scale-95"
              >
                <Github size={18} />
              </a>
              <a
                href="https://www.linkedin.com/in/marlon-pecho-530443385/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 rounded-xl bg-tag-bg border border-border-color flex items-center justify-center text-text-muted hover:text-cyan-400 hover:border-cyan-400/40 hover:bg-hover-bg transition-all active:scale-95"
              >
                <Linkedin size={18} />
              </a>
              <a
                href="https://wa.me/51907326121"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-xl bg-tag-bg border border-border-color flex items-center justify-center text-text-muted hover:text-emerald-400 hover:border-emerald-400/40 hover:bg-hover-bg transition-all active:scale-95"
              >
                <MessageSquare size={18} />
              </a>
              <a
                href="mailto:marlonpecho264@gmail.com"
                aria-label="Email"
                className="w-10 h-10 rounded-xl bg-tag-bg border border-border-color flex items-center justify-center text-text-muted hover:text-cyan-400 hover:border-cyan-400/40 hover:bg-hover-bg transition-all active:scale-95"
              >
                <Mail size={18} />
              </a>
            </div>
            <p className="text-xs text-text-muted font-mono pt-1">
              Lima, Perú • UTC-5
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© {new Date().getFullYear()} Marlon Pecho. {t.footer?.rights || 'Todos los derechos reservados.'}</p>
          
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tag-bg border border-border-color hover:border-cyan-400/40 hover:text-cyan-400 transition-all text-xs font-medium cursor-pointer active:scale-95"
          >
            <span>{language === 'es' ? 'Volver arriba' : 'Back to top'}</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
