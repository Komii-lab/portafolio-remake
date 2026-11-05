'use client';

import { ThemeProvider } from '@/contexts/ThemeContext';
import { ThemeCustomizerProvider } from '@/contexts/ThemeCustomizerContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import AuthProvider from './AuthProvider';
import AnalyticsTracker from './AnalyticsTracker';
import { ReactNode } from 'react';

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <ThemeCustomizerProvider>
          <LanguageProvider>
            <AnalyticsTracker />
            {children}
          </LanguageProvider>
        </ThemeCustomizerProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}