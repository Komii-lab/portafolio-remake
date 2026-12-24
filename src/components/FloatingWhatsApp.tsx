'use client';

import { usePathname } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export default function FloatingWhatsApp() {
  const pathname = usePathname();
  const { language } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);

  // No mostrar en el panel de administración ni en /contacto
  if (pathname.startsWith('/admin') || pathname.startsWith('/contacto')) {
    return null;
  }

  const phoneNumber = '51907326121';
  const message = language === 'es'
    ? 'Hola Marlon, vi tu portafolio web y me gustaría conversar sobre un proyecto.'
    : 'Hello Marlon, I saw your portfolio and would like to discuss a software project.';
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <aside 
      aria-label="Contacto por WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-3 pointer-events-auto"
    >
      {/* Tooltip flotante animado */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 10, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="hidden sm:flex items-center px-3.5 py-1.5 rounded-full bg-zinc-900/90 backdrop-blur-md border border-emerald-500/30 text-emerald-400 text-xs font-mono font-medium shadow-xl shadow-black/40 pointer-events-none select-none"
          >
            <span>{language === 'es' ? '¿Conversamos por WhatsApp?' : 'Chat on WhatsApp'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Botón flotante táctil (mínimo 48px para accesibilidad táctil) */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Abrir chat de WhatsApp con Marlon Pecho"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className="relative group w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-green-400 text-white flex items-center justify-center shadow-[0_10px_25px_rgba(16,185,129,0.35)] border border-emerald-400/40 cursor-pointer"
      >
        {/* Anillo de pulso sutil */}
        <span className="absolute -inset-1 rounded-full bg-emerald-500/25 animate-ping pointer-events-none" />
        
        {/* Icono oficial de WhatsApp */}
        <FaWhatsapp className="w-6 h-6 sm:w-7 sm:h-7 drop-shadow-md text-white relative z-10" />

        {/* Indicador de estado online */}
        <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-300 border-2 border-neutral-950 rounded-full z-20 shadow-sm" />
      </motion.a>
    </aside>
  );
}
