import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import ClientProviders from "@/components/ClientProviders";
import ParticleBackground from "@/components/ParticleBackground";
import LockoutGuard from "@/components/LockoutGuard";
import RouteLoadingBar from "@/components/RouteLoadingBar";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Marlon Pecho - Portafolio",
  description: "Portafolio profesional Marlon Pecho, Estudiante de Ingeniería de Sistemas Avanzados y Desarrollador Full-Stack.",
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
    <html lang="es" suppressHydrationWarning>
      <head />
      <body className="font-sans antialiased relative overflow-x-hidden bg-background text-foreground">
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                var theme = localStorage.getItem('theme') || 'dark';
                document.documentElement.classList.add(theme);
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
