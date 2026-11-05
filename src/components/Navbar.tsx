'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sun, Moon, Globe, ChevronDown } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa6';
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

  // Detect scroll to activate floating capsule with backdrop blur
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
    { href: '/', label: t.nav?.home || 'Inicio' },
    { href: '/sobre-mi', label: t.nav?.about || 'Sobre Mí' },
    { href: '/proyectos', label: t.nav?.projects || 'Proyectos' },
    { href: '/contacto', label: t.nav?.contact || 'Contacto' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/proyectos') return pathname.startsWith('/proyectos') || pathname.startsWith('/project');
    return pathname.startsWith(href);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'py-2.5 sm:py-3.5' : 'py-4'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Barra flotante estilo cápsula con backdrop-blur y borde sutil */}
        <div className={`flex items-center justify-between px-4 sm:px-6 h-14 sm:h-16 rounded-full transition-all duration-300 ${
          scrolled 
            ? 'bg-neutral-950/80 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/60' 
            : 'bg-neutral-950/40 backdrop-blur-md border border-white/5'
        }`}>
          
          {/* Logo / Brand */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center font-mono font-bold text-xs shadow-md shadow-cyan-400/20 group-hover:scale-105 group-hover:shadow-cyan-400/40 transition-all duration-300">
              &lt;/&gt;
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-white font-bold text-sm sm:text-base tracking-tight group-hover:text-cyan-400 transition-colors">
                Marlon Pecho
              </span>
              <span className="text-[10px] text-slate-400 font-mono leading-none hidden sm:block">
                Software Engineer
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center space-x-1 bg-white/[0.03] backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full shadow-inner">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'text-cyan-300 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute inset-0 bg-cyan-400/15 border border-cyan-400/40 rounded-full -z-10 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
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
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:border-cyan-400/40 transition-all text-xs font-mono font-semibold cursor-pointer"
                aria-label="Seleccionar idioma"
              >
                <Globe size={14} className="text-cyan-400" />
                <span>{language.toUpperCase()}</span>
                <ChevronDown
                  size={12}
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
                    className="absolute right-0 mt-2 w-36 rounded-2xl bg-neutral-950/95 backdrop-blur-xl border border-white/10 shadow-2xl p-1.5 z-50"
                  >
                    <button
                      onClick={() => {
                        setLanguage('es');
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        language === 'es' ? 'bg-cyan-500/15 text-cyan-300 font-bold' : 'text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>🇵🇪</span>
                        <span>Español</span>
                      </span>
                      {language === 'es' && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                    </button>
                    <button
                      onClick={() => {
                        setLanguage('en');
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                        language === 'en' ? 'bg-cyan-500/15 text-cyan-300 font-bold' : 'text-slate-300 hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>🇺🇸</span>
                        <span>English</span>
                      </span>
                      {language === 'en' && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-slate-300 hover:text-cyan-400 hover:border-cyan-400/40 transition-all cursor-pointer"
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:text-cyan-400 active:scale-95 transition-all"
              aria-label="Tema"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2.5 min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 text-slate-200 hover:text-white active:scale-95 transition-all"
              aria-label="Abrir menú"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>

      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="md:hidden mt-2 mx-4 p-4 rounded-3xl bg-neutral-950/95 backdrop-blur-2xl border border-white/10 shadow-2xl space-y-3"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center justify-between min-h-[44px] px-4 py-3 rounded-2xl text-sm font-semibold transition-all ${
                      active
                        ? 'bg-gradient-to-r from-cyan-400/20 to-blue-600/20 text-cyan-300 border border-cyan-400/30'
                        : 'text-slate-300 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-cyan-400" />}
                  </Link>
                );
              })}
            </div>

            {/* Botón directo a WhatsApp en móvil */}
            <div className="pt-2">
              <a
                href="https://wa.me/51907326121?text=Hola%20Marlon,%20vi%20tu%20sitio%20web%20y%20me%20gustar%C3%ADa%20conversar."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-500 to-blue-600 text-slate-950 font-bold text-sm shadow-lg shadow-cyan-500/20 active:scale-98 transition-all"
              >
                <FaWhatsapp size={18} />
                <span>WhatsApp (+51 907 326 121)</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400">Idioma / Language</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setLanguage('es')}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all ${
                    language === 'es' ? 'bg-cyan-400 text-slate-950' : 'bg-white/[0.05] text-slate-300'
                  }`}
                >
                  ES
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold cursor-pointer transition-all ${
                    language === 'en' ? 'bg-cyan-400 text-slate-950' : 'bg-white/[0.05] text-slate-300'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}