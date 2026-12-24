'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { Mail, Linkedin, Github } from 'lucide-react';

export default function Contacto() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-emerald-500/20 overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-36 pb-20 px-4 sm:px-6 w-full flex-1 flex flex-col items-center justify-center">
        <div className="w-full max-w-[560px] mx-auto">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 text-center mb-6 sm:mb-8">
            Cuéntame qué necesitas
          </h1>

          <ContactForm />

          {/* Fila pequeña de enlaces directos debajo */}
          <nav
            aria-label="Canales directos"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="mailto:marlonpecho264@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Mail size={15} />
              <span>Correo</span>
            </a>

            <a
              href="https://www.linkedin.com/in/marlon-pecho"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Linkedin size={15} />
              <span>LinkedIn</span>
            </a>

            <a
              href="https://github.com/MP-make"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md px-1.5 py-1 transition-colors"
            >
              <Github size={15} />
              <span>GitHub</span>
            </a>
          </nav>
        </div>
      </main>

      <Footer />
    </div>
  );
}
