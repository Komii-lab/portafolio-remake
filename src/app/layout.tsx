import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders";
import ParticleBackground from "@/components/ParticleBackground";
import LockoutGuard from "@/components/LockoutGuard";
import RouteLoadingBar from "@/components/RouteLoadingBar";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Marlon Pecho · Software Engineer · Cofundador de Ventify",
  description: "Construyo software que automatiza la operación de tu negocio. Ventify, Komi y plataformas a medida para pymes peruanas, de la idea al sistema en producción.",
  icons: {
    icon: '/faviconlimpio.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${plusJakartaSans.variable} ${inter.variable}`} suppressHydrationWarning>
      <head />
      <body className="font-sans antialiased relative overflow-x-hidden bg-background text-foreground">
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var theme = localStorage.getItem('theme') || 'dark';
                document.documentElement.classList.add(theme);
                var s = localStorage.getItem('mp_theme_settings');
                if (s) {
                  var p = JSON.parse(s);
                  if (p.primary_color) {
                    var hex = p.primary_color.replace('#', '');
                    if (hex.length === 3) hex = hex.split('').map(function(c) { return c + c; }).join('');
                    var num = parseInt(hex, 16);
                    var r = (num >> 16) & 255;
                    var g = (num >> 8) & 255;
                    var b = num & 255;
                    document.documentElement.style.setProperty('--theme-accent', p.primary_color);
                    document.documentElement.style.setProperty('--theme-accent-hover', p.primary_hover || p.primary_color);
                    document.documentElement.style.setProperty('--theme-accent-fg', p.primary_foreground || '#09090b');
                    document.documentElement.style.setProperty('--theme-accent-rgb', r + ', ' + g + ', ' + b);
                    document.documentElement.style.setProperty('--theme-accent-glow', 'rgba(' + r + ', ' + g + ', ' + b + ', 0.28)');
                    document.documentElement.style.setProperty('--theme-accent-subtle', 'rgba(' + r + ', ' + g + ', ' + b + ', 0.12)');
                    document.documentElement.style.setProperty('--theme-accent-border', 'rgba(' + r + ', ' + g + ', ' + b + ', 0.30)');
                    document.documentElement.style.setProperty('--theme-glow-enabled', p.glow_enabled === false ? '0' : '1');
                  }
                }
              } catch(e) {}
            })();
          `}
        </Script>
        <ClientProviders>
          <RouteLoadingBar />
          <LockoutGuard>
            {children}
          </LockoutGuard>
          <FloatingWhatsApp />
          <ParticleBackground />
        </ClientProviders>
      </body>
    </html>
  );
}
