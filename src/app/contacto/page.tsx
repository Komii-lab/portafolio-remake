'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';

export default function Contacto() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#09090b] text-foreground relative selection:bg-emerald-500/20 overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <main className="relative z-10 pt-28 sm:pt-32 pb-20 px-4 sm:px-6 w-full flex-1 flex flex-col items-center justify-center">
        <ContactForm />
      </main>

      <Footer />
    </div>
  );
}
