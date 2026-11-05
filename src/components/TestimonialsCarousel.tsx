'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  message: string;
  rating: number;
  image: string;
  is_visible: boolean;
}

export default function TestimonialsCarousel() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/testimonials')
      .then(res => res.json())
      .then(data => {
        setTestimonials(data.filter((t: Testimonial) => t.is_visible !== false));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading || testimonials.length === 0) return null;

  const prev = () => setCurrent(c => (c === 0 ? testimonials.length - 1 : c - 1));
  const next = () => setCurrent(c => (c === testimonials.length - 1 ? 0 : c + 1));

  return (
    <motion.section
      className="mb-20 sm:mb-32"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="text-center mb-10 sm:mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4 px-4 text-zinc-900 dark:text-white">
          <span className="drop-shadow-[0_0_20px_rgba(245,158,11,0.25)]">Recomendaciones</span>
        </h2>
        <div className="w-20 sm:w-24 h-1 bg-gradient-to-r from-amber-400 to-amber-600 mx-auto rounded-full"></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-0">
        <div className="overflow-hidden">
          <motion.div
            className="flex"
            animate={{ x: `-${current * 100}%` }}
            transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {testimonials.map((t) => (
              <div key={t.id} className="min-w-full px-2 sm:px-8">
                <div className="bg-white/85 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-10 text-center hover:border-amber-500/40 transition-all duration-500 shadow-xl shadow-zinc-200/50 dark:shadow-none backdrop-blur-md">
                  {t.image ? (
                    <img src={t.image} alt={t.name} className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover mx-auto mb-4 border-2 border-amber-400/40 shadow-lg shadow-amber-500/20" />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/10 mx-auto mb-4 flex items-center justify-center border-2 border-amber-400/40">
                      <span className="text-2xl sm:text-3xl font-bold text-amber-500 dark:text-amber-400">{t.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="flex justify-center gap-1.5 mb-4" aria-label={`${t.rating} de 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full ${i < t.rating ? 'bg-amber-400' : 'bg-zinc-300 dark:bg-zinc-600'}`}
                      />
                    ))}
                  </div>
                  <p className="text-zinc-700 dark:text-zinc-300 text-sm sm:text-lg leading-relaxed italic mb-6 max-w-2xl mx-auto font-normal">
                    &ldquo;{t.message}&rdquo;
                  </p>
                  <div>
                    <p className="font-heading text-zinc-900 dark:text-white font-bold text-base sm:text-lg">{t.name}</p>
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm font-mono mt-0.5">{[t.role, t.company].filter(Boolean).join(' — ')}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {testimonials.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Testimonio anterior"
              className="absolute -left-2 sm:-left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/50 transition-all z-10 shadow-lg cursor-pointer active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={next}
              aria-label="Siguiente testimonio"
              className="absolute -right-2 sm:-right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-zinc-200 dark:border-white/10 flex items-center justify-center text-zinc-700 dark:text-zinc-300 hover:text-amber-500 dark:hover:text-amber-400 hover:border-amber-500/50 transition-all z-10 shadow-lg cursor-pointer active:scale-95"
            >
              <ChevronRight size={20} />
            </button>

            <div className="flex justify-center gap-1.5 mt-6">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Ir al testimonio ${i + 1}`}
                  className="min-h-[28px] px-1 py-2 flex items-center cursor-pointer"
                >
                  <span className={`block h-2 rounded-full transition-all duration-300 ${i === current ? 'bg-amber-500 dark:bg-amber-400 w-6' : 'bg-zinc-300 dark:bg-white/20 w-2 hover:bg-amber-400/50'}`} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
}
