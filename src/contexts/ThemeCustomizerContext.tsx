'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ThemePreset {
  id: string;
  name: string;
  primary: string;
  hover: string;
  foreground: string;
  description: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'amber',
    name: 'Ámbar Cálido',
    primary: '#f59e0b',
    hover: '#d97706',
    foreground: '#09090b',
    description: 'Estilo enérgico y distintivo con acentos dorados.'
  },
  {
    id: 'cyan',
    name: 'Cyan Tech',
    primary: '#06b6d4',
    hover: '#0891b2',
    foreground: '#09090b',
    description: 'Estilo tecnológico moderno con tonos ciberpunk nítidos.'
  },
  {
    id: 'emerald',
    name: 'Verde Esmeralda',
    primary: '#10b981',
    hover: '#059669',
    foreground: '#ffffff',
    description: 'Estilo fresco, profesional y orientado a producto.'
  },
  {
    id: 'violet',
    name: 'Púrpura / Violeta',
    primary: '#8b5cf6',
    hover: '#7c3aed',
    foreground: '#ffffff',
    description: 'Estilo digital contemporáneo y alta ingeniería.'
  },
  {
    id: 'monochrome',
    name: 'Monocromo Editorial',
    primary: '#ffffff',
    hover: '#e4e4e7',
    foreground: '#09090b',
    description: 'Estilo sobrio minimalista blanco y negro tipo Linear / Vercel.'
  }
];

export interface ThemeSettings {
  preset_name: string;
  primary_color: string;
  primary_hover: string;
  primary_foreground: string;
  glow_enabled: boolean;
  button_style: 'solid' | 'gradient' | 'minimal';
}

const DEFAULT_SETTINGS: ThemeSettings = {
  preset_name: 'amber',
  primary_color: '#f59e0b',
  primary_hover: '#d97706',
  primary_foreground: '#09090b',
  glow_enabled: true,
  button_style: 'solid'
};

function hexToRgb(hex: string) {
  try {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    const num = parseInt(clean, 16);
    if (isNaN(num)) return { r: 245, g: 158, b: 11 };
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  } catch {
    return { r: 245, g: 158, b: 11 };
  }
}

interface ThemeCustomizerContextType {
  settings: ThemeSettings;
  updateSettings: (newSettings: Partial<ThemeSettings>) => void;
  saveSettingsToServer: (settingsToSave: ThemeSettings) => Promise<{ success: boolean; error?: string }>;
  applyPreset: (presetId: string) => void;
  isLoading: boolean;
}

const ThemeCustomizerContext = createContext<ThemeCustomizerContextType | undefined>(undefined);

export function ThemeCustomizerProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Cargar caché inmediata de localStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem('mp_theme_settings');
      if (cached) {
        const parsed = JSON.parse(cached);
        setSettings(prev => ({ ...prev, ...parsed }));
        applyCssVariables(parsed);
      }
    } catch {}
  }, []);

  // 2. Sincronizar desde la API
  useEffect(() => {
    let isMounted = true;
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/theme-settings');
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data && data.primary_color) {
            const sanitized: ThemeSettings = {
              preset_name: data.preset_name || 'amber',
              primary_color: data.primary_color || '#f59e0b',
              primary_hover: data.primary_hover || '#d97706',
              primary_foreground: data.primary_foreground || '#09090b',
              glow_enabled: data.glow_enabled !== false,
              button_style: data.button_style || 'solid'
            };
            setSettings(sanitized);
            localStorage.setItem('mp_theme_settings', JSON.stringify(sanitized));
            applyCssVariables(sanitized);
          }
        }
      } catch (err) {
        console.error('Error cargando configuración de tema:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  const applyCssVariables = (s: ThemeSettings) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const rgb = hexToRgb(s.primary_color);

    root.style.setProperty('--theme-accent', s.primary_color);
    root.style.setProperty('--theme-accent-hover', s.primary_hover);
    root.style.setProperty('--theme-accent-fg', s.primary_foreground);
    root.style.setProperty('--theme-accent-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    root.style.setProperty('--theme-accent-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`);
    root.style.setProperty('--theme-accent-subtle', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`);
    root.style.setProperty('--theme-accent-border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.30)`);
    root.style.setProperty('--theme-glow-enabled', s.glow_enabled ? '1' : '0');

    // Sincronizar --primary y --secondary para el Admin Panel y elementos con Tailwind
    root.style.setProperty('--primary', s.primary_color);
    root.style.setProperty('--primary-hover', s.primary_hover);
    root.style.setProperty('--secondary', s.primary_hover);
    root.style.setProperty('--on-primary', s.primary_foreground);
  };

  const updateSettings = (newPartial: Partial<ThemeSettings>) => {
    setSettings(prev => {
      const merged = { ...prev, ...newPartial };
      localStorage.setItem('mp_theme_settings', JSON.stringify(merged));
      applyCssVariables(merged);
      return merged;
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = THEME_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    updateSettings({
      preset_name: preset.id,
      primary_color: preset.primary,
      primary_hover: preset.hover,
      primary_foreground: preset.foreground
    });
  };

  const saveSettingsToServer = async (settingsToSave: ThemeSettings): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/theme-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsToSave)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Error al guardar configuración');
      }

      const savedData = await res.json();
      setSettings(settingsToSave);
      localStorage.setItem('mp_theme_settings', JSON.stringify(settingsToSave));
      applyCssVariables(settingsToSave);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Error de conexión' };
    }
  };

  return (
    <ThemeCustomizerContext.Provider
      value={{
        settings,
        updateSettings,
        saveSettingsToServer,
        applyPreset,
        isLoading
      }}
    >
      {children}
    </ThemeCustomizerContext.Provider>
  );
}

export function useThemeCustomizer() {
  const context = useContext(ThemeCustomizerContext);
  if (!context) {
    return {
      settings: DEFAULT_SETTINGS,
      updateSettings: () => {},
      saveSettingsToServer: async (): Promise<{ success: boolean; error?: string }> => ({ success: false, error: 'Context not found' }),
      applyPreset: () => {},
      isLoading: false
    };
  }
  return context;
}
