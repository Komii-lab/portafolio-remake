'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sun, Moon, Globe, ChevronDown, Sparkles } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const { theme, toggleTheme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);

  const themeRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Detect scroll to adjust backdrop intensity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(event.target as Node)) {
        setIsThemeOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/sobre-mi', label: t.nav.about },
    { href: '/proyectos', label: t.nav.projects },
    { href: '/contacto', label: t.nav.contact },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-nav-bg/90 backdrop-blur-xl border-b border-nav-border shadow-lg shadow-black/5'
          : 'bg-nav-bg/60 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center font-mono font-bold text-sm shadow-md shadow-cyan-400/20 group-hover:scale-105 group-hover:shadow-cyan-400/40 transition-all duration-300">
              &lt;/&gt;
            </div>
            <div className="flex flex-col">
              <span className="text-text-primary font-bold text-base sm:text-lg tracking-tight group-hover:text-cyan-400 transition-colors">
                Marlon Pecho
              </span>
              <span className="text-[11px] text-text-muted font-mono leading-none hidden sm:block">
                Software Engineer
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-tag-bg/80 backdrop-blur-md border border-border-color px-3 py-1.5 rounded-full shadow-inner">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'text-cyan-400 font-semibold'
                      : 'text-text-secondary hover:text-cyan-400 hover:bg-hover-bg'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-cyan-400/10 border border-cyan-400/30 rounded-full -z-10"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Controls (Lang & Theme) */}
          <div className="hidden md:flex items-center gap-2">
            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => {
                  setIsLangOpen(!isLangOpen);
                  setIsThemeOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-tag-bg hover:bg-hover-bg border border-border-color text-text-secondary hover:border-cyan-400/50 transition-all text-xs font-mono font-semibold"
                aria-label="Seleccionar idioma"
              >
                <Globe size={15} className="text-cyan-400" />
                <span>{language.toUpperCase()}</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${isLangOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {isLangOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-36 rounded-xl bg-card-bg border border-border-color shadow-2xl p-1 z-50"
                  >
                    <button
                      onClick={() => {
                        setLanguage('es');
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        language === 'es'
                          ? 'bg-cyan-500/15 text-cyan-400 font-bold'
                          : 'text-text-secondary hover:bg-hover-bg'
                      }`}
                    >
                      <span className="text-base">🇪🇸</span> Español
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        language === 'en'
                          ? 'bg-cyan-500/15 text-cyan-400 font-bold'
                          : 'text-text-secondary hover:bg-hover-bg'
                      }`}
                    >
                      <span className="text-base">🇺🇸</span> English
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-tag-bg hover:bg-hover-bg border border-border-color text-text-secondary hover:text-cyan-400 hover:border-cyan-400/50 transition-all cursor-pointer"
              aria-label="Cambiar tema"
              title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? (
                <Sun size={17} className="text-amber-400" />
              ) : (
                <Moon size={17} className="text-blue-500" />
              )}
            </button>
          </div>

          {/* Mobile Actions: Language, Theme & Hamburger */}
          <div className="flex md:hidden items-center gap-1.5">
            {/* Quick Lang Switch */}
            <button
              onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
              className="px-2.5 py-1.5 rounded-lg bg-tag-bg border border-border-color text-xs font-mono font-bold text-cyan-400"
              aria-label="Toggle language"
            >
              {language === 'es' ? 'ES' : 'EN'}
            </button>

            {/* Quick Theme Switch */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-tag-bg border border-border-color text-text-secondary"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun size={18} className="text-amber-400" />
              ) : (
                <Moon size={18} className="text-blue-500" />
              )}
            </button>

            {/* Menu Hamburger Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg bg-tag-bg border border-border-color text-text-primary hover:text-cyan-400 transition-colors"
              aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden border-b border-border-color bg-surface/95 backdrop-blur-2xl px-4 pt-3 pb-6 shadow-2xl overflow-hidden"
          >
            <div className="space-y-1.5">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-all ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-400 font-bold border border-cyan-400/30'
                        : 'text-text-secondary hover:bg-hover-bg hover:text-cyan-400'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>}
                  </Link>
                );
              })}
            </div>

            {/* Mobile Footer Status inside Drawer */}
            <div className="mt-4 pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-text-muted">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{t.hero?.available || 'Disponible para proyectos'}</span>
              </div>
              <span className="font-mono text-[11px]">v2.0 • MP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}