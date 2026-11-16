'use client';

import { useState, useEffect, useRef } from 'react';
import React from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Trash2, Edit2, Save, X, Plus, FolderOpen, MessageSquare, ExternalLink, Calendar, Tag, Sun, Moon, Upload, Image as ImageIcon, Wrench, LogOut, TrendingUp, Eye, CheckCircle2, Home, Github, Users, ChevronDown, FileText, Briefcase, GraduationCap, Menu, ShieldAlert, Pin, Building, Search, Clipboard, Filter, Check, Activity, Bell, Palette, Phone, Smartphone, DownloadCloud, QrCode, Fingerprint, BellRing, Copy } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useThemeCustomizer, THEME_PRESETS } from '@/contexts/ThemeCustomizerContext';
import { useSession, signOut } from 'next-auth/react';
import Carousel from '@/components/Carousel';
import { classifyIntrusion, LEVEL_LABEL, LEVEL_STYLE, type ThreatLevel } from '@/lib/intrusion-detection';
import { type AdminTab, tabUrl } from '@/lib/admin-tabs';
import { isAnalyticsIgnored, setAnalyticsIgnored } from '@/lib/analytics';
// Navbar removed

/**
 * Agrupación visual del sidebar. Las rutas siguen siendo /admin/<sección>,
 * así que recargar o abrir un enlace directo conserva la pestaña.
 */
const NAV_GROUPS: { label: string; ids: AdminTab[] }[] = [
  { label: 'Principal', ids: ['dashboard'] },
  { label: 'Contenido', ids: ['projects', 'pages', 'hero', 'cv'] },
  { label: 'Perfil', ids: ['skills', 'experience', 'companies', 'testimonials'] },
  { label: 'Administración', ids: ['contacts', 'theme', 'apk', 'intrusiones'] },
];

interface Project {
  id: number;
  title: string;
  description: string;
  link?: string;
  github_link?: string;
  technologies: string[];
  status: 'COMPLETADO' | 'EN DESARROLLO';
  project_type: string;
  company?: string;
  created_at: string;
  images?: { image: string }[];
  is_full_page?: boolean;
  content_structure?: any;
  featured?: boolean;
}

interface Contact {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  subject?: string | null;
  message: string;
  created_at: string;
}

function getWhatsAppHref(phone?: string | null) {
  const raw = (phone || '').replace(/\D/g, '');
  const digits = raw.startsWith('00') ? raw.slice(2) : raw;
  return digits.length >= 7 ? `https://wa.me/${digits}` : '';
}

function hasPageContent(project: Project): boolean {
  return Boolean(project.is_full_page) ||
    (Array.isArray(project.content_structure?.sections) && project.content_structure.sections.length > 0);
}

type PagePasteTarget = 'gallery' | 'landingDesktop' | 'landingMobile' | 'auth' | `role-${number}`;

interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: number;
}

interface HeroImage {
  id: number;
  image: string;
  title?: string;
  order: number;
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  message: string;
  rating: number;
  image: string;
  is_visible: boolean;
  created_at: string;
}

interface Company {
  id: number;
  name: string;
}

interface IntrusionLog {
  id: number;
  ip: string;
  user_agent: string;
  path: string;
  location: {
    country?: string;
    region?: string;
    city?: string;
    isp?: string;
    org?: string;
    as?: string;
    lat?: number;
    lon?: number;
    threat?: { level: ThreatLevel; score: number; reasons: string[] };
  } | null;
  created_at: string;
}

function getIntrusionThreat(log: IntrusionLog) {
  // Se reclasifica siempre con las reglas actuales. Así una fila vieja con
  // un path que ya no se registra (p. ej. "/dashboard") se muestra como ruido
  // y "Limpiar ruido" puede eliminarla.
  return classifyIntrusion({
    ip: log.ip,
    userAgent: log.user_agent,
    path: log.path,
    location: log.location,
  });
}

interface SiteEvent {
  event: string;
  path: string;
  day: string;
  count: number;
  updated_at: string;
}

interface SiteNotification {
  id: number;
  event: string;
  path: string;
  created_at: string;
}

const EVENT_LABELS: Record<string, string> = {
  page_view: 'Visita de página',
  whatsapp_click: 'Clic en WhatsApp',
  cv_download: 'Descarga de CV',
  contact_submit: 'Formulario de contacto',
  project_view: 'Vista de proyecto',
  email_click: 'Clic en email',
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'ahora';
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return `hace ${days} d`;
}

interface TimelineEvent {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  date: string;
  type: 'work' | 'education';
  sort_order: number;
}

function LocalFileThumbnail({
  file,
  orderNumber,
  onRemove,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  isDragOver,
}: {
  file: File;
  orderNumber?: number;
  onRemove: () => void;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isDragOver?: boolean;
}) {
  const [preview, setPreview] = useState<string>('');
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const sizeKb = Math.round(file.size / 1024);
  const sizeText = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

  return (
    <div
      draggable={Boolean(onDragStart)}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      title="Arrastra para reordenar"
      className={`relative group rounded-xl overflow-hidden border bg-black/40 aspect-video flex items-center justify-center shadow-md transition-all ${
        onDragStart ? 'cursor-grab active:cursor-grabbing' : ''
      } ${
        isDragOver
          ? 'border-primary ring-2 ring-primary scale-[1.02]'
          : 'border-emerald-500/50'
      }`}
    >
      {preview ? (
        <img src={preview} alt={file.name} className="w-full h-full object-cover pointer-events-none" />
      ) : (
        <div className="text-xs text-gray-400">Cargando...</div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/60 opacity-90 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/90 text-white shadow-sm flex items-center gap-1">
            <Check size={10} />
            Por subir
          </span>
          <div className="flex items-center gap-1">
            {orderNumber !== undefined && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/75 border border-white/25 text-white shadow-sm">
                #{orderNumber}
              </span>
            )}
            <button
              type="button"
              onClick={onRemove}
              className="w-6 h-6 rounded-md bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              title="Quitar imagen"
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] text-white font-mono truncate" title={file.name}>{file.name}</p>
          <p className="text-[10px] text-emerald-300 font-mono">{sizeText}</p>
        </div>
      </div>
    </div>
  );
}

const filePreviewMap = new WeakMap<File, string>();

const getSafeFilePreview = (file: File | Blob | null | undefined): string => {
  if (!file || typeof window === 'undefined') return '';
  if (file instanceof File && filePreviewMap.has(file)) {
    return filePreviewMap.get(file)!;
  }
  try {
    if (window.URL && typeof window.URL.createObjectURL === 'function') {
      const url = window.URL.createObjectURL(file);
      if (file instanceof File) filePreviewMap.set(file, url);
      return url;
    }
  } catch {
    // Si falla createObjectURL, retorno seguro
  }
  return '';
};

const uploadSingleFile = async (file: File): Promise<string> => {
  if (!file) return '';
  try {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: fd
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.url) return data.url;
    }
  } catch (err) {
    console.warn('Fallback local por error en /api/upload:', err);
  }

  // Fallback de cliente con FileReader: garantiza persistencia incluso si el servidor falla
  return new Promise<string>((resolve) => {
    try {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : '');
      };
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    } catch {
      resolve('');
    }
  });
};

const uploadFiles = async (files: (File | null | undefined)[]): Promise<string[]> => {
  const urls: string[] = [];
  for (const file of files) {
    if (!file) continue;
    const url = await uploadSingleFile(file);
    if (url) urls.push(url);
  }
  return urls;
};

export default function AdminPanel({ section }: { section: AdminTab }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  // State declarations
  const [projects, setProjects] = useState<Project[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [heroImages, setHeroImages] = useState<HeroImage[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [intrusionLogs, setIntrusionLogs] = useState<IntrusionLog[]>([]);
  const [siteEvents, setSiteEvents] = useState<SiteEvent[]>([]);
  const [siteNotifications, setSiteNotifications] = useState<SiteNotification[]>([]);
  const [notificationsLatestId, setNotificationsLatestId] = useState(0);
  const [notificationsUnread, setNotificationsUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTabState] = useState<AdminTab>(section);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Set<number>>(new Set());
  const [expandedIntrusion, setExpandedIntrusion] = useState<number | null>(null);
  const [intrusionFilter, setIntrusionFilter] = useState<'all' | 'threats' | 'low' | 'noise'>('all');
  const [intrusionBusy, setIntrusionBusy] = useState(false);

  // Dynamic Theme & Color Settings
  const {
    settings: themeSettings,
    updateSettings: updateThemeSettings,
    saveSettingsToServer,
    applyPreset
  } = useThemeCustomizer();
  const [themeSaving, setThemeSaving] = useState(false);
  const [themeFeedback, setThemeFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Mobile App (APK) State
  const [mobileToken, setMobileToken] = useState<string>('');
  const [copiedToken, setCopiedToken] = useState(false);
  const [testNotifLoading, setTestNotifLoading] = useState(false);
  const [testNotifFeedback, setTestNotifFeedback] = useState<string | null>(null);
  const [apkUpdatedAt, setApkUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/mobile-token')
      .then(res => res.json())
      .then(data => {
        if (data?.token) setMobileToken(data.token);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadApkTimestamp = async () => {
      try {
        const infoRes = await fetch('/downloads/mp-admin.apk.json', { cache: 'no-store' });
        if (infoRes.ok) {
          const info = await infoRes.json() as { updatedAt?: string };
          if (!cancelled && info?.updatedAt) {
            setApkUpdatedAt(info.updatedAt);
            return;
          }
        }
      } catch {
        // Si no existe el JSON, se intenta leer la cabecera del APK.
      }

      try {
        const apkRes = await fetch('/downloads/mp-admin.apk', { method: 'HEAD', cache: 'no-store' });
        const lastModified = apkRes.headers.get('last-modified');
        if (!cancelled && lastModified) setApkUpdatedAt(lastModified);
      } catch {
        // Sin metadatos disponibles; el panel simplemente omite la fecha.
      }
    };

    void loadApkTimestamp();
    return () => {
      cancelled = true;
    };
  }, []);

  const apkUpdatedLabel = (() => {
    if (!apkUpdatedAt) return null;
    const date = new Date(apkUpdatedAt);
    if (Number.isNaN(date.getTime())) return null;
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'America/Lima',
    }).format(date);
  })();

  /**
   * Cambia de pestaña y refleja la sección en la URL sin remontar el panel
   * (así no se vuelven a pedir todos los datos a Supabase ni parpadea el
   * "Cargando panel..."). Al recargar, la ruta /admin/<sección> mantiene
   * la pestaña abierta.
   */
  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    const url = tabUrl(tab);
    if (typeof window !== 'undefined' && window.location.pathname !== url) {
      window.history.replaceState(null, '', url);
    }
  };

  // Si se navega a otra sección desde fuera (link directo), sincroniza.
  useEffect(() => {
    setActiveTabState(section);
  }, [section]);

  // Cada pestaña debe abrir desde arriba. Sin esto, al cambiar de sección se
  // conserva el scroll anterior y la pantalla parece empezar a mitad de página.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash === '#actividad') return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeTab]);

  const loadNotifications = async () => {
    try {
      const res = await fetch('/api/notifications?limit=30');
      if (!res.ok) return;
      const data = await res.json();
      const incoming: SiteNotification[] = data.notifications || [];
      setSiteNotifications(incoming);
      setNotificationsLatestId((prev) => Math.max(prev, Number(data.latestId) || 0));

      let stored = 0;
      try {
        stored = Number(localStorage.getItem('admin:lastNotifId') || '0');
      } catch {}
      setNotificationsUnread(incoming.filter((item) => item.id > stored).length);
    } catch {
      // La campana nunca debe romper el panel.
    }
  };

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  const markNotificationsRead = () => {
    const latest = notificationsLatestId || siteNotifications[0]?.id || 0;
    if (latest > 0) {
      try {
        localStorage.setItem('admin:lastNotifId', String(latest));
      } catch {}
    }
    setNotificationsUnread(0);
  };

  /**
   * La campana lleva al bloque de actividad que ahora vive dentro del
   * Dashboard, y hace scroll hasta él.
   */
  const openActivity = () => {
    setActiveTab('dashboard');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `${tabUrl('dashboard')}#actividad`);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.getElementById('actividad')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      });
    }
    markNotificationsRead();
  };

  // Al entrar a /admin/dashboard#actividad, marcar notificaciones leídas.
  useEffect(() => {
    if (activeTab !== 'dashboard') return;
    if (typeof window === 'undefined' || window.location.hash !== '#actividad') return;
    markNotificationsRead();
  }, [activeTab, notificationsLatestId, siteNotifications]);

  // Scroll inicial si se abre el enlace directo con #actividad.
  useEffect(() => {
    if (activeTab !== 'dashboard') return;
    if (typeof window === 'undefined' || window.location.hash !== '#actividad') return;
    const frame = requestAnimationFrame(() => {
      document.getElementById('actividad')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeTab]);

  const toggleCard = (id: number) => {
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Testimonial form states
  const [testimonialForm, setTestimonialForm] = useState({
    name: '',
    role: '',
    company: '',
    message: '',
    rating: 5,
    image: '',
    is_visible: true
  });
  const [editingTestimonialId, setEditingTestimonialId] = useState<number | null>(null);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);

  // Timeline form states
  const [timelineForm, setTimelineForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    date: '',
    type: 'work' as 'work' | 'education',
    sort_order: 0
  });
  const [editingTimelineId, setEditingTimelineId] = useState<number | null>(null);
  const [showTimelineModal, setShowTimelineModal] = useState(false);

  // CV state
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUploading, setCvUploading] = useState(false);
  const cvUploadingRef = useRef(false);
  const cvFileInputRef = useRef<HTMLInputElement>(null);
  const [currentCvUrl, setCurrentCvUrl] = useState('/cv-marlon-pecho.pdf');
  const [cvPreviewUrl, setCvPreviewUrl] = useState('');

  useEffect(() => {
    if (!cvFile) {
      setCvPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(cvFile);
    setCvPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [cvFile]);

  const cvPreviewSrc = cvPreviewUrl || currentCvUrl;

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    link: '',
    github_link: '',
    technologies: '',
    status: 'COMPLETADO',
    project_type: 'personal' as string,
    company: '',
    is_full_page: false,
    featured: false,
    display_sections: [] as string[],
    official_logo: '',
    content_structure: {} as any,
  });
  const [officialLogoFile, setOfficialLogoFile] = useState<File | null>(null);
  const officialLogoInputRef = useRef<HTMLInputElement>(null);
  const [isCustomProjectType, setIsCustomProjectType] = useState(false);
  const [isSavingProject, setIsSavingProject] = useState(false);
  const isSavingProjectRef = useRef(false);
  const [feedbackToast, setFeedbackToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const feedbackToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [draggedGalleryItem, setDraggedGalleryItem] = useState<{ kind: 'url' | 'file'; index: number } | null>(null);
  const [dragOverGalleryItem, setDragOverGalleryItem] = useState<{ kind: 'url' | 'file'; index: number } | null>(null);
  const [isDraggingProjectImg, setIsDraggingProjectImg] = useState(false);
  const [pasteSuccessNotice, setPasteSuccessNotice] = useState<string | null>(null);
  const [pagePasteTarget, setPagePasteTarget] = useState<PagePasteTarget>('gallery');
  const projectFileInputRef = useRef<HTMLInputElement>(null);
  const pageEditorRef = useRef<HTMLDivElement>(null);

  const [deviceExcluded, setDeviceExcluded] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setAnalyticsIgnored(true);
      setDeviceExcluded(true);
    } else {
      setDeviceExcluded(isAnalyticsIgnored());
    }
  }, [session]);

  useEffect(() => {
    if (activeTab !== 'pages' || !editingId) return;
    const frame = requestAnimationFrame(() => {
      pageEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [activeTab, editingId]);

  // Filter & Search states for Projects
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [projectFilterStatus, setProjectFilterStatus] = useState<'all' | 'COMPLETADO' | 'EN DESARROLLO'>('all');
  const [projectFilterType, setProjectFilterType] = useState<string>('all');
  const [projectFilterFeatured, setProjectFilterFeatured] = useState<'all' | 'featured' | 'unfeatured'>('all');

  // Filter & Search states for Experience / Timeline
  const [timelineSearchQuery, setTimelineSearchQuery] = useState('');
  const [timelineFilterType, setTimelineFilterType] = useState<'all' | 'work' | 'education'>('all');

  const [companies, setCompanies] = useState<Company[]>([]);
  const [newCompany, setNewCompany] = useState('');

  // Section builder states
  const [landingText, setLandingText] = useState('');
  const [landingDesktopImage, setLandingDesktopImage] = useState('');
  const [landingMobileImage, setLandingMobileImage] = useState('');
  const [landingDesktopFile, setLandingDesktopFile] = useState<File | null>(null);
  const [landingMobileFile, setLandingMobileFile] = useState<File | null>(null);

  const [panelesText, setPanelesText] = useState('');
  const [panelesImages, setPanelesImages] = useState<string[]>([]);
  const [panelesNewImageUrl, setPanelesNewImageUrl] = useState('');
  const [panelesSelectedFiles, setPanelesSelectedFiles] = useState<File[]>([]);

  const [roles, setRoles] = useState([{ name: '', description: '', images: [] as string[] }]);
  const [rolesNewImageUrls, setRolesNewImageUrls] = useState<string[]>(['']);
  const [rolesSelectedFiles, setRolesSelectedFiles] = useState<File[][]>([[]]);

  const [authText, setAuthText] = useState('');
  const [authImages, setAuthImages] = useState<string[]>([]);
  const [authNewImageUrl, setAuthNewImageUrl] = useState('');
  const [authSelectedFiles, setAuthSelectedFiles] = useState<File[]>([]);

  // Skill form states
  const [skillFormData, setSkillFormData] = useState({
    name: '',
    category: '',
    proficiency: 50
  });
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [showSkillModal, setShowSkillModal] = useState(false);

  // Hero form states
  const [heroFormData, setHeroFormData] = useState({
    title: '',
    order: 0
  });
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [heroSelectedFile, setHeroSelectedFile] = useState<File | null>(null);
  const [editingHeroId, setEditingHeroId] = useState<number | null>(null);
  const [showHeroModal, setShowHeroModal] = useState(false);

  // Redirigir a login si no está autenticado
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status, router]);

  // Agrega archivos de imagen al destino seleccionado con previsualización inmediata
  const addImagesToTarget = (imageFiles: File[], targetSection: PagePasteTarget) => {
    if (!imageFiles || imageFiles.length === 0) return;

    if (targetSection === 'landingDesktop') {
      const file = imageFiles[0];
      setLandingDesktopFile(file);
      setLandingDesktopImage(getSafeFilePreview(file));
      setPasteSuccessNotice('✓ Captura Desktop asignada desde el portapapeles.');
    } else if (targetSection === 'landingMobile') {
      const file = imageFiles[0];
      setLandingMobileFile(file);
      setLandingMobileImage(getSafeFilePreview(file));
      setPasteSuccessNotice('✓ Captura Mobile asignada desde el portapapeles.');
    } else if (targetSection === 'auth') {
      setAuthSelectedFiles(prev => [...prev, ...imageFiles]);
      setPasteSuccessNotice(`✓ ${imageFiles.length} imagen(es) agregada(s) a Autenticación.`);
    } else if (targetSection.startsWith('role-')) {
      const roleIndex = Number(targetSection.replace('role-', ''));
      setRolesSelectedFiles(prev => {
        const next = [...prev];
        next[roleIndex] = [...(next[roleIndex] || []), ...imageFiles];
        return next;
      });
      setPasteSuccessNotice(`✓ ${imageFiles.length} imagen(es) agregada(s) al rol seleccionado.`);
    } else {
      setPanelesSelectedFiles(prev => [...prev, ...imageFiles]);
      setPasteSuccessNotice(`✓ ${imageFiles.length} imagen(es) agregada(s) a la Galería.`);
    }

    setTimeout(() => setPasteSuccessNotice(null), 3500);
  };

  // Agrega una URL de imagen al destino seleccionado
  const addUrlToTarget = (url: string, targetSection: PagePasteTarget) => {
    if (!url) return;
    if (targetSection === 'landingDesktop') {
      setLandingDesktopImage(url);
    } else if (targetSection === 'landingMobile') {
      setLandingMobileImage(url);
    } else if (targetSection === 'auth') {
      setAuthImages(prev => [...prev, url]);
    } else if (targetSection.startsWith('role-')) {
      const roleIndex = Number(targetSection.replace('role-', ''));
      setRoles(prev => {
        const next = [...prev];
        if (next[roleIndex]) {
          next[roleIndex] = {
            ...next[roleIndex],
            images: [...(next[roleIndex].images || []), url]
          };
        }
        return next;
      });
    } else {
      setPanelesImages(prev => [...prev, url]);
    }
    setPasteSuccessNotice('✓ Imagen agregada con éxito.');
    setTimeout(() => setPasteSuccessNotice(null), 3500);
  };

  // Procesa un DataTransfer del portapapeles o de drag & drop
  const handleClipboardData = (clipboardData: DataTransfer, targetOverride?: PagePasteTarget): boolean => {
    try {
      const target = targetOverride || pagePasteTarget;
      const imageFiles: File[] = [];

      if (clipboardData.items) {
        for (let i = 0; i < clipboardData.items.length; i++) {
          const item = clipboardData.items[i];
          if (item.type?.startsWith('image/')) {
            const blob = item.getAsFile();
            if (blob) {
              const ext = blob.type.split('/')[1] || 'png';
              let fileObj: File;
              try {
                fileObj = new File([blob], `pegado_${Date.now()}_${i + 1}.${ext}`, { type: blob.type });
              } catch {
                fileObj = Object.assign(blob, {
                  name: `pegado_${Date.now()}_${i + 1}.${ext}`,
                  lastModified: Date.now()
                }) as unknown as File;
              }
              imageFiles.push(fileObj);
            }
          }
        }
      } else if (clipboardData.files && clipboardData.files.length > 0) {
        for (let i = 0; i < clipboardData.files.length; i++) {
          const file = clipboardData.files[i];
          if (file.type?.startsWith('image/')) {
            imageFiles.push(file);
          }
        }
      }

      if (imageFiles.length > 0) {
        addImagesToTarget(imageFiles, target);
        return true;
      }

      const text = clipboardData.getData('text')?.trim();
      if (text) {
        const looksLikeImage = text.startsWith('data:image/') ||
          ((text.startsWith('http://') || text.startsWith('https://')) &&
          (Boolean(text.match(/\.(jpeg|jpg|gif|png|webp|svg|bmp)($|\?)/i)) || text.includes('/storage/') || text.includes('supabase')));
        if (looksLikeImage) {
          addUrlToTarget(text, target);
          return true;
        }
      }

      return false;
    } catch (err) {
      console.warn('Error en handleClipboardData:', err);
      return false;
    }
  };

  const handlePasteIntoPages = (e: React.ClipboardEvent<HTMLDivElement>) => {
    try {
      const handled = handleClipboardData(e.clipboardData);
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    } catch {}
  };

  // Botón manual de portapapeles para móvil, APK y escritorio
  const handlePasteButtonClick = async (targetOverride?: PagePasteTarget) => {
    const target = targetOverride || pagePasteTarget;
    setPagePasteTarget(target);

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.read) {
        const items = await navigator.clipboard.read();
        const imageFiles: File[] = [];
        for (const item of items) {
          const imageType = item.types.find(t => t.startsWith('image/'));
          if (imageType) {
            const blob = await item.getType(imageType);
            const ext = imageType.split('/')[1] || 'png';
            let fileObj: File;
            try {
              fileObj = new File([blob], `portapapeles_${Date.now()}.${ext}`, { type: imageType });
            } catch {
              fileObj = Object.assign(blob, {
                name: `portapapeles_${Date.now()}.${ext}`,
                lastModified: Date.now()
              }) as unknown as File;
            }
            imageFiles.push(fileObj);
          }
        }
        if (imageFiles.length > 0) {
          addImagesToTarget(imageFiles, target);
          return;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText())?.trim();
        if (text && (text.startsWith('http') || text.startsWith('data:image/'))) {
          addUrlToTarget(text, target);
          return;
        }
      }

      setPasteSuccessNotice('Listo para pegar. Presiona Ctrl+V o copia una imagen primero.');
      setTimeout(() => setPasteSuccessNotice(null), 3000);
    } catch {
      setPasteSuccessNotice('Presiona Ctrl+V en tu teclado para pegar la imagen copiada.');
      setTimeout(() => setPasteSuccessNotice(null), 3000);
    }
  };

  // Escucha global de Ctrl+V en toda la ventana cuando se está en la pestaña Páginas
  // (Declarado arriba para respetar las reglas de hooks de React y evitar error #310)
  useEffect(() => {
    if (activeTab !== 'pages' || !editingId) return;

    const onWindowPaste = (e: ClipboardEvent) => {
      const clipboardData = e.clipboardData;
      if (!clipboardData) return;

      const hasImages = Array.from(clipboardData.items || []).some(
        it => it.type && it.type.startsWith('image/')
      ) || Array.from(clipboardData.files || []).some(
        f => f.type && f.type.startsWith('image/')
      );

      if (hasImages) {
        e.preventDefault();
        e.stopPropagation();
        handleClipboardData(clipboardData);
        return;
      }

      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
      if (!isInput) {
        const handled = handleClipboardData(clipboardData);
        if (handled) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    window.addEventListener('paste', onWindowPaste, true);
    return () => window.removeEventListener('paste', onWindowPaste, true);
  }, [activeTab, editingId, pagePasteTarget]);

  // Load data function (parallel + silent background refresh by default)
  const loadData = async (silent = true) => {
    if (!silent) {
      setLoading(true);
    }

    const [
      projectsRes,
      skillsRes,
      heroRes,
      contactsRes,
      companiesRes,
      testimonialsRes,
      timelineRes,
      cvRes,
      intrusionRes,
      analyticsRes,
    ] = await Promise.allSettled([
      (async () => {
        let projectsList: Project[] = [];
        try {
          const res = await fetch('/api/projects');
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json?.data)) projectsList = json.data;
          }
        } catch {}
        if (projectsList.length === 0) {
          try {
            const { data } = await supabase
              .from('portfolio_project')
              .select('*')
              .order('created_at', { ascending: false });
            if (data) projectsList = data;
          } catch {}
        }
        return projectsList;
      })(),
      (async () => {
        let skillsList: Skill[] = [];
        try {
          const res = await fetch('/api/skills');
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json)) skillsList = json;
          }
        } catch {}
        if (skillsList.length === 0) {
          try {
            const { data } = await supabase
              .from('portfolio_skill')
              .select('*')
              .order('category', { ascending: true });
            if (data) skillsList = data;
          } catch {}
        }
        return skillsList;
      })(),
      (async () => {
        let heroList: HeroImage[] = [];
        try {
          const res = await fetch('/api/hero-images');
          if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json)) heroList = json;
          }
        } catch {}
        if (heroList.length === 0) {
          try {
            const { data } = await supabase
              .from('portfolio_heroimage')
              .select('*')
              .order('order', { ascending: true });
            if (data) heroList = data;
          } catch {}
        }
        return heroList;
      })(),
      fetch('/api/contact').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/companies').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/testimonials').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/timeline').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/cv').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/admin/intrusion-log?limit=100').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/analytics?days=30').then((r) => (r.ok ? r.json() : null)),
    ]);

    if (projectsRes.status === 'fulfilled') setProjects(projectsRes.value);
    if (skillsRes.status === 'fulfilled') setSkills(skillsRes.value);
    if (heroRes.status === 'fulfilled') setHeroImages(heroRes.value);
    if (contactsRes.status === 'fulfilled' && contactsRes.value) setContacts(contactsRes.value);
    if (companiesRes.status === 'fulfilled' && companiesRes.value) setCompanies(companiesRes.value);
    if (testimonialsRes.status === 'fulfilled' && testimonialsRes.value) setTestimonials(testimonialsRes.value);
    if (timelineRes.status === 'fulfilled' && timelineRes.value) setTimelineEvents(timelineRes.value);
    if (cvRes.status === 'fulfilled' && cvRes.value?.url) setCurrentCvUrl(cvRes.value.url);
    if (intrusionRes.status === 'fulfilled' && intrusionRes.value) setIntrusionLogs(intrusionRes.value);
    if (analyticsRes.status === 'fulfilled' && analyticsRes.value) setSiteEvents(analyticsRes.value.events || []);

    if (!silent) {
      setLoading(false);
    }
  };

  // Load data on initial mount
  useEffect(() => {
    loadData(false);
  }, []);

  const reloadIntrusionLogs = async () => {
    const res = await fetch('/api/admin/intrusion-log?limit=100');
    if (res.ok) {
      setIntrusionLogs(await res.json());
    }
  };

  const purgeIntrusionLogs = async (mode: 'old' | 'noise' | 'all') => {
    const labels: Record<typeof mode, string> = {
      old: 'los registros con más de 90 días',
      noise: 'los registros clasificados como ruido (bots, monitores, IPs locales)',
      all: 'TODOS los registros de intrusiones',
    };

    if (!window.confirm(`¿Borrar ${labels[mode]}? Esta acción no se puede deshacer.`)) return;

    setIntrusionBusy(true);
    try {
      const res = await fetch(`/api/admin/intrusion-log?mode=${mode}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('delete-failed');
      await reloadIntrusionLogs();
      window.alert('Limpieza completada.');
    } catch {
      window.alert('No se pudieron borrar los registros. Intenta de nuevo.');
    } finally {
      setIntrusionBusy(false);
    }
  };

  // Mostrar loading mientras verifica la sesión
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f1419] via-[#1a1f2e] to-[#0f1419] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary mb-4"></div>
          <p className="text-white text-xl font-semibold">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, no mostrar nada (ya se redirigió)
  if (!session) {
    return null;
  }

  const showFeedbackToast = (type: 'success' | 'error', message: string) => {
    if (feedbackToastTimerRef.current) {
      clearTimeout(feedbackToastTimerRef.current);
    }
    setFeedbackToast({ type, message });
    feedbackToastTimerRef.current = setTimeout(() => {
      setFeedbackToast(null);
    }, 4500);
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    e?.preventDefault?.();
    if (isSavingProjectRef.current) return;

    isSavingProjectRef.current = true;
    setIsSavingProject(true);
    const wasEditing = Boolean(editingId);

    const techArray = (formData.technologies || '').trim() 
      ? (formData.technologies || '').split(',').map(t => t.trim()).filter(t => t.length > 0)
      : [];
    
    try {
      const uploadedUrls: string[] = [];
      
      if (selectedFiles.length > 0) {
        const uploaded = await uploadFiles(selectedFiles);
        uploadedUrls.push(...uploaded);
      }
      
      const allImageUrls = [...imageUrls, ...uploadedUrls];
      let projectId = editingId;

      const isPage = activeTab === 'pages' || Boolean(formData.is_full_page);
      let contentStructure = formData.content_structure;

      if (isPage) {
        // Subida resiliente de capturas de secciones: nunca aborta el guardado
        let landingDesktopUrl = landingDesktopImage;
        let landingMobileUrl = landingMobileImage;
        if (landingDesktopFile) {
          const uploaded = await uploadFiles([landingDesktopFile]);
          if (uploaded[0]) landingDesktopUrl = uploaded[0];
        }
        if (landingMobileFile) {
          const uploaded = await uploadFiles([landingMobileFile]);
          if (uploaded[0]) landingMobileUrl = uploaded[0];
        }

        const panelesUploaded = await uploadFiles(panelesSelectedFiles);
        const panelesAllImages = [...panelesImages, ...panelesUploaded];

        const authUploaded = await uploadFiles(authSelectedFiles);
        const authAllImages = [...authImages, ...authUploaded];

        // Roles con mapeo seguro para evitar que undefined rompa el spread
        const rolesWithImages = await Promise.all(roles.map(async (role, index) => {
          const roleFiles = rolesSelectedFiles[index] || [];
          const uploaded = await uploadFiles(roleFiles);
          return {
            name: role?.name || `Rol ${index + 1}`,
            description: role?.description || '',
            images: [...(role?.images || []), ...uploaded]
          };
        }));
        const validRoles = rolesWithImages.filter(Boolean);

        // Construir la estructura de la página
        contentStructure = {
          ...(contentStructure || {}),
          sections: [
            { type: 'landing', text: landingText, desktopImage: landingDesktopUrl, mobileImage: landingMobileUrl },
            { type: 'paneles', text: panelesText, images: panelesAllImages },
            { type: 'roles', roles: validRoles },
            { type: 'auth', text: authText, images: authAllImages }
          ]
        };
      }

      let officialLogoUrl = (formData.official_logo || '').trim();
      if (officialLogoFile) {
        const uploadedLogo = await uploadFiles([officialLogoFile]);
        if (uploadedLogo[0]) officialLogoUrl = uploadedLogo[0];
      }

      contentStructure = {
        ...(contentStructure || {}),
        display_sections: formData.display_sections,
        ...(officialLogoUrl ? { official_logo: officialLogoUrl } : { official_logo: null }),
      };

      const normalizedProjectType = formData.project_type.trim() || 'personal';
      if (editingId) {
        const response = await fetch('/api/projects', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editingId,
            title: formData.title,
            description: formData.description,
            link: formData.link || null,
            github_link: formData.github_link || null,
            technologies: techArray,
            status: formData.status,
            project_type: normalizedProjectType,
            company: normalizedProjectType === 'company' ? formData.company : null,
            is_full_page: isPage,
            featured: formData.featured,
            content_structure: contentStructure
          })
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update project');
        }
      } else {
        const response = await fetch('/api/projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            link: formData.link || null,
            github_link: formData.github_link || null,
            technologies: techArray,
            status: formData.status,
            project_type: normalizedProjectType,
            company: normalizedProjectType === 'company' ? formData.company : null,
            is_full_page: isPage,
            featured: formData.featured,
            content_structure: contentStructure,
            created_at: new Date().toISOString()
          })
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create project');
        }
        const { data } = await response.json();
        projectId = data[0].id;
      }

      if (allImageUrls.length > 0 && projectId) {
        if (editingId) {
          const response = await fetch(`/api/project-images?project_id=${editingId}`, { method: 'DELETE' });
          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to delete images');
          }
        }

        const imageData = allImageUrls.map(url => ({
          project_id: projectId,
          image: url
        }));

        const response = await fetch('/api/project-images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ images: imageData })
        });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to insert images');
        }
      }

      setFormData({ title: '', description: '', link: '', github_link: '', technologies: '', status: 'COMPLETADO', project_type: 'personal', company: '', is_full_page: false, featured: false, display_sections: [], official_logo: '', content_structure: {} });
      setOfficialLogoFile(null);
      setIsCustomProjectType(false);
      setImageUrls([]);
      setSelectedFiles([]);
      setEditingId(null);
      setShowModal(false);
      // Reset section states
      setLandingText('');
      setLandingDesktopImage('');
      setLandingMobileImage('');
      setLandingDesktopFile(null);
      setLandingMobileFile(null);
      setPanelesText('');
      setPanelesImages([]);
      setPanelesNewImageUrl('');
      setPanelesSelectedFiles([]);
      setRoles([{ name: '', description: '', images: [] }]);
      setRolesNewImageUrls(['']);
      setRolesSelectedFiles([[]]);
      setAuthText('');
      setAuthImages([]);
      setAuthNewImageUrl('');
      setAuthSelectedFiles([]);
      void loadData(true);
      
      showFeedbackToast('success', wasEditing ? 'Proyecto actualizado exitosamente.' : 'Proyecto creado exitosamente.');
    } catch (error) {
      console.error('Error saving project:', error);
      if (error instanceof Error) {
        console.error('Error message:', error.message);
      }
      console.error('Full error object:', JSON.stringify(error, null, 2));
      const errMsg = error instanceof Error ? error.message : 'Error al guardar el proyecto.';
      showFeedbackToast('error', `Error al guardar el proyecto: ${errMsg}`);
    } finally {
      isSavingProjectRef.current = false;
      setIsSavingProject(false);
    }
  };

  const handleEdit = async (project: Project) => {
    const normalizeStatus = (s: string) => {
      if (s === 'COMPLETADO' || s === 'EN DESARROLLO') return s;
      if (s === 'completed') return 'COMPLETADO';
      if (s === 'in-progress' || s === 'in_progress') return 'EN DESARROLLO';
      return 'EN DESARROLLO';
    };
    const isPage = hasPageContent(project);
    setFormData({
      title: project.title,
      description: project.description,
      link: project.link || '',
      github_link: project.github_link || '',
      technologies: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      status: normalizeStatus(project.status),
      project_type: project.project_type || 'personal',
      company: project.company || '',
      is_full_page: isPage,
      featured: project.featured || false,
      display_sections: Array.isArray(project.content_structure?.display_sections) ? project.content_structure.display_sections : [],
      official_logo: project.content_structure?.official_logo || '',
      content_structure: project.content_structure || {}
    });
    setOfficialLogoFile(null);
    setIsCustomProjectType(false);
    setEditingId(project.id);
    setShowModal(true);

    try {
      const res = await fetch(`/api/project-images?project_id=${project.id}`);
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.data) && json.data.length > 0) {
          setImageUrls(json.data.map((img: any) => img.image));
        } else {
          setImageUrls([]);
        }
      } else {
        throw new Error('api-failed');
      }
    } catch {
      const { data: images } = await supabase
        .from('portfolio_projectimage')
        .select('image')
        .eq('project_id', project.id);
      
      if (images) {
        setImageUrls(images.map(img => img.image));
      }
    }

    // Populate section states if the project has page content
    if (isPage && project.content_structure?.sections) {
      const sections = project.content_structure.sections;
      const landing = sections.find((s: any) => s.type === 'landing');
      if (landing) {
        setLandingText(landing.text || '');
        setLandingDesktopImage(landing.desktopImage || '');
        setLandingMobileImage(landing.mobileImage || '');
      }
      const paneles = sections.find((s: any) => s.type === 'paneles');
      if (paneles) {
        setPanelesText(paneles.text || '');
        setPanelesImages(paneles.images || []);
      }
      const rolesSection = sections.find((s: any) => s.type === 'roles');
      if (rolesSection) {
        setRoles(rolesSection.roles || [{ name: '', description: '', images: [] }]);
        setRolesNewImageUrls(new Array((rolesSection.roles || [{ name: '', description: '', images: [] }]).length).fill(''));
        setRolesSelectedFiles(new Array((rolesSection.roles || [{ name: '', description: '', images: [] }]).length).fill([]));
      }
      const auth = sections.find((s: any) => s.type === 'auth');
      if (auth) {
        setAuthText(auth.text || '');
        setAuthImages(auth.images || []);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('¿Estás seguro de eliminar este proyecto?')) {
      const response = await fetch(`/api/projects?id=${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errorData = await response.json();
        alert('Error deleting project: ' + (errorData.error || 'Unknown error'));
        return;
      }
      loadData();
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    const nextFeatured = !project.featured;
    const currentFeaturedCount = projects.filter(p => p.featured && p.id !== project.id).length;
    if (nextFeatured && currentFeaturedCount >= 3) {
      alert('Solo puedes seleccionar hasta 3 proyectos destacados en la portada. Desmarca uno primero.');
      return;
    }

    // Optimistic UI update
    setProjects(prev => prev.map(p => p.id === project.id ? { ...p, featured: nextFeatured } : p));

    try {
      const response = await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: project.id, featured: nextFeatured })
      });
      if (!response.ok) {
        const errorData = await response.json();
        // Revert
        setProjects(prev => prev.map(p => p.id === project.id ? { ...p, featured: project.featured } : p));
        alert(errorData.error || 'Error al actualizar proyecto destacado');
      }
    } catch (err) {
      // Revert
      setProjects(prev => prev.map(p => p.id === project.id ? { ...p, featured: project.featured } : p));
      alert('Error de conexión al actualizar proyecto');
    }
  };

  const handleDeleteContact = async (id: number) => {
    if (confirm('¿Estás seguro de eliminar este mensaje?')) {
      const response = await fetch(`/api/contact?id=${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errorData = await response.json();
        alert('Error deleting contact: ' + (errorData.error || 'Unknown error'));
        return;
      }
      loadData();
    }
  };

  const handleLogout = async () => {
    if (confirm('¿Estás seguro de cerrar sesión?')) {
      await signOut({ redirect: true, callbackUrl: '/' });
    }
  };

  const addImageUrl = () => {
    if (newImageUrl.trim()) {
      setImageUrls(prev => [...prev, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  const removeImageUrl = (index: number) => {
    setImageUrls(prev => prev.filter((_, i) => i !== index));
  };

  // Append new files without overwriting existing selections
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const incoming = Array.from(e.target.files);
      setSelectedFiles(prev => [...prev, ...incoming]);
      setPasteSuccessNotice(`¡${incoming.length} imagen(es) agregada(s) a la cola!`);
      setTimeout(() => setPasteSuccessNotice(null), 3000);
      e.target.value = '';
    }
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Clipboard Paste handler (Ctrl+V) anywhere inside project modal or drop area
  const handlePasteIntoProject = (e: React.ClipboardEvent | ClipboardEvent) => {
    const clipboardData = (e as React.ClipboardEvent).clipboardData || (e as ClipboardEvent).clipboardData;
    if (!clipboardData) return;

    const target = e.target as HTMLElement;
    const isStandardTextInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') && !target.getAttribute('placeholder')?.includes('ejemplo.com');

    let pastedImagesCount = 0;
    const items = clipboardData.items;

    if (items) {
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type && item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) {
            pastedImagesCount++;
            const ext = blob.type.split('/')[1] || 'png';
            const newFile = new File(
              [blob],
              `captura_${Date.now()}_${i + 1}.${ext}`,
              { type: blob.type }
            );
            setSelectedFiles(prev => [...prev, newFile]);
          }
        }
      }
    }

    if (pastedImagesCount > 0) {
      e.preventDefault();
      setPasteSuccessNotice(`¡Se pegó ${pastedImagesCount} imagen(es) desde el portapapeles!`);
      setTimeout(() => setPasteSuccessNotice(null), 3500);
      return;
    }

    // Check if pasted plain text is an image URL (when not typing regular text)
    if (!isStandardTextInput) {
      const text = clipboardData.getData('text');
      if (text && (text.startsWith('http://') || text.startsWith('https://') || text.startsWith('data:image/'))) {
        const trimmed = text.trim();
        if (trimmed.match(/\.(jpeg|jpg|gif|png|webp|svg|bmp)($|\?)/i) || trimmed.includes('/storage/') || trimmed.startsWith('data:image/')) {
          e.preventDefault();
          setImageUrls(prev => [...prev, trimmed]);
          setPasteSuccessNotice('¡Enlace de imagen pegado a la galería!');
          setTimeout(() => setPasteSuccessNotice(null), 3500);
        }
      }
    }
  };

  // Button to explicitly paste from clipboard
  const handlePasteFromClipboardBtn = async () => {
    try {
      if (!navigator.clipboard) {
        alert('Presiona Ctrl+V o Cmd+V para pegar directamente.');
        return;
      }
      if (navigator.clipboard.read) {
        try {
          const items = await navigator.clipboard.read();
          let pasted = 0;
          for (const item of items) {
            for (const type of item.types) {
              if (type.startsWith('image/')) {
                const blob = await item.getType(type);
                const ext = type.split('/')[1] || 'png';
                const newFile = new File([blob], `portapapeles_${Date.now()}.${ext}`, { type });
                setSelectedFiles(prev => [...prev, newFile]);
                pasted++;
              }
            }
          }
          if (pasted > 0) {
            setPasteSuccessNotice(`¡Se pegaron ${pasted} imagen(es) del portapapeles!`);
            setTimeout(() => setPasteSuccessNotice(null), 3500);
            return;
          }
        } catch {
          // Fall back to readText
        }
      }

      const text = await navigator.clipboard.readText();
      if (text && (text.startsWith('http://') || text.startsWith('https://') || text.startsWith('data:image/'))) {
        setImageUrls(prev => [...prev, text.trim()]);
        setPasteSuccessNotice('¡Enlace de imagen pegado a la galería!');
        setTimeout(() => setPasteSuccessNotice(null), 3500);
      } else {
        alert('Copia una imagen de cualquier web o haz una captura de pantalla y presiona Ctrl+V.');
      }
    } catch {
      alert('Presiona Ctrl+V (o Cmd+V) para pegar la imagen copiada en este modal.');
    }
  };

  const customProjectTypes = Array.from(
    new Set(
      projects
        .map((p) => p.project_type)
        .filter((t): t is string => Boolean(t) && t !== 'personal' && t !== 'company')
    )
  );

  // Filtros del listado de proyectos (cálculo simple: no usar hooks aquí,
  // porque este punto se ejecuta después de returns condicionales).
  const filteredProjects = projects.filter(project => {
    if (projectSearchQuery.trim()) {
      const q = projectSearchQuery.toLowerCase();
      const matchTitle = project.title?.toLowerCase().includes(q);
      const matchDesc = project.description?.toLowerCase().includes(q);
      const matchCompany = project.company?.toLowerCase().includes(q);
      const matchTech = Array.isArray(project.technologies) && project.technologies.some(t => t.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchCompany && !matchTech) return false;
    }
    if (projectFilterStatus !== 'all' && project.status !== projectFilterStatus) {
      return false;
    }
    if (projectFilterType !== 'all' && project.project_type !== projectFilterType) {
      return false;
    }
    if (projectFilterFeatured === 'featured' && !project.featured) return false;
    if (projectFilterFeatured === 'unfeatured' && project.featured) return false;
    return true;
  });

  // Filtros de la línea de tiempo (sin hooks por la misma razón).
  const filteredTimelineEvents = timelineEvents.filter(event => {
    if (timelineSearchQuery.trim()) {
      const q = timelineSearchQuery.toLowerCase();
      const matchTitle = event.title?.toLowerCase().includes(q);
      const matchSubtitle = event.subtitle?.toLowerCase().includes(q);
      const matchDesc = event.description?.toLowerCase().includes(q);
      const matchDate = event.date?.toLowerCase().includes(q);
      if (!matchTitle && !matchSubtitle && !matchDesc && !matchDate) return false;
    }
    if (timelineFilterType !== 'all' && event.type !== timelineFilterType) {
      return false;
    }
    return true;
  });

  const handleSkillSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const method = editingSkillId ? 'PUT' : 'POST';
      const body = editingSkillId ? { id: editingSkillId, ...skillFormData } : skillFormData;
      const response = await fetch('/api/skills', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save skill');
      }

      setSkillFormData({ name: '', category: '', proficiency: 75 });
      setEditingSkillId(null);
      setShowSkillModal(false);
      loadData();
    } catch (error) {
      alert('Error al guardar la habilidad.');
    }
  };

  const handleEditSkill = (skill: Skill) => {
    setSkillFormData({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency
    });
    setEditingSkillId(skill.id);
    setShowSkillModal(true);
  };

  const handleDeleteSkill = async (id: number) => {
    if (confirm('¿Estás seguro de eliminar esta habilidad?')) {
      const response = await fetch(`/api/skills?id=${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errorData = await response.json();
        alert('Error deleting skill: ' + (errorData.error || 'Unknown error'));
        return;
      }
      loadData();
    }
  };

  // Hero Image handlers
  const handleHeroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      let imageUrl = heroImageUrl;
      
      // Upload file if selected
      if (heroSelectedFile) {
        const uploadedUrl = await uploadSingleFile(heroSelectedFile);
        if (!uploadedUrl) {
          alert('Error al procesar la imagen.');
          return;
        }
        imageUrl = uploadedUrl;
      }
      
      if (!imageUrl) {
        alert('Por favor selecciona una imagen o ingresa una URL');
        return;
      }

      const heroRes = await fetch('/api/hero-images', {
        method: editingHeroId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingHeroId,
          image: imageUrl,
          title: heroFormData.title || null,
          order: heroFormData.order,
        }),
      });

      if (!heroRes.ok) {
        const errorData = await heroRes.json().catch(() => ({}));
        alert('Error al guardar la imagen: ' + (errorData.error || 'Error desconocido'));
        return;
      }

      setHeroFormData({ title: '', order: 0 });
      setHeroImageUrl('');
      setHeroSelectedFile(null);
      setEditingHeroId(null);
      setShowHeroModal(false);
      loadData();
      
      alert('Imagen del Hero guardada exitosamente.');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar la imagen.');
    }
  };

  const handleNewHero = () => {
    setHeroFormData({ title: '', order: heroImages.length + 1 });
    setHeroImageUrl('');
    setHeroSelectedFile(null);
    setEditingHeroId(null);
    setShowHeroModal(true);
  };

  const handleEditHero = (heroImage: HeroImage) => {
    setHeroFormData({
      title: heroImage.title || '',
      order: heroImage.order
    });
    setHeroImageUrl(heroImage.image);
    setHeroSelectedFile(null);
    setEditingHeroId(heroImage.id);
    setShowHeroModal(true);
  };

  const handleDeleteHero = async (id: number) => {
    if (confirm('¿Estás seguro de eliminar esta imagen del Hero?')) {
      const res = await fetch(`/api/hero-images?id=${id}`, { method: 'DELETE' });
      if (!res.ok) {
        alert('No se pudo eliminar la imagen.');
        return;
      }
      loadData();
    }
  };

  const handleHeroFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHeroSelectedFile(e.target.files[0]);
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-[#0a0e1a] via-[#0f1419] to-[#0f1419]' : 'bg-gradient-to-br from-blue-50/40 via-white to-blue-50/20'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="relative">
            <div className="inline-block animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-primary"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <FolderOpen className="text-primary animate-pulse" size={32} />
            </div>
          </div>
          <p className={`text-xl font-semibold mt-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Cargando panel...</p>
        </div>
      </div>
    );
  }

  // Clasificación de intrusiones (las filas nuevas ya traen el veredicto guardado;
  // las antiguas se reclasifican al vuelo).
  const intrusionCounts = intrusionLogs.reduce(
    (acc, log) => {
      const level = getIntrusionThreat(log).level;
      acc[level] += 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0, ignore: 0 } as Record<ThreatLevel, number>
  );
  const intrusionThreats = intrusionCounts.critical + intrusionCounts.high + intrusionCounts.medium;
  const intrusionView = intrusionLogs.filter((log) => {
    if (intrusionFilter === 'all') return true;
    const level = getIntrusionThreat(log).level;
    if (intrusionFilter === 'threats') return level === 'critical' || level === 'high' || level === 'medium';
    if (intrusionFilter === 'low') return level === 'low';
    return level === 'ignore';
  });

  // Actividad (eventos clave agregados por día)
  const todayIso = new Date().toISOString().slice(0, 10);
  const weekAgoIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const activityTotal = siteEvents.reduce((sum, item) => sum + item.count, 0);
  const activityToday = siteEvents
    .filter((item) => item.day === todayIso)
    .reduce((sum, item) => sum + item.count, 0);
  const activityWeek = siteEvents
    .filter((item) => item.day >= weekAgoIso)
    .reduce((sum, item) => sum + item.count, 0);

  const activityByEvent = Object.entries(
    siteEvents.reduce<Record<string, number>>((acc, item) => {
      acc[item.event] = (acc[item.event] || 0) + item.count;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const activityByPath = Object.entries(
    siteEvents.reduce<Record<string, number>>((acc, item) => {
      acc[item.path] = (acc[item.path] || 0) + item.count;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const visitsToday = siteEvents
    .filter((item) => item.event === 'page_view' && item.day === todayIso)
    .reduce((sum, item) => sum + item.count, 0);
  const keyEventsToday = Math.max(activityToday - visitsToday, 0);

  // Sidebar nav items
  const navItems = [
    { id: 'dashboard', icon: TrendingUp, label: 'Dashboard', count: activityToday },
    { id: 'projects', icon: FolderOpen, label: 'Proyectos', count: projects.length },
    { id: 'pages', icon: FileText, label: 'Páginas', count: projects.filter(hasPageContent).length },
    { id: 'contacts', icon: MessageSquare, label: 'Mensajes', count: contacts.length },
    { id: 'skills', icon: Wrench, label: 'Habilidades', count: skills.length },
    { id: 'hero', icon: Home, label: 'Hero', count: heroImages.length },
    { id: 'experience', icon: Calendar, label: 'Experiencia', count: timelineEvents.length },
    { id: 'companies', icon: Users, label: 'Empresas', count: companies.length },
    { id: 'testimonials', icon: MessageSquare, label: 'Recomendaciones', count: testimonials.length },
    { id: 'cv', icon: FileText, label: 'CV', count: 1 },
    { id: 'intrusiones', icon: ShieldAlert, label: 'Intrusiones', count: intrusionThreats },
    { id: 'theme', icon: Palette, label: 'Colores y Tema', count: 0 },
    { id: 'apk', icon: Smartphone, label: 'App Móvil (APK)', count: 0 },
  ] as const;

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gradient-to-br from-[#0a0e1a] via-[#0f1419] to-[#1a1f2e]' : 'bg-gradient-to-br from-blue-50/40 via-white to-blue-50/20'}`}>
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      {/* Global Feedback Toast */}
      {feedbackToast && (
        <div className="fixed top-4 right-4 z-[80] max-w-md w-[calc(100%-2rem)] sm:w-auto animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl backdrop-blur-md text-sm font-semibold ${
              feedbackToast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
                : 'bg-red-950/90 border-red-500/40 text-red-200'
            }`}
          >
            {feedbackToast.type === 'success' ? (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            ) : (
              <X size={18} className="text-red-400 shrink-0" />
            )}
            <span className="flex-1">{feedbackToast.message}</span>
            <button
              type="button"
              onClick={() => setFeedbackToast(null)}
              className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Cerrar notificación"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-72 transform transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 flex flex-col ${
          theme === 'dark' ? 'bg-[#0f1419] border-r border-primary/20' : 'bg-white border-r border-blue-100'
        } shadow-2xl`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-color">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div
                className="absolute inset-0 rounded-2xl blur-xl opacity-40 animate-pulse"
                style={{ backgroundColor: themeSettings.primary_color }}
              ></div>
              <div
                className="relative w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-colors"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 16px ${themeSettings.primary_color}40`
                }}
              >
                <FolderOpen size={24} />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold transition-colors" style={{ color: themeSettings.primary_color }}>Panel</h1>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{session?.user?.name || 'Admin'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                openActivity();
                setSidebarOpen(false);
              }}
              className={`relative p-2 rounded-lg transition-colors ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-blue-50'}`}
              aria-label="Notificaciones"
              title="Notificaciones"
            >
              <Bell size={19} className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
              {notificationsUnread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {notificationsUnread > 99 ? '99+' : notificationsUnread}
                </span>
              )}
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X size={20} className="text-gray-400" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 no-scrollbar">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="pb-2">
              <p className={`px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-wider ${
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              }`}>
                {group.label}
              </p>
              <div className="space-y-1">
                {group.ids.map((id) => {
                  const item = navItems.find((navItem) => navItem.id === id);
                  if (!item) return null;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      style={activeTab === item.id ? {
                        backgroundColor: themeSettings.primary_color,
                        color: themeSettings.primary_foreground,
                        boxShadow: `0 4px 18px -2px ${themeSettings.primary_color}45`
                      } : {}}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                        activeTab === item.id
                          ? 'font-bold'
                          : `${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-gray-900 hover:bg-blue-50'}`
                      }`}
                    >
                      <item.icon size={20} />
                      <span className="flex-1 text-left text-sm">{item.label}</span>
                      <span
                        style={activeTab === item.id ? {
                          backgroundColor: 'rgba(0, 0, 0, 0.16)',
                          color: themeSettings.primary_foreground
                        } : {
                          backgroundColor: `${themeSettings.primary_color}1a`,
                          color: themeSettings.primary_color
                        }}
                        className="px-2 py-0.5 rounded-full text-xs font-bold font-mono transition-colors"
                      >
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className={`p-4 border-t ${theme === 'dark' ? 'border-primary/20' : 'border-blue-100'} space-y-2`}>
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
              theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-gray-900 hover:bg-blue-50'
            }`}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="text-sm">{theme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>
          <button
            onClick={() => router.push('/')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
              theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/5' : 'text-gray-600 hover:text-gray-900 hover:bg-blue-50'
            }`}
          >
            <ExternalLink size={20} />
            <span className="text-sm">Ver Sitio</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200"
          >
            <LogOut size={20} />
            <span className="text-sm">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`lg:pl-72 transition-all duration-300 pb-24 lg:pb-8`}>
        {/* Mobile top bar */}
        <div className={`lg:hidden sticky top-0 z-30 ${
          theme === 'dark' ? 'bg-[#0f1419]/95 border-b border-primary/20' : 'bg-white/95 border-b border-blue-100'
        } backdrop-blur-xl shadow-md`}>
          <div className="flex items-center justify-between px-3 py-2.5">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-1 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              aria-label="Menú"
            >
              <Menu size={20} />
            </button>

            <div className="text-center">
              <h1 className={`text-sm sm:text-base font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {navItems.find(item => item.id === activeTab)?.label || 'Panel de Control'}
              </h1>
              <p className="text-[10px] text-gray-500 font-mono -mt-0.5">{session?.user?.name || 'Admin'}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={openActivity}
                className="relative p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                aria-label="Notificaciones"
              >
                <Bell size={17} />
                {notificationsUnread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-4 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {notificationsUnread > 99 ? '99+' : notificationsUnread}
                  </span>
                )}
              </button>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                aria-label="Cambiar tema"
              >
                {theme === 'dark' ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} className="text-blue-500" />}
              </button>
              <button
                onClick={() => router.push('/')}
                className="p-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                aria-label="Ver sitio"
              >
                <ExternalLink size={17} />
              </button>
            </div>
          </div>

        </div>

        <div className="relative z-10 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto no-scrollbar">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 sm:space-y-8">
            <div>
              <h2 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Dashboard</h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Resumen general, indicadores y actividad reciente del sitio</p>
            </div>

            {/* Unified KPI Grid: 2 columns on mobile, 4 columns on desktop */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {/* Proyectos Totales */}
              <div 
                onClick={() => setActiveTab('projects')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1a1f2e] to-[#151a27] border border-primary/20 hover:border-primary/50' 
                    : 'bg-gradient-to-br from-blue-50/60 to-indigo-50/40 border border-blue-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <FolderOpen size={20} />
                  </div>
                  <span className="text-[10px] sm:text-xs font-mono text-cyan-400 font-semibold">Total</span>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Proyectos</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{projects.length}</p>
              </div>

              {/* Proyectos Destacados (X/3) */}
              <div 
                onClick={() => setActiveTab('projects')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#241e17] to-[#1a1612] border border-amber-500/30 hover:border-amber-500/60' 
                    : 'bg-gradient-to-br from-amber-50/60 to-yellow-50/40 border border-amber-200 hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                    <Pin size={20} className="fill-amber-400" />
                  </div>
                  <span className="text-[10px] sm:text-xs font-mono text-amber-400 font-bold">Máx 3</span>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Destacados</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-2xl sm:text-3xl font-bold text-amber-400">{projects.filter(p => p.featured).length}</p>
                  <span className="text-xs text-gray-500 font-mono">/ 3</span>
                </div>
              </div>

              {/* Mensajes */}
              <div 
                onClick={() => setActiveTab('contacts')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1a1f2e] to-[#151a27] border border-secondary/20 hover:border-secondary/50' 
                    : 'bg-gradient-to-br from-blue-50/60 to-indigo-50/40 border border-blue-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary group-hover:scale-110 transition-transform">
                    <MessageSquare size={20} />
                  </div>
                  {contacts.length > 0 && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />}
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Mensajes</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{contacts.length}</p>
              </div>

              {/* Habilidades */}
              <div 
                onClick={() => setActiveTab('skills')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1a1f2e] to-[#151a27] border border-primary/20 hover:border-primary/50' 
                    : 'bg-gradient-to-br from-blue-50/60 to-indigo-50/40 border border-blue-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Wrench size={20} />
                  </div>
                  <span className="text-[10px] sm:text-xs font-mono text-cyan-400 font-semibold">Skills</span>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Habilidades</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>{skills.length}</p>
              </div>

              {/* Empresas */}
              <div 
                onClick={() => setActiveTab('companies')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d] border border-primary/20 hover:border-primary/50' 
                    : 'bg-gradient-to-br from-white to-blue-50/20 border border-blue-200/60 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                    <Building size={20} />
                  </div>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Empresas</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{companies.length}</p>
              </div>

              {/* Recomendaciones */}
              <div 
                onClick={() => setActiveTab('testimonials')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d] border border-primary/20 hover:border-primary/50' 
                    : 'bg-gradient-to-br from-white to-blue-50/20 border border-blue-200/60 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                    <Users size={20} />
                  </div>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Recomendaciones</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{testimonials.length}</p>
              </div>

              {/* Experiencia */}
              <div 
                onClick={() => setActiveTab('experience')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d] border border-primary/20 hover:border-primary/50' 
                    : 'bg-gradient-to-br from-white to-blue-50/20 border border-blue-200/60 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                    <Calendar size={20} />
                  </div>
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Experiencia</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{timelineEvents.length}</p>
              </div>

              {/* Intrusiones (Seguridad) */}
              <div 
                onClick={() => setActiveTab('intrusiones')}
                className={`group relative overflow-hidden rounded-2xl cursor-pointer p-4 sm:p-5 transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-br from-[#2a151b] to-[#1f1015] border border-red-500/30 hover:border-red-500/60' 
                    : 'bg-gradient-to-br from-red-50/60 to-rose-50/40 border border-red-200 hover:border-red-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2 sm:mb-3">
                  <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-red-500/15 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                    <ShieldAlert size={20} />
                  </div>
                  {intrusionThreats > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-mono font-bold">
                      Alerta
                    </span>
                  )}
                </div>
                <p className={`text-xs sm:text-sm font-medium mb-0.5 ${theme === 'dark' ? 'text-red-300' : 'text-red-700'}`}>Intrusiones</p>
                <p className={`text-2xl sm:text-3xl font-bold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>{intrusionThreats}</p>
                <p className={`text-[10px] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>{intrusionLogs.length} eventos totales</p>
              </div>
            </div>
          </div>
        )}

        {/* Actividad dentro del Dashboard */}
        {activeTab === 'dashboard' && (
          <div id="actividad" className="space-y-6 mt-6 sm:mt-8 scroll-mt-24">
            <div>
              <h2 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Actividad</h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Visitas y eventos clave de los últimos 30 días. No se guardan IPs ni datos personales, y tus propias visitas/clics (con sesión de admin o dispositivo excluido) no se cuentan.
              </p>

              <div className={`mt-3 p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'
              }`}>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${deviceExcluded ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>
                    {deviceExcluded
                      ? 'Este navegador/dispositivo está excluido (tus visitas aquí no se cuentan aunque cierres sesión).'
                      : 'Este navegador aún no está marcado como dispositivo propio.'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !deviceExcluded;
                      setAnalyticsIgnored(next);
                      setDeviceExcluded(next);
                      showFeedbackToast('success', next ? 'Dispositivo excluido de las visitas.' : 'Exclusión desactivada en este dispositivo.');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      deviceExcluded
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25'
                        : 'bg-primary text-white border-primary hover:bg-primary/90'
                    }`}
                  >
                    {deviceExcluded ? 'Excluido ✓ (quitar)' : 'Excluir este dispositivo'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const url = `${window.location.origin}/?ignore_analytics=1`;
                      try {
                        await navigator.clipboard.writeText(url);
                        showFeedbackToast('success', 'Enlace copiado. Ábrelo una vez en tu celular u otro navegador para excluirlo.');
                      } catch {
                        showFeedbackToast('error', `Abre este enlace en tu otro dispositivo: ${url}`);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Copy size={13} className="text-primary" />
                    <span>Copiar enlace para otro dispositivo</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Visitas hoy', value: visitsToday, suffix: 'páginas' },
                { label: 'Clics clave hoy', value: keyEventsToday, suffix: 'acciones' },
                { label: 'Últimos 7 días', value: activityWeek, suffix: 'eventos' },
                { label: 'Últimos 30 días', value: activityTotal, suffix: 'eventos' },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl p-4 sm:p-5 border shadow-sm ${
                    theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'
                  }`}
                >
                  <p className={`text-xs sm:text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{item.label}</p>
                  <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{item.value}</p>
                  <p className={`text-[11px] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>{item.suffix}</p>
                </div>
              ))}
            </div>

            <div className={`rounded-2xl p-5 border ${theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'}`}>
              <div className="flex items-center justify-between mb-4 gap-3">
                <h3 className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Notificaciones recientes</h3>
                <span className={`text-[11px] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>se actualiza cada minuto</span>
              </div>
              {siteNotifications.length === 0 ? (
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                  Sin notificaciones todavía. Aparecerán aquí cuando alguien clique WhatsApp, descargue el CV, envíe el formulario o abra un proyecto.
                </p>
              ) : (
                <div className="space-y-1 max-h-80 overflow-y-auto no-scrollbar">
                  {siteNotifications.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 py-2.5 border-b last:border-0 ${theme === 'dark' ? 'border-white/5' : 'border-blue-100'}`}
                    >
                      <div className="min-w-0">
                        <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}`}>
                          {EVENT_LABELS[item.event] || item.event}
                        </p>
                        <p className="text-[11px] font-mono truncate text-gray-500" title={item.path}>{item.path}</p>
                      </div>
                      <time className="text-[11px] whitespace-nowrap text-gray-500">{timeAgo(item.created_at)}</time>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {siteEvents.length === 0 ? (
              <div className={`text-center py-14 rounded-2xl border ${theme === 'dark' ? 'border-primary/20 text-gray-500' : 'border-blue-100 text-gray-400'}`}>
                <Activity size={44} className="mx-auto mb-3 opacity-30" />
                <p className="text-lg font-light">Todavía no hay actividad registrada.</p>
                <p className="text-xs mt-2">Se registrarán visitas, clics en WhatsApp, descargas de CV, envíos de contacto y vistas de proyectos.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={`rounded-2xl p-5 border ${theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'}`}>
                    <h3 className={`font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Por evento</h3>
                    <div className="space-y-3">
                      {activityByEvent.map(([event, total]) => (
                        <div key={event} className="flex items-center justify-between gap-3">
                          <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{EVENT_LABELS[event] || event}</span>
                          <span className="font-mono text-sm font-bold text-primary">{total}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`rounded-2xl p-5 border ${theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'}`}>
                    <h3 className={`font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Por página</h3>
                    <div className="space-y-3">
                      {activityByPath.slice(0, 10).map(([path, total]) => (
                        <div key={path} className="flex items-center justify-between gap-3">
                          <span className={`text-xs font-mono truncate ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`} title={path}>{path}</span>
                          <span className="font-mono text-sm font-bold text-primary">{total}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={`rounded-2xl border overflow-x-auto ${theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'}`}>
                  <table className={`w-full text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                    <thead>
                      <tr className={`${theme === 'dark' ? 'bg-[#1e2432]' : 'bg-blue-50/30'} border-b ${theme === 'dark' ? 'border-primary/20' : 'border-blue-200/60'}`}>
                        <th className="px-4 py-3 text-left font-semibold">Evento</th>
                        <th className="px-4 py-3 text-left font-semibold">Página</th>
                        <th className="px-4 py-3 text-left font-semibold">Día</th>
                        <th className="px-4 py-3 text-right font-semibold">Veces</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siteEvents.slice(0, 50).map((item) => (
                        <tr key={`${item.event}-${item.path}-${item.day}`} className={`border-b ${theme === 'dark' ? 'border-primary/10' : 'border-blue-100'}`}>
                          <td className="px-4 py-3 text-xs">{EVENT_LABELS[item.event] || item.event}</td>
                          <td className="px-4 py-3 font-mono text-xs truncate max-w-[240px]" title={item.path}>{item.path}</td>
                          <td className="px-4 py-3 text-xs">{item.day}</td>
                          <td className="px-4 py-3 text-right font-mono text-xs font-bold">{item.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            {/* Projects Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Proyectos</h2>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    projects.filter(p => p.featured).length === 3
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-primary/10 text-primary border border-primary/20'
                  }`}>
                    <Pin size={13} className={projects.filter(p => p.featured).length > 0 ? 'text-amber-400 fill-amber-400' : ''} />
                    <span>Destacados: {projects.filter(p => p.featured).length}/3</span>
                  </span>
                </div>
                <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Gestiona tus proyectos y selecciona hasta 3 para destacar en la portada
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingId(null);
                  setFormData({ title: '', description: '', link: '', github_link: '', technologies: '', status: 'COMPLETADO', project_type: 'personal', company: '', is_full_page: false, featured: false, display_sections: [], official_logo: '', content_structure: {} });
      setOfficialLogoFile(null);
                  setIsCustomProjectType(false);
                  setImageUrls([]);
                  setSelectedFiles([]);
                  setShowModal(true);
                }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                }}
              >
                <Plus size={18} />
                <span>Nuevo Proyecto</span>
              </button>
            </div>

            {/* Modal */}
            {showModal && (
              <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowModal(false);
                    setEditingId(null);
                    setIsCustomProjectType(false);
                  }
                }}
              >
                <div className={`relative w-full sm:max-w-2xl lg:max-w-5xl xl:max-w-6xl max-h-[92dvh] lg:max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl ${theme === 'dark' ? 'bg-[#131926] border border-primary/25' : 'bg-white border border-blue-200'} shadow-2xl overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                  onPaste={handlePasteIntoProject}
                >
                  {/* Paste notification banner */}
                  {pasteSuccessNotice && (
                    <div className="mx-4 sm:mx-6 mt-3 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between shrink-0 shadow-sm animate-fade-in">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                        <span>{pasteSuccessNotice}</span>
                      </div>
                      <button onClick={() => setPasteSuccessNotice(null)} className="text-emerald-400 hover:text-white p-1">
                        <X size={12} />
                      </button>
                    </div>
                  )}

                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-5 py-4 sm:px-6 sm:py-4 border-b border-border-color shrink-0">
                    <div className="flex items-center gap-3">
                      {editingId ? (
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shrink-0">
                          <Edit2 size={18} className="text-white" />
                        </div>
                      ) : (
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                          style={{
                            backgroundColor: themeSettings.primary_color,
                            color: themeSettings.primary_foreground
                          }}
                        >
                          <Plus size={20} />
                        </div>
                      )}
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold leading-tight">{editingId ? 'Editar Proyecto' : 'Nuevo Proyecto'}</h2>
                        <p className="text-xs text-text-muted">Detalles, clasificación y galería multimedia</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowModal(false);
                        setEditingId(null);
                        setFormData({ title: '', description: '', link: '', github_link: '', technologies: '', status: 'COMPLETADO', project_type: 'personal', company: '', is_full_page: false, featured: false, display_sections: [], official_logo: '', content_structure: {} });
      setOfficialLogoFile(null);
                        setIsCustomProjectType(false);
                        setImageUrls([]);
                        setSelectedFiles([]);
                      }}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                      aria-label="Cerrar"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  
                  <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto lg:overflow-y-visible p-5 sm:p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                        {/* Left Column: Project Details */}
                        <div className="lg:col-span-7 space-y-4">
                          <div>
                            <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-2`}>
                              <Tag size={15} className="text-primary" />
                              Título
                            </label>
                            <input
                              type="text"
                              value={formData.title}
                              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                              className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                              placeholder="Nombre del proyecto"
                              required
                            />
                          </div>
                          
                          <div>
                            <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Descripción</label>
                            <textarea
                              value={formData.description}
                              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                              className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'} lg:h-[88px] resize-y lg:resize-none`}
                              rows={4}
                              placeholder="Describe tu proyecto..."
                              required
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-1.5`}>
                                <ExternalLink size={14} className="text-primary" />
                                Link (opcional)
                              </label>
                              <input
                                type="url"
                                value={formData.link}
                                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                                className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                                placeholder="https://ejemplo.com"
                              />
                            </div>
                            
                            <div>
                              <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-1.5`}>
                                <Github size={14} className="text-primary" />
                                Link de GitHub (opcional)
                              </label>
                              <input
                                type="url"
                                value={formData.github_link}
                                onChange={(e) => setFormData({ ...formData, github_link: e.target.value })}
                                className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                                placeholder="https://github.com/username/repo"
                              />
                            </div>
                          </div>
                          
                          <div>
                            <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Tecnologías</label>
                            <input
                              type="text"
                              value={formData.technologies}
                              onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                              className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                              placeholder="React, Node.js, PostgreSQL"
                            />
                          </div>

                          <div className={`grid grid-cols-1 sm:grid-cols-2 ${formData.project_type === 'company' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'} gap-3.5`}>
                            <div>
                              <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Estado</label>
                              <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                              >
                                <option value="COMPLETADO">Completado</option>
                                <option value="EN DESARROLLO">En Progreso</option>
                              </select>
                            </div>

                            <div>
                              <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-1.5`}>
                                <FolderOpen size={14} className="text-primary" />
                                Tipo de Proyecto
                              </label>
                              {!isCustomProjectType ? (
                                <select
                                  value={formData.project_type}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === '__new__') {
                                      setIsCustomProjectType(true);
                                      setFormData({ ...formData, project_type: '' });
                                    } else {
                                      setFormData({ ...formData, project_type: val });
                                    }
                                  }}
                                  className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                                >
                                  <option value="personal">Personal</option>
                                  <option value="company">Empresa</option>
                                  {customProjectTypes.map((customType) => (
                                    <option key={customType} value={customType}>
                                      {customType}
                                    </option>
                                  ))}
                                  <option value="__new__">+ Crear nuevo tipo...</option>
                                </select>
                              ) : (
                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    value={formData.project_type}
                                    onChange={(e) => setFormData({ ...formData, project_type: e.target.value })}
                                    maxLength={20}
                                    autoFocus
                                    required
                                    placeholder="Ej: Freelance, SaaS..."
                                    className={`flex-1 min-w-0 px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/25 transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsCustomProjectType(false);
                                      setFormData({ ...formData, project_type: 'personal' });
                                    }}
                                    title="Volver a tipos predefinidos"
                                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                                      theme === 'dark'
                                        ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                                        : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'
                                    }`}
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              )}
                            </div>

                            {formData.project_type === 'company' && (
                              <div>
                                <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} flex items-center gap-1.5`}>
                                  <Users size={14} className="text-primary" />
                                  Empresa
                                </label>
                                <input
                                  type="text"
                                  value={formData.company}
                                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                  list="companies-list"
                                  className={`w-full px-3.5 py-2.5 text-sm ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/25 rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                                  placeholder="Nombre de la empresa"
                                />
                                <datalist id="companies-list">
                                  {companies.map((c) => (
                                    <option key={c.id} value={c.name} />
                                  ))}
                                </datalist>
                              </div>
                            )}
                          </div>

                          <div>
                            <label className={`block mb-1.5 text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                              Secciones en /proyectos <span className="text-[11px] font-normal text-text-muted">(1 o más)</span>
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {[
                                { id: 'saas', label: 'Productos SaaS' },
                                { id: 'custom', label: 'Plataformas y E-commerce' },
                                { id: 'corporate', label: 'Sitios Corporativos' },
                              ].map((sec) => {
                                const selected = formData.display_sections.includes(sec.id);
                                return (
                                  <button
                                    key={sec.id}
                                    type="button"
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        display_sections: selected
                                          ? prev.display_sections.filter((s) => s !== sec.id)
                                          : [...prev.display_sections, sec.id],
                                      }));
                                    }}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                                      selected
                                        ? 'bg-primary/20 border-primary text-primary shadow-sm'
                                        : theme === 'dark'
                                          ? 'bg-white/[0.03] border-white/10 text-gray-300 hover:border-primary/40'
                                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-primary/40'
                                    }`}
                                  >
                                    {selected && <Check size={12} />}
                                    <span>{sec.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                            <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                              theme === 'dark'
                                ? 'bg-white/[0.03] border-white/10 hover:border-primary/40'
                                : 'bg-gray-50 border-gray-200 hover:border-primary/40'
                            }`}>
                              <input
                                type="checkbox"
                                checked={formData.is_full_page}
                                onChange={(e) => setFormData({ ...formData, is_full_page: e.target.checked })}
                                className="form-checkbox h-4 w-4 text-primary rounded transition-all duration-200 cursor-pointer"
                              />
                              <span className={`font-semibold text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                ¿Es una página completa?
                              </span>
                            </label>

                            <label
                              htmlFor="featured-checkbox"
                              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                                theme === 'dark'
                                  ? 'bg-white/[0.03] border-white/10 hover:border-amber-400/40'
                                  : 'bg-gray-50 border-gray-200 hover:border-amber-400/40'
                              }`}
                            >
                              <input
                                type="checkbox"
                                id="featured-checkbox"
                                checked={formData.featured}
                                onChange={(e) => {
                                  const willBeFeatured = e.target.checked;
                                  if (willBeFeatured) {
                                    const count = projects.filter(p => p.featured && p.id !== editingId).length;
                                    if (count >= 3) {
                                      alert('Ya hay 3 proyectos destacados. Desmarca uno en la lista antes de destacar este.');
                                      return;
                                    }
                                  }
                                  setFormData({ ...formData, featured: willBeFeatured });
                                }}
                                className="form-checkbox h-4 w-4 text-amber-400 rounded transition-all duration-200 cursor-pointer"
                              />
                              <span className={`font-semibold text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                Destacar en Portada ({projects.filter(p => p.featured && p.id !== editingId).length}/3)
                              </span>
                            </label>
                          </div>
                        </div>

                        {/* Right Column: Media & Gallery */}
                        <div className={`lg:col-span-5 lg:p-4 lg:rounded-2xl lg:border ${
                          theme === 'dark' ? 'lg:bg-[#0f1419]/60 lg:border-white/10' : 'lg:bg-slate-50/70 lg:border-blue-100'
                        }`}>
                          <div className="flex items-center justify-between mb-2.5">
                            <label className={`font-semibold text-xs sm:text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-800'} flex items-center gap-2`}>
                              <ImageIcon size={16} className="text-primary" />
                              <span>Galería de Imágenes</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary font-mono font-medium">
                                {imageUrls.length + selectedFiles.length}
                              </span>
                            </label>
                            {(imageUrls.length > 0 || selectedFiles.length > 0) && (
                              <span className="text-[11px] text-text-secondary font-mono">
                                {imageUrls.length} guardadas · {selectedFiles.length} nuevas
                              </span>
                            )}
                          </div>

                          {/* Dropzone & Paste Area */}
                          <div
                            id="image-dropzone"
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingProjectImg(true); }}
                            onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingProjectImg(false); }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setIsDraggingProjectImg(false);
                              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                const incoming = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
                                if (incoming.length > 0) {
                                  setSelectedFiles(prev => [...prev, ...incoming]);
                                  setPasteSuccessNotice(`¡${incoming.length} imagen(es) agregada(s)!`);
                                  setTimeout(() => setPasteSuccessNotice(null), 3000);
                                }
                              }
                            }}
                            className={`p-4 rounded-2xl border-2 border-dashed transition-all duration-200 text-center ${
                              isDraggingProjectImg
                                ? 'border-primary bg-primary/10 scale-[1.01]'
                                : theme === 'dark'
                                  ? 'border-white/15 bg-white/[0.02] hover:border-primary/50 hover:bg-white/[0.04]'
                                  : 'border-blue-200 bg-blue-50/30 hover:border-primary/50 hover:bg-blue-50/60'
                            }`}
                          >
                            <input
                              ref={projectFileInputRef}
                              type="file"
                              multiple
                              accept="image/jpeg,image/png,image/gif,image/webp"
                              onChange={handleFileSelect}
                              className="hidden"
                            />

                            <div className="flex flex-col items-center justify-center gap-2">
                              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <Upload size={20} />
                              </div>
                              <div>
                                <p className={`text-xs sm:text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                  Arrastra imágenes o pega con <kbd className="px-1.5 py-0.5 rounded bg-primary/20 text-primary font-mono text-[11px]">Ctrl + V</kbd>
                                </p>
                                <p className={`text-[11px] mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                  JPG, PNG, GIF o WebP desde archivo o portapapeles.
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                                <button
                                  type="button"
                                  onClick={() => projectFileInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-all shadow-md shadow-primary/20 active:scale-95 cursor-pointer"
                                >
                                  <Plus size={14} />
                                  <span>Adjuntar archivos</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={handlePasteFromClipboardBtn}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 cursor-pointer ${
                                    theme === 'dark'
                                      ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                                      : 'bg-white border-blue-200 text-gray-700 hover:bg-blue-50'
                                  }`}
                                >
                                  <Clipboard size={13} className="text-primary" />
                                  <span>Pegar</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* URL direct input */}
                          <div className="flex items-center gap-2 mt-3">
                            <input
                              type="url"
                              value={newImageUrl}
                              onChange={(e) => setNewImageUrl(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addImageUrl();
                                }
                              }}
                              placeholder="O pega un enlace directo (https://.../foto.webp)"
                              className={`flex-1 min-w-0 px-3 py-2 text-xs ${
                                theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'
                              } border border-border-color rounded-xl focus:outline-none focus:border-primary transition-all duration-200 ${
                                theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={addImageUrl}
                              className="px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/50 text-primary font-semibold text-xs transition-all duration-200 shrink-0 flex items-center gap-1 cursor-pointer"
                            >
                              <Plus size={13} />
                              <span>Agregar</span>
                            </button>
                          </div>

                          {/* Carousel of existing images (mobile only to keep desktop scroll-free) */}
                          {imageUrls.length > 1 && (
                            <div className="mt-4 lg:hidden">
                              <p className={`text-xs font-medium mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Vista previa en carrusel:</p>
                              <Carousel images={imageUrls} />
                            </div>
                          )}

                          {/* Thumbnails Grid: Staged files + Saved URLs */}
                          {(imageUrls.length > 0 || selectedFiles.length > 0) && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <p className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                  Imágenes preparadas ({imageUrls.length + selectedFiles.length}):
                                </p>
                                <span className="text-[11px] text-text-muted">
                                  Arrastra para ordenar (#1 principal)
                                </span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-60 lg:max-h-52 overflow-y-auto p-0.5">
                                {/* Saved / remote images */}
                                {imageUrls.map((url, index) => {
                                  const isDragOver = dragOverGalleryItem?.kind === 'url' && dragOverGalleryItem.index === index;
                                  return (
                                    <div
                                      key={`url-${index}-${url}`}
                                      draggable
                                      onDragStart={() => setDraggedGalleryItem({ kind: 'url', index })}
                                      onDragOver={(e) => {
                                        e.preventDefault();
                                        if (draggedGalleryItem?.kind === 'url') {
                                          setDragOverGalleryItem({ kind: 'url', index });
                                        }
                                      }}
                                      onDragLeave={() => setDragOverGalleryItem(null)}
                                      onDrop={(e) => {
                                        e.preventDefault();
                                        if (draggedGalleryItem?.kind === 'url' && draggedGalleryItem.index !== index) {
                                          setImageUrls((prev) => {
                                            const copy = [...prev];
                                            const [moved] = copy.splice(draggedGalleryItem.index, 1);
                                            copy.splice(index, 0, moved);
                                            return copy;
                                          });
                                        }
                                        setDraggedGalleryItem(null);
                                        setDragOverGalleryItem(null);
                                      }}
                                      onDragEnd={() => {
                                        setDraggedGalleryItem(null);
                                        setDragOverGalleryItem(null);
                                      }}
                                      title="Arrastra para reordenar"
                                      className={`relative group rounded-xl overflow-hidden border bg-black/40 aspect-video flex items-center justify-center shadow-sm cursor-grab active:cursor-grabbing transition-all ${
                                        isDragOver
                                          ? 'border-primary ring-2 ring-primary scale-[1.02]'
                                          : 'border-primary/30'
                                      }`}
                                    >
                                      <img src={url} alt={`Imagen ${index + 1}`} className="w-full h-full object-cover pointer-events-none" />
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/60 opacity-90 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between">
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary/80 text-white">
                                            Guardada
                                          </span>
                                          <div className="flex items-center gap-1">
                                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/75 border border-white/25 text-white shadow-sm">
                                              #{index + 1}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => removeImageUrl(index)}
                                              className="w-6 h-6 rounded-md bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                                              title="Quitar imagen"
                                            >
                                              <Trash2 size={12} />
                                            </button>
                                          </div>
                                        </div>
                                        <p className="text-[10px] text-gray-300 font-mono truncate" title={url}>
                                          {url.split('/').pop() || `img-${index + 1}`}
                                        </p>
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* Locally queued files (attached or pasted) */}
                                {selectedFiles.map((file, index) => (
                                  <LocalFileThumbnail
                                    key={`file-${index}-${file.name}`}
                                    file={file}
                                    orderNumber={imageUrls.length + index + 1}
                                    onRemove={() => removeSelectedFile(index)}
                                    isDragOver={dragOverGalleryItem?.kind === 'file' && dragOverGalleryItem.index === index}
                                    onDragStart={() => setDraggedGalleryItem({ kind: 'file', index })}
                                    onDragOver={(e) => {
                                      e.preventDefault();
                                      if (draggedGalleryItem?.kind === 'file') {
                                        setDragOverGalleryItem({ kind: 'file', index });
                                      }
                                    }}
                                    onDragLeave={() => setDragOverGalleryItem(null)}
                                    onDrop={(e) => {
                                      e.preventDefault();
                                      if (draggedGalleryItem?.kind === 'file' && draggedGalleryItem.index !== index) {
                                        setSelectedFiles((prev) => {
                                          const copy = [...prev];
                                          const [moved] = copy.splice(draggedGalleryItem.index, 1);
                                          copy.splice(index, 0, moved);
                                          return copy;
                                        });
                                      }
                                      setDraggedGalleryItem(null);
                                      setDragOverGalleryItem(null);
                                    }}
                                    onDragEnd={() => {
                                      setDraggedGalleryItem(null);
                                      setDragOverGalleryItem(null);
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Official Logo (for featured flagship card) */}
                          <div className="mt-4 pt-3.5 border-t border-border-color">
                            <div className="flex items-center justify-between mb-2">
                              <label className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                Logo Oficial <span className="text-[11px] font-normal text-text-muted">(opcional · portada)</span>
                              </label>
                              {(formData.official_logo || officialLogoFile) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData({ ...formData, official_logo: '' });
                                    setOfficialLogoFile(null);
                                    if (officialLogoInputRef.current) officialLogoInputRef.current.value = '';
                                  }}
                                  className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                                >
                                  Quitar
                                </button>
                              )}
                            </div>

                            <input
                              ref={officialLogoInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) setOfficialLogoFile(f);
                              }}
                              className="hidden"
                            />

                            <div className="flex items-center gap-2.5">
                              {(officialLogoFile || formData.official_logo) ? (
                                <img
                                  src={officialLogoFile ? URL.createObjectURL(officialLogoFile) : formData.official_logo}
                                  alt="Logo oficial"
                                  className="w-10 h-10 rounded-xl object-contain bg-white/5 border border-border-color p-1 shrink-0"
                                />
                              ) : (
                                <div className={`w-10 h-10 rounded-xl border border-dashed flex items-center justify-center shrink-0 ${
                                  theme === 'dark' ? 'border-white/15 bg-white/[0.02] text-gray-500' : 'border-blue-200 bg-blue-50/40 text-gray-400'
                                }`}>
                                  <ImageIcon size={16} />
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => officialLogoInputRef.current?.click()}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-all shadow-sm active:scale-95 cursor-pointer"
                              >
                                <Plus size={14} />
                                <span>Adjuntar logo</span>
                              </button>

                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    if (!navigator.clipboard) {
                                      showFeedbackToast('error', 'Tu navegador no permite leer el portapapeles desde el botón.');
                                      return;
                                    }
                                    if (navigator.clipboard.read) {
                                      const clipboardItems = await navigator.clipboard.read();
                                      for (const item of clipboardItems) {
                                        const imageType = item.types.find((t) => t.startsWith('image/'));
                                        if (imageType) {
                                          const blob = await item.getType(imageType);
                                          const ext = imageType.split('/')[1] || 'png';
                                          const file = new File([blob], `logo_${Date.now()}.${ext}`, { type: imageType });
                                          setOfficialLogoFile(file);
                                          setPasteSuccessNotice('¡Logo pegado desde el portapapeles!');
                                          setTimeout(() => setPasteSuccessNotice(null), 3000);
                                          return;
                                        }
                                      }
                                    }
                                    const text = await navigator.clipboard.readText();
                                    const trimmed = text?.trim() || '';
                                    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:image/')) {
                                      setOfficialLogoFile(null);
                                      setFormData({ ...formData, official_logo: trimmed });
                                      setPasteSuccessNotice('¡Enlace de logo pegado desde el portapapeles!');
                                      setTimeout(() => setPasteSuccessNotice(null), 3000);
                                    } else {
                                      showFeedbackToast('error', 'No se encontró una imagen en el portapapeles.');
                                    }
                                  } catch {
                                    showFeedbackToast('error', 'No se pudo acceder al portapapeles. Usa Adjuntar logo.');
                                  }
                                }}
                                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 cursor-pointer ${
                                  theme === 'dark'
                                    ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'
                                    : 'bg-white border-blue-200 text-gray-700 hover:bg-blue-50'
                                }`}
                              >
                                <Clipboard size={13} className="text-primary" />
                                <span>Pegar</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Fixed Action Footer */}
                    <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-t border-border-color shrink-0 bg-surface/80 backdrop-blur-md flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ title: '', description: '', link: '', github_link: '', technologies: '', status: 'COMPLETADO', project_type: 'personal', company: '', is_full_page: false, featured: false, display_sections: [], official_logo: '', content_structure: {} });
      setOfficialLogoFile(null);
                          setIsCustomProjectType(false);
                          setImageUrls([]);
                          setSelectedFiles([]);
                          setEditingId(null);
                          setShowModal(false);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-tag-bg border border-border-color text-text-secondary hover:bg-hover-bg transition-all text-sm font-medium cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingProject}
                        className="flex-1 lg:flex-initial lg:min-w-[200px] px-6 py-2.5 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                        }}
                      >
                        {isSavingProject ? (
                          <>
                            <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                            <span>Guardando...</span>
                          </>
                        ) : (
                          <span>{editingId ? 'Guardar Cambios' : 'Crear Proyecto'}</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Search & Filter Toolbar */}
            <div className={`p-4 sm:p-5 rounded-2xl ${
              theme === 'dark' 
                ? 'bg-[#151c2c] border border-primary/20' 
                : 'bg-white border border-blue-100 shadow-sm'
            } space-y-4`}>
              {/* Row 1: Search input */}
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-3.5 text-text-muted pointer-events-none" />
                <input
                  type="text"
                  value={projectSearchQuery}
                  onChange={(e) => setProjectSearchQuery(e.target.value)}
                  placeholder="Buscar proyectos por título, descripción, tecnología o empresa..."
                  className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border focus:outline-none focus:border-primary transition-all ${
                    theme === 'dark'
                      ? 'bg-[#0f1419] border-white/10 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white'
                  }`}
                />
                {projectSearchQuery && (
                  <button
                    onClick={() => setProjectSearchQuery('')}
                    className="absolute right-3 p-1 rounded-lg hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Row 2: Filter chips */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-border-color">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-text-muted flex items-center gap-1.5 mr-1">
                    <Filter size={13} className="text-primary" />
                    <span>Filtros:</span>
                  </span>

                  {/* Estado filter */}
                  <select
                    value={projectFilterStatus}
                    onChange={(e) => setProjectFilterStatus(e.target.value as any)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border focus:outline-none focus:border-primary cursor-pointer transition-all ${
                      projectFilterStatus !== 'all'
                        ? 'bg-primary/15 border-primary text-primary font-semibold'
                        : theme === 'dark'
                          ? 'bg-[#0f1419] border-white/10 text-gray-300'
                          : 'bg-gray-50 border-gray-200 text-gray-700'
                    }`}
                  >
                    <option value="all">Estado: Todos</option>
                    <option value="COMPLETADO">Completados</option>
                    <option value="EN DESARROLLO">En desarrollo</option>
                  </select>

                  {/* Tipo filter */}
                  <select
                    value={projectFilterType}
                    onChange={(e) => setProjectFilterType(e.target.value as any)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border focus:outline-none focus:border-primary cursor-pointer transition-all ${
                      projectFilterType !== 'all'
                        ? 'bg-primary/15 border-primary text-primary font-semibold'
                        : theme === 'dark'
                          ? 'bg-[#0f1419] border-white/10 text-gray-300'
                          : 'bg-gray-50 border-gray-200 text-gray-700'
                    }`}
                  >
                    <option value="all">Tipo: Todos</option>
                    <option value="personal">Personales</option>
                    <option value="company">Empresa</option>
                    {customProjectTypes.map((customType) => (
                      <option key={customType} value={customType}>
                        {customType}
                      </option>
                    ))}
                  </select>

                  {/* Featured filter */}
                  <select
                    value={projectFilterFeatured}
                    onChange={(e) => setProjectFilterFeatured(e.target.value as any)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-xl border focus:outline-none focus:border-primary cursor-pointer transition-all ${
                      projectFilterFeatured !== 'all'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 font-semibold'
                        : theme === 'dark'
                          ? 'bg-[#0f1419] border-white/10 text-gray-300'
                          : 'bg-gray-50 border-gray-200 text-gray-700'
                    }`}
                  >
                    <option value="all">Destacados: Todos</option>
                    <option value="featured">Solo destacados en portada</option>
                    <option value="unfeatured">Normales (No destacados)</option>
                  </select>
                </div>

                {/* Counter & Clear All */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-text-secondary">
                    Mostrando <strong className="text-primary font-bold">{filteredProjects.length}</strong> de {projects.length}
                  </span>
                  {(projectSearchQuery || projectFilterStatus !== 'all' || projectFilterType !== 'all' || projectFilterFeatured !== 'all') && (
                    <button
                      onClick={() => {
                        setProjectSearchQuery('');
                        setProjectFilterStatus('all');
                        setProjectFilterType('all');
                        setProjectFilterFeatured('all');
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Projects List */}
            {filteredProjects.length === 0 ? (
              <div className={`p-10 rounded-2xl text-center ${
                theme === 'dark' ? 'bg-[#151c2c] border border-white/10' : 'bg-white border border-gray-200 shadow-sm'
              }`}>
                <FolderOpen size={40} className="mx-auto mb-3 text-text-muted opacity-40" />
                <p className="text-base font-semibold text-text-primary mb-1">No se encontraron proyectos</p>
                <p className="text-xs text-text-muted max-w-sm mx-auto mb-4">
                  Ningún proyecto coincide con los filtros aplicados o el término de búsqueda.
                </p>
                <button
                  onClick={() => {
                    setProjectSearchQuery('');
                    setProjectFilterStatus('all');
                    setProjectFilterType('all');
                    setProjectFilterFeatured('all');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer"
                >
                  Restablecer filtros
                </button>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {filteredProjects.map((project) => (
                <div 
                  key={project.id} 
                  className={`p-4 sm:p-6 rounded-2xl transition-all duration-300 shadow-xl ${
                    project.featured
                      ? theme === 'dark'
                        ? 'bg-gradient-to-br from-[#1e2538] to-[#1c2130] border-2 border-amber-500/40 shadow-amber-500/5'
                        : 'bg-gradient-to-br from-amber-50/40 to-white border-2 border-amber-400/60 shadow-amber-500/10'
                      : theme === 'dark'
                        ? 'bg-gradient-to-br from-[#1a1f2e] to-[#202738] border border-primary/20'
                        : 'bg-gradient-to-br from-white to-blue-50/20 border border-blue-200/60'
                  }`}
                >
                  {/* Top: Badges and Title */}
                  <div className="mb-3">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold">
                          <Pin size={12} className="fill-amber-400 text-amber-400" />
                          Destacado en Portada
                        </span>
                      )}
                      {project.project_type === 'company' ? (
                        <span className="px-2.5 py-0.5 bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs rounded-full font-medium">
                          {project.company ? `Empresa: ${project.company}` : 'Empresa'}
                        </span>
                      ) : project.project_type === 'personal' ? (
                        <span className="px-2.5 py-0.5 bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs rounded-full font-medium">
                          Personal
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs rounded-full font-medium">
                          {project.project_type}
                        </span>
                      )}
                      {project.is_full_page && (
                        <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs rounded-full font-medium">
                          Página Completa
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 text-xs rounded-full font-medium font-mono ${
                        project.status === 'COMPLETADO' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {project.status === 'COMPLETADO' ? 'Completado' : project.status}
                      </span>
                    </div>

                    {/* Title - NEVER truncate, word break */}
                    <h3 className={`text-lg sm:text-xl font-bold break-words leading-snug ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {project.title}
                    </h3>
                  </div>

                  {/* Body: Description */}
                  <p className={`mb-3 text-sm leading-relaxed break-words ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                    {project.description}
                  </p>

                  {/* Tech stack tags */}
                  {project.technologies && project.technologies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-4">
                      {project.technologies.map((tech, index) => (
                        <span 
                          key={index} 
                          className="bg-primary/10 text-primary border border-primary/20 px-2.5 py-1 rounded-lg text-xs font-mono font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Toolbar with minimum 44x44px touch targets */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                    {/* Left: View Links */}
                    <div className="flex flex-wrap items-center gap-2">
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary font-medium text-xs transition-colors min-h-[44px]"
                        >
                          <ExternalLink size={14} />
                          <span>Ver Proyecto</span>
                        </a>
                      )}
                      {project.github_link && (
                        <a
                          href={project.github_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary font-medium text-xs transition-colors min-h-[44px]"
                        >
                          <Github size={14} />
                          <span>Código</span>
                        </a>
                      )}
                    </div>

                    {/* Right: Management Buttons */}
                    <div className="flex items-center gap-2 ml-auto">
                      {/* Toggle Featured Button */}
                      <button
                        onClick={() => handleToggleFeatured(project)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs transition-all min-h-[44px] ${
                          project.featured
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 hover:bg-amber-500/30 shadow-sm'
                            : 'bg-white/5 hover:bg-amber-500/10 text-gray-400 hover:text-amber-300 border border-white/10 hover:border-amber-500/30'
                        }`}
                        title={project.featured ? 'Quitar de destacados' : 'Marcar como destacado (máximo 3)'}
                      >
                        <Pin size={16} className={project.featured ? 'fill-amber-400 text-amber-400' : ''} />
                        <span>{project.featured ? 'Destacado' : 'Destacar'}</span>
                      </button>

                      {/* Edit Button */}
                      <button
                        onClick={() => handleEdit(project)}
                        className="w-11 h-11 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 hover:border-yellow-500/50 flex items-center justify-center transition-all"
                        aria-label="Editar proyecto"
                      >
                        <Edit2 size={16} />
                      </button>

                      {/* Delete Button */}
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="w-11 h-11 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/50 flex items-center justify-center transition-all"
                        aria-label="Eliminar proyecto"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Mensajes de Contacto</h2>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Mensajes recibidos desde el formulario web ({contacts.length} {contacts.length === 1 ? 'mensaje' : 'mensajes'})
              </p>
            </div>

            {contacts.length === 0 ? (
              <div className={`text-center py-16 rounded-2xl border ${theme === 'dark' ? 'bg-[#151c2c] border-primary/20 text-gray-500' : 'bg-white border-blue-100 text-gray-400'}`}>
                <MessageSquare size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">No hay mensajes recibidos aún.</p>
                <p className="text-xs text-gray-500 mt-1">Los mensajes enviados desde la página de contacto aparecerán aquí.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {contacts.map((contact) => {
                  const waHref = getWhatsAppHref(contact.phone);
                  return (
                    <div
                      key={contact.id}
                      className={`p-4 sm:p-6 rounded-2xl border shadow-xl ${
                        theme === 'dark'
                          ? 'bg-gradient-to-br from-[#1a1f2e] to-[#202738] border-primary/20'
                          : 'bg-gradient-to-br from-white to-blue-50/20 border-blue-200/60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0 flex-1">
                          <h3 className={`text-base sm:text-lg font-bold break-words ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {contact.name}
                          </h3>

                          {contact.phone && (
                            waHref ? (
                              <a
                                href={waHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 hover:underline break-all flex items-center gap-1.5 mt-0.5"
                              >
                                <Phone size={12} className="shrink-0" />
                                {contact.phone}
                              </a>
                            ) : (
                              <span className="text-xs sm:text-sm text-gray-400 break-all flex items-center gap-1.5 mt-0.5">
                                <Phone size={12} className="shrink-0" />
                                {contact.phone}
                              </span>
                            )
                          )}

                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}`}
                              className="text-xs sm:text-sm text-cyan-400 hover:underline break-all block mt-0.5"
                            >
                              {contact.email}
                            </a>
                          )}

                          {contact.subject && (
                            <p className="text-[11px] font-mono uppercase tracking-wider text-primary mt-1.5">
                              {contact.subject}
                            </p>
                          )}
                        </div>

                        {/* Actions: minimum 44x44px touch targets */}
                        <div className="flex items-center gap-2 shrink-0">
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center transition-all"
                              title="Responder por WhatsApp"
                              aria-label="Responder por WhatsApp"
                            >
                              <Phone size={16} />
                            </a>
                          )}
                          {contact.email && (
                            <a
                              href={`mailto:${contact.email}?subject=Re:%20Contacto%20desde%20mp.engineer`}
                              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 flex items-center justify-center transition-all"
                              title="Responder por email"
                              aria-label="Responder por correo"
                            >
                              <ExternalLink size={16} />
                            </a>
                          )}
                          <button
                            onClick={() => handleDeleteContact(contact.id)}
                            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex items-center justify-center transition-all"
                            aria-label="Eliminar mensaje"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className={`p-3.5 rounded-xl text-sm leading-relaxed break-words ${
                        theme === 'dark' ? 'bg-[#0f1419] text-gray-300' : 'bg-gray-50 text-gray-700'
                      }`}>
                        {contact.message}
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 font-mono">
                        <span>Recibido</span>
                        <span>
                          {new Date(contact.created_at).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Skills Tab */}
        {activeTab === 'skills' && (
          <div className="space-y-6">
            {/* Skills Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Habilidades Técnicas</h2>
                <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Gestiona las tecnologías, categorías y niveles de proficiencia
                </p>
              </div>

              <button
                onClick={() => {
                  setSkillFormData({ name: '', category: 'Frontend', proficiency: 80 });
                  setEditingSkillId(null);
                  setShowSkillModal(true);
                }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                }}
              >
                <Plus size={18} />
                <span>Nueva Habilidad</span>
              </button>
            </div>

            {/* Skill Modal / Bottom Sheet */}
            {showSkillModal && (
              <div 
                className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowSkillModal(false);
                    setEditingSkillId(null);
                  }
                }}
              >
                <div 
                  className={`relative w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl ${
                    theme === 'dark' ? 'bg-[#151c2c] border border-primary/30' : 'bg-white border border-blue-200'
                  } shadow-2xl overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground
                        }}
                      >
                        {editingSkillId ? <Edit2 size={18} /> : <Plus size={18} />}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{editingSkillId ? 'Editar Habilidad' : 'Nueva Habilidad'}</h2>
                        <p className="text-xs text-gray-400">Configura nombre, categoría y proficiencia</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setShowSkillModal(false);
                        setEditingSkillId(null);
                      }}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      aria-label="Cerrar"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSkillSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                      {/* Name */}
                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Nombre de la Tecnología
                        </label>
                        <input
                          type="text"
                          value={skillFormData.name}
                          onChange={(e) => setSkillFormData({ ...skillFormData, name: e.target.value })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-sm ${
                            theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                          }`}
                          placeholder="Ej: Next.js, PostgreSQL, Docker..."
                          required
                        />
                      </div>

                      {/* Category */}
                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Categoría
                        </label>
                        <input
                          type="text"
                          value={skillFormData.category}
                          onChange={(e) => setSkillFormData({ ...skillFormData, category: e.target.value })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-sm mb-2 ${
                            theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                          }`}
                          placeholder="Frontend, Backend, Database..."
                          required
                        />
                        {/* Quick Category Suggestions */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {['Frontend', 'Backend', 'Database', 'DevOps y Cloud', 'Herramientas', 'Mobile'].map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setSkillFormData({ ...skillFormData, category: cat })}
                              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all border ${
                                skillFormData.category === cat
                                  ? 'bg-primary/20 text-primary border-primary/50'
                                  : 'bg-white/5 text-gray-400 border-white/5 hover:text-white'
                              }`}
                            >
                              {cat}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Proficiency with Level Pills & Slider */}
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className={`font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                            Nivel de Proficiencia
                          </label>
                          <span className="px-3 py-1 rounded-full bg-primary/20 text-primary font-mono font-bold text-sm">
                            {skillFormData.proficiency}%
                          </span>
                        </div>

                        {/* Level selector pills */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            { label: 'Junior', val: 35 },
                            { label: 'Intermedio', val: 60 },
                            { label: 'Avanzado', val: 85 },
                            { label: 'Senior', val: 100 }
                          ].map((lvl) => (
                            <button
                              key={lvl.label}
                              type="button"
                              onClick={() => setSkillFormData({ ...skillFormData, proficiency: lvl.val })}
                              style={skillFormData.proficiency === lvl.val ? {
                                backgroundColor: themeSettings.primary_color,
                                color: themeSettings.primary_foreground,
                                borderColor: themeSettings.primary_color,
                                boxShadow: `0 2px 10px ${themeSettings.primary_color}35`
                              } : {}}
                              className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all text-center ${
                                skillFormData.proficiency === lvl.val
                                  ? 'font-bold'
                                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                              }`}
                            >
                              {lvl.label}
                              <span className="block text-[10px] opacity-80 font-mono">{lvl.val}%</span>
                            </button>
                          ))}
                        </div>

                        {/* Range slider */}
                        <div className="pt-2">
                          <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={skillFormData.proficiency}
                            onChange={(e) => setSkillFormData({ ...skillFormData, proficiency: parseInt(e.target.value) || 0 })}
                            className="w-full h-2.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-primary"
                          />
                          <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                            <span>10% (Básico)</span>
                            <span>50% (Competente)</span>
                            <span>100% (Experto)</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Fixed Action Footer */}
                    <div className="p-4 sm:p-5 border-t border-white/10 shrink-0 bg-surface/80 backdrop-blur-md flex items-center gap-3">
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                        }}
                      >
                        {editingSkillId ? 'Guardar Cambios' : 'Crear Habilidad'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSkillModal(false);
                          setEditingSkillId(null);
                        }}
                        className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all text-sm font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {skills.map((skill) => {
                const getLevel = (prof: number) => {
                  if (prof >= 90) return { label: 'Senior / Experto', color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' };
                  if (prof >= 75) return { label: 'Avanzado', color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' };
                  if (prof >= 50) return { label: 'Intermedio', color: 'text-blue-400 border-blue-500/30 bg-blue-500/10' };
                  return { label: 'Junior', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
                };
                const lvl = getLevel(skill.proficiency);

                return (
                  <div 
                    key={skill.id} 
                    className={`p-4 sm:p-5 rounded-2xl transition-all duration-300 shadow-lg ${
                      theme === 'dark' 
                        ? 'bg-gradient-to-br from-[#1a1f2e] to-[#202738] border border-primary/20' 
                        : 'bg-gradient-to-br from-white to-blue-50/20 border border-blue-200/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1 min-w-0">
                        <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block mb-0.5">
                          {skill.category}
                        </span>
                        <h3 className={`text-base sm:text-lg font-bold break-words leading-tight ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {skill.name}
                        </h3>
                      </div>

                      {/* Actions: minimum 44x44px touch target */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleEditSkill(skill)}
                          className="w-10 h-10 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 flex items-center justify-center transition-all"
                          aria-label="Editar habilidad"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteSkill(skill.id)}
                          className="w-10 h-10 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex items-center justify-center transition-all"
                          aria-label="Eliminar habilidad"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar & Level */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${lvl.color}`}>
                          {lvl.label}
                        </span>
                        <span className="font-mono font-bold text-primary">
                          {skill.proficiency}%
                        </span>
                      </div>
                      <div className="overflow-hidden h-2 rounded-full bg-white/10">
                        <div 
                          style={{
                            width: `${skill.proficiency}%`,
                            backgroundColor: themeSettings.primary_color
                          }} 
                          className="h-full rounded-full transition-all duration-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Hero Images Tab */}
        {activeTab === 'hero' && (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Imágenes del Hero</h2>
                <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Gestiona las imágenes principales del carrusel y portada
                </p>
              </div>

              <button
                onClick={handleNewHero}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                }}
              >
                <Plus size={18} />
                <span>Nueva Hero Image</span>
              </button>
            </div>

            {/* Hero Modal / Bottom Sheet */}
            {showHeroModal && (
              <div 
                className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowHeroModal(false);
                    setEditingHeroId(null);
                  }
                }}
              >
                <div 
                  className={`relative w-full sm:max-w-lg max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl ${
                    theme === 'dark' ? 'bg-[#151c2c] border border-primary/30' : 'bg-white border border-blue-200'
                  } shadow-2xl overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground
                        }}
                      >
                        {editingHeroId ? <Edit2 size={18} /> : <Plus size={18} />}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{editingHeroId ? 'Editar Hero Image' : 'Nueva Hero Image'}</h2>
                        <p className="text-xs text-gray-400">Configura imagen y orden de visualización</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setShowHeroModal(false);
                        setEditingHeroId(null);
                      }}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      aria-label="Cerrar"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleHeroSubmit} className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Título (opcional)
                        </label>
                        <input
                          type="text"
                          value={heroFormData.title}
                          onChange={(e) => setHeroFormData({ ...heroFormData, title: e.target.value })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-sm ${
                            theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                          }`}
                          placeholder="Título identificativo"
                        />
                      </div>

                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Orden de visualización
                        </label>
                        <input
                          type="number"
                          value={heroFormData.order}
                          onChange={(e) => setHeroFormData({ ...heroFormData, order: parseInt(e.target.value) || 0 })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-sm ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}
                          min={0}
                          required
                        />
                      </div>

                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          URL de Imagen Externa
                        </label>
                        <input
                          type="url"
                          value={heroImageUrl}
                          onChange={(e) => setHeroImageUrl(e.target.value)}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all text-sm ${
                            theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                          }`}
                          placeholder="https://ejemplo.com/foto.jpg"
                        />
                      </div>

                      <div className="relative flex items-center justify-center my-2">
                        <span className="bg-[#151c2c] px-3 text-xs text-gray-500 uppercase font-mono">o subir archivo</span>
                      </div>

                      <div>
                        <label className={`block mb-1.5 font-semibold text-sm ${theme === 'dark' ? 'text-gray-200' : 'text-gray-700'}`}>
                          Subir Archivo Local (Máx 5MB)
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleHeroFileSelect}
                          className={`w-full px-4 py-2.5 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border border-primary/30 rounded-xl focus:outline-none text-xs ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}
                        />
                      </div>

                      {(heroImageUrl || heroSelectedFile) && (
                        <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                          <p className="text-xs text-gray-400 mb-1 font-mono">Vista previa:</p>
                          <img 
                            src={heroSelectedFile ? getSafeFilePreview(heroSelectedFile) : heroImageUrl} 
                            alt="Vista previa" 
                            className="w-full h-36 object-contain rounded-lg bg-black/20"
                          />
                        </div>
                      )}
                    </div>

                    {/* Fixed Action Footer */}
                    <div className="p-4 sm:p-5 border-t border-white/10 shrink-0 bg-surface/80 backdrop-blur-md flex items-center gap-3">
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                        }}
                      >
                        {editingHeroId ? 'Guardar Cambios' : 'Crear Hero Image'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowHeroModal(false);
                          setEditingHeroId(null);
                        }}
                        className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white transition-all text-sm font-medium"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Hero Images Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {heroImages.map((heroImage) => (
                <div 
                  key={heroImage.id} 
                  className={`p-4 rounded-2xl border shadow-xl flex flex-col justify-between ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-br from-[#1a1f2e] to-[#202738] border-primary/20' 
                      : 'bg-gradient-to-br from-white to-blue-50/20 border-blue-200/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-primary/20 text-primary">
                        Orden: {heroImage.order}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleEditHero(heroImage)}
                          className="w-10 h-10 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/20 flex items-center justify-center transition-all"
                          aria-label="Editar hero image"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteHero(heroImage.id)}
                          className="w-10 h-10 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 flex items-center justify-center transition-all"
                          aria-label="Eliminar hero image"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="w-full h-44 rounded-xl overflow-hidden bg-black/20 border border-white/5 flex items-center justify-center mb-3">
                      <img 
                        src={heroImage.image} 
                        alt={heroImage.title || 'Hero Image'} 
                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-300" 
                      />
                    </div>
                  </div>

                  <h3 className={`text-sm font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {heroImage.title || 'Hero Image sin título'}
                  </h3>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pages Tab */}
        {activeTab === 'pages' && (
          <div className="space-y-6" onPaste={handlePasteIntoPages}>

            {/* Aviso de feedback flotante */}
            {pasteSuccessNotice && (
              <div className="sticky top-4 z-40 px-4 py-2.5 rounded-xl bg-emerald-500/95 text-white text-xs font-semibold flex items-center justify-between shadow-2xl backdrop-blur-md animate-fade-in border border-emerald-400/40">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-white shrink-0" />
                  <span>{pasteSuccessNotice}</span>
                </div>
                <button onClick={() => setPasteSuccessNotice(null)} className="text-white/80 hover:text-white p-1">
                  <X size={14} />
                </button>
              </div>
            )}

            {editingId && (
              <div ref={pageEditorRef} className="space-y-6 scroll-mt-24">
                
                {/* BARRA SUPERIOR STICKY: Selector de Destino de Pegado y Acciones */}
                <div className={`sticky top-2 z-30 p-3 sm:p-4 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24]/95 border border-white/10' : 'bg-white/95 border border-zinc-200'} shadow-2xl backdrop-blur-md transition-all`}>
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    
                    {/* Selector de objetivo para pegar imágenes */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-[11px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider mr-1 flex items-center gap-1">
                        <span>📌 Pegar en:</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => setPagePasteTarget('gallery')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          pagePasteTarget === 'gallery'
                            ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                            : 'bg-white/5 hover:bg-white/10 text-zinc-300'
                        }`}
                      >
                        <span>📸 Galería</span>
                        <span className="text-[10px] opacity-75">({panelesImages.length + panelesSelectedFiles.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPagePasteTarget('landingDesktop')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          pagePasteTarget === 'landingDesktop'
                            ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                            : 'bg-white/5 hover:bg-white/10 text-zinc-300'
                        }`}
                      >
                        <span>🖥️ Desktop</span>
                        {landingDesktopImage && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPagePasteTarget('landingMobile')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          pagePasteTarget === 'landingMobile'
                            ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                            : 'bg-white/5 hover:bg-white/10 text-zinc-300'
                        }`}
                      >
                        <span>📱 Mobile</span>
                        {landingMobileImage && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
                      </button>

                      {roles.map((r, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setPagePasteTarget(`role-${i}`)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                            pagePasteTarget === `role-${i}`
                              ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                              : 'bg-white/5 hover:bg-white/10 text-zinc-300'
                          }`}
                        >
                          <span>👥 {r.name || `Rol ${i + 1}`}</span>
                          <span className="text-[10px] opacity-75">({(r.images?.length || 0) + (rolesSelectedFiles[i]?.length || 0)})</span>
                        </button>
                      ))}

                      <button
                        type="button"
                        onClick={() => setPagePasteTarget('auth')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                          pagePasteTarget === 'auth'
                            ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/30'
                            : 'bg-white/5 hover:bg-white/10 text-zinc-300'
                        }`}
                      >
                        <span>🔐 Login/Auth</span>
                        <span className="text-[10px] opacity-75">({authImages.length + authSelectedFiles.length})</span>
                      </button>
                    </div>

                    {/* Botones de acción rápida en la barra sticky */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePasteButtonClick()}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
                        title="Pegar imagen copiada del portapapeles"
                      >
                        <Copy size={14} />
                        <span>📋 Pegar Imagen (Ctrl+V)</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSavingProject}
                        className="px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-all active:scale-95 flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 14px ${themeSettings.primary_color}40`
                        }}
                      >
                        {isSavingProject ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                            <span>Guardando...</span>
                          </>
                        ) : (
                          <>
                            <Save size={14} />
                            <span>Guardar Cambios</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                        }}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                        title="Cerrar editor"
                      >
                        <X size={16} />
                      </button>
                    </div>

                  </div>
                </div>

                {/* CONTENEDOR PRINCIPAL DEL EDITOR */}
                <div className={`p-4 sm:p-6 lg:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-2xl space-y-8`}>
                  
                  {/* Encabezado del Proyecto */}
                  <div className="space-y-4 pb-6 border-b border-white/10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">
                          Editor de Página Completa
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold mt-1">Configuración General de {formData.title || 'Proyecto'}</h2>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5 text-zinc-300">Título del Proyecto</label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition-all focus:outline-none focus:border-primary ${
                            theme === 'dark' ? 'bg-black/30 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                          }`}
                          placeholder="Nombre del proyecto"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5 text-zinc-300">Tecnologías (separadas por coma)</label>
                        <input
                          type="text"
                          value={formData.technologies}
                          onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:border-primary ${
                            theme === 'dark' ? 'bg-black/30 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                          }`}
                          placeholder="Next.js, TypeScript, PostgreSQL, Tailwind..."
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-zinc-300">Descripción Resumida</label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm transition-all focus:outline-none focus:border-primary leading-relaxed ${
                          theme === 'dark' ? 'bg-black/30 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                        }`}
                        rows={2}
                        placeholder="Breve descripción del valor de negocio o meta del proyecto..."
                      />
                    </div>
                  </div>

                  {/* SECCIÓN 1: INTRODUCCIÓN Y CAPTURAS HERO (Desktop y Mobile) */}
                  <div className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                    pagePasteTarget === 'landingDesktop' || pagePasteTarget === 'landingMobile'
                      ? 'border-cyan-500/50 bg-cyan-500/[0.03]'
                      : theme === 'dark' ? 'bg-black/20 border-white/5' : 'bg-zinc-50 border-zinc-200'
                  }`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-base font-bold flex items-center gap-2">
                          <span>1. Sección de Introducción</span>
                          {(pagePasteTarget === 'landingDesktop' || pagePasteTarget === 'landingMobile') && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500 text-black font-mono font-bold">
                              Objetivo Activo
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-zinc-400">Texto principal y capturas destacadas de la interfaz.</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handlePasteButtonClick('landingDesktop')}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-zinc-200 flex items-center gap-1 transition-colors"
                        >
                          <Copy size={12} />
                          <span>Pegar Desktop</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePasteButtonClick('landingMobile')}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-zinc-200 flex items-center gap-1 transition-colors"
                        >
                          <Copy size={12} />
                          <span>Pegar Mobile</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-6">
                        <label className="block text-xs font-semibold mb-1.5 text-zinc-300">Texto de Introducción</label>
                        <textarea
                          value={landingText}
                          onChange={(e) => setLandingText(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm leading-relaxed transition-all focus:outline-none focus:border-primary ${
                            theme === 'dark' ? 'bg-black/40 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
                          }`}
                          rows={6}
                          placeholder="Escribe la introducción detallada del proyecto..."
                        />
                      </div>

                      <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Captura Desktop */}
                        <div
                          onClick={() => setPagePasteTarget('landingDesktop')}
                          className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                            pagePasteTarget === 'landingDesktop'
                              ? 'border-cyan-500 bg-cyan-500/10'
                              : 'border-white/10 hover:border-white/20 bg-black/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-zinc-300 flex items-center gap-1">
                              <span>🖥️ Captura Desktop</span>
                            </span>
                            {landingDesktopImage && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLandingDesktopImage('');
                                  setLandingDesktopFile(null);
                                }}
                                className="text-red-400 hover:text-red-300 p-1 rounded"
                                title="Eliminar"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>

                          {landingDesktopImage ? (
                            <div className="aspect-video w-full rounded-lg overflow-hidden relative group bg-black/50 border border-white/10">
                              <img src={landingDesktopImage} alt="Desktop" className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="aspect-video w-full rounded-lg border-2 border-dashed border-white/20 flex flex-col items-center justify-center p-2 text-center text-zinc-400 hover:text-white transition-colors">
                              <Plus size={22} className="mb-1 text-primary" />
                              <span className="text-[11px] font-semibold">Clic y pega (Ctrl+V)</span>
                              <span className="text-[10px] text-zinc-500">o sube archivo</span>
                            </div>
                          )}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setLandingDesktopFile(f);
                                  setLandingDesktopImage(getSafeFilePreview(f));
                                }
                              }}
                              className="hidden"
                              id="desktop-file-upload"
                            />
                            <label
                              htmlFor="desktop-file-upload"
                              className="flex-1 py-1 px-2 text-center text-[11px] font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer transition-colors"
                            >
                              📁 Subir
                            </label>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePasteButtonClick('landingDesktop');
                              }}
                              className="flex-1 py-1 px-2 text-center text-[11px] font-semibold rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 transition-colors"
                            >
                              📋 Pegar
                            </button>
                          </div>
                        </div>

                        {/* Captura Mobile */}
                        <div
                          onClick={() => setPagePasteTarget('landingMobile')}
                          className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
                            pagePasteTarget === 'landingMobile'
                              ? 'border-cyan-500 bg-cyan-500/10'
                              : 'border-white/10 hover:border-white/20 bg-black/30'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-zinc-300 flex items-center gap-1">
                              <span>📱 Captura Mobile</span>
                            </span>
                            {landingMobileImage && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLandingMobileImage('');
                                  setLandingMobileFile(null);
                                }}
                                className="text-red-400 hover:text-red-300 p-1 rounded"
                                title="Eliminar"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>

                          {landingMobileImage ? (
                            <div className="aspect-video w-full rounded-lg overflow-hidden relative group bg-black/50 border border-white/10">
                              <img src={landingMobileImage} alt="Mobile" className="w-full h-full object-cover" />
                            </div>
                          ) : (
                            <div className="aspect-video w-full rounded-lg border-2 border-dashed border-white/20 flex flex-col items-center justify-center p-2 text-center text-zinc-400 hover:text-white transition-colors">
                              <Plus size={22} className="mb-1 text-primary" />
                              <span className="text-[11px] font-semibold">Clic y pega (Ctrl+V)</span>
                              <span className="text-[10px] text-zinc-500">o sube archivo</span>
                            </div>
                          )}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setLandingMobileFile(f);
                                  setLandingMobileImage(getSafeFilePreview(f));
                                }
                              }}
                              className="hidden"
                              id="mobile-file-upload"
                            />
                            <label
                              htmlFor="mobile-file-upload"
                              className="flex-1 py-1 px-2 text-center text-[11px] font-semibold rounded-lg bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer transition-colors"
                            >
                              📁 Subir
                            </label>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePasteButtonClick('landingMobile');
                              }}
                              className="flex-1 py-1 px-2 text-center text-[11px] font-semibold rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 transition-colors"
                            >
                              📋 Pegar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN 2: GALERÍA DE PANELES */}
                  <div
                    onClick={() => setPagePasteTarget('gallery')}
                    className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                      pagePasteTarget === 'gallery'
                        ? 'border-cyan-500/50 bg-cyan-500/[0.03]'
                        : theme === 'dark' ? 'bg-black/20 border-white/5' : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold">2. Sección de Galería de Pantallas</h3>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-white/10 text-cyan-400">
                            {panelesImages.length + panelesSelectedFiles.length} capturas
                          </span>
                          {pagePasteTarget === 'gallery' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500 text-black font-mono font-bold">
                              Objetivo Activo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">Capturas completas de las vistas, reportes y dashboards.</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePasteButtonClick('gallery');
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors flex items-center gap-1.5"
                        >
                          <Copy size={13} />
                          <span>📋 Pegar aquí (Ctrl+V)</span>
                        </button>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files) setPanelesSelectedFiles([...panelesSelectedFiles, ...Array.from(e.target.files)]);
                          }}
                          className="hidden"
                          id="paneles-upload-btn"
                        />
                        <label
                          htmlFor="paneles-upload-btn"
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                          <Plus size={13} />
                          <span>📁 Subir Archivos</span>
                        </label>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-xs font-semibold mb-1 text-zinc-300">Descripción de la Galería</label>
                      <textarea
                        value={panelesText}
                        onChange={(e) => setPanelesText(e.target.value)}
                        className={`w-full px-3.5 py-2 rounded-xl border text-sm transition-all focus:outline-none focus:border-primary ${
                          theme === 'dark' ? 'bg-black/40 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
                        }`}
                        rows={2}
                        placeholder="Explica qué muestran las pantallas principales de esta galería..."
                      />
                    </div>

                    {/* Grid de imágenes de la galería */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                      {(() => {
                        const allGallery = [
                          ...panelesImages.map((img, idx) => ({ src: img, isNew: false, originalIndex: idx })),
                          ...panelesSelectedFiles.map((file, idx) => ({ src: getSafeFilePreview(file), isNew: true, originalIndex: idx }))
                        ];

                        return allGallery.map((imgItem, idx) => (
                          <div key={idx} className="aspect-video rounded-xl overflow-hidden relative group bg-black/40 border border-white/10 shadow-sm">
                            <img src={imgItem.src} alt={`Galería ${idx + 1}`} className="w-full h-full object-cover" />
                            {imgItem.isNew && (
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-black">
                                NUEVA
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (imgItem.isNew) {
                                  setPanelesSelectedFiles(panelesSelectedFiles.filter((_, i) => i !== imgItem.originalIndex));
                                } else {
                                  setPanelesImages(panelesImages.filter((_, i) => i !== imgItem.originalIndex));
                                }
                              }}
                              className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white shadow-md transition-all sm:opacity-0 sm:group-hover:opacity-100"
                              title="Eliminar imagen"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ));
                      })()}

                      {/* Caja de subida directa */}
                      <label
                        htmlFor="paneles-upload-btn"
                        className="aspect-video rounded-xl border-2 border-dashed border-white/20 hover:border-cyan-400/60 bg-black/20 flex flex-col items-center justify-center p-2 text-center text-zinc-400 hover:text-white cursor-pointer transition-all"
                      >
                        <Plus size={20} className="text-primary mb-1" />
                        <span className="text-[11px] font-semibold">+ Agregar Imagen</span>
                        <span className="text-[10px] text-zinc-500">o Ctrl+V</span>
                      </label>
                    </div>
                  </div>

                  {/* SECCIÓN 3: EQUIPO Y ROLES DEL SISTEMA (Cards ordenadas, adiós a las columnas infinitas) */}
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold flex items-center gap-2">
                          <span>3. Sección de Roles / Módulos de Usuario</span>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-white/10 text-cyan-400">
                            {roles.length} roles
                          </span>
                        </h3>
                        <p className="text-xs text-zinc-400">Vistas según el perfil de usuario (ej. Administrador, Vendedor, Cliente).</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setRoles([...roles, { name: '', description: '', images: [] }]);
                          setRolesNewImageUrls([...rolesNewImageUrls, '']);
                          setRolesSelectedFiles([...rolesSelectedFiles, []]);
                        }}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-all flex items-center gap-1.5 active:scale-95 self-start sm:self-auto"
                      >
                        <Plus size={14} />
                        <span>+ Agregar Nuevo Rol</span>
                      </button>
                    </div>

                    {/* Grid de Roles: 1 o 2 columnas balanceadas */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {roles.map((role, roleIndex) => {
                        const isTarget = pagePasteTarget === `role-${roleIndex}`;
                        const roleAllImages = [
                          ...(role.images || []).map((img, idx) => ({ src: img, isNew: false, originalIndex: idx })),
                          ...(rolesSelectedFiles[roleIndex] || []).map((file, idx) => ({ src: getSafeFilePreview(file), isNew: true, originalIndex: idx }))
                        ];

                        return (
                          <div
                            key={roleIndex}
                            onClick={() => setPagePasteTarget(`role-${roleIndex}`)}
                            className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                              isTarget
                                ? 'border-cyan-500/60 bg-cyan-500/[0.04]'
                                : theme === 'dark' ? 'bg-black/30 border-white/10' : 'bg-white border-zinc-200'
                            } shadow-md space-y-3`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 flex-1">
                                <span className="text-base">👤</span>
                                <input
                                  type="text"
                                  value={role.name}
                                  onChange={(e) => {
                                    const next = [...roles];
                                    next[roleIndex].name = e.target.value;
                                    setRoles(next);
                                  }}
                                  className={`flex-1 px-3 py-1.5 rounded-lg border text-sm font-bold transition-all focus:outline-none focus:border-primary ${
                                    theme === 'dark' ? 'bg-black/40 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                                  }`}
                                  placeholder="Ej: DUEÑO, VENDEDOR, CLIENTE"
                                />
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePasteButtonClick(`role-${roleIndex}`);
                                  }}
                                  className="px-2 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors flex items-center gap-1"
                                  title="Pegar imagen en este rol"
                                >
                                  <Copy size={11} />
                                  <span>Pegar</span>
                                </button>

                                <input
                                  type="file"
                                  multiple
                                  accept="image/*"
                                  onChange={(e) => {
                                    if (e.target.files) {
                                      const newFiles = [...rolesSelectedFiles];
                                      newFiles[roleIndex] = [...(newFiles[roleIndex] || []), ...Array.from(e.target.files)];
                                      setRolesSelectedFiles(newFiles);
                                    }
                                  }}
                                  className="hidden"
                                  id={`role-upload-${roleIndex}`}
                                />
                                <label
                                  htmlFor={`role-upload-${roleIndex}`}
                                  className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-white/20 text-zinc-300 cursor-pointer transition-colors"
                                >
                                  📁 Subir
                                </label>

                                {roles.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setRoles(roles.filter((_, i) => i !== roleIndex));
                                      setRolesSelectedFiles(prev => prev.filter((_, i) => i !== roleIndex));
                                      setRolesNewImageUrls(prev => prev.filter((_, i) => i !== roleIndex));
                                    }}
                                    className="p-1 rounded-lg text-red-400 hover:text-white hover:bg-red-500/20 transition-colors"
                                    title="Eliminar rol"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                )}
                              </div>
                            </div>

                            <textarea
                              value={role.description}
                              onChange={(e) => {
                                const next = [...roles];
                                next[roleIndex].description = e.target.value;
                                setRoles(next);
                              }}
                              className={`w-full px-3 py-2 rounded-lg border text-xs transition-all focus:outline-none focus:border-primary leading-relaxed ${
                                theme === 'dark' ? 'bg-black/30 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                              }`}
                              rows={2}
                              placeholder="Responsabilidades y accesos de este rol..."
                            />

                            {/* Grid compacto de imágenes del rol */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                                <span>Capturas asignadas ({roleAllImages.length})</span>
                                {isTarget && <span className="text-cyan-400 font-bold">Pegado activo aquí</span>}
                              </div>

                              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                                {roleAllImages.map((img, imgIdx) => (
                                  <div key={imgIdx} className="aspect-square rounded-lg overflow-hidden relative group bg-black/50 border border-white/10">
                                    <img src={img.src} alt="" className="w-full h-full object-cover" />
                                    {img.isNew && (
                                      <span className="absolute top-1 left-1 px-1 py-0.2 rounded text-[8px] font-bold bg-amber-400 text-black">
                                        NUEVA
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (img.isNew) {
                                          const next = [...rolesSelectedFiles];
                                          next[roleIndex] = (next[roleIndex] || []).filter((_, i) => i !== img.originalIndex);
                                          setRolesSelectedFiles(next);
                                        } else {
                                          const next = [...roles];
                                          next[roleIndex].images = next[roleIndex].images.filter((_, i) => i !== img.originalIndex);
                                          setRoles(next);
                                        }
                                      }}
                                      className="absolute top-1 right-1 p-1 rounded bg-red-600 text-white shadow transition-all sm:opacity-0 sm:group-hover:opacity-100"
                                      title="Eliminar"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </div>
                                ))}

                                <label
                                  htmlFor={`role-upload-${roleIndex}`}
                                  className="aspect-square rounded-lg border-2 border-dashed border-white/20 hover:border-cyan-400 bg-black/20 flex flex-col items-center justify-center text-center text-zinc-400 hover:text-white cursor-pointer transition-colors"
                                >
                                  <Plus size={16} className="text-primary mb-0.5" />
                                  <span className="text-[10px] font-semibold">+ Foto</span>
                                </label>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECCIÓN 4: AUTENTICACIÓN Y SEGURIDAD */}
                  <div
                    onClick={() => setPagePasteTarget('auth')}
                    className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                      pagePasteTarget === 'auth'
                        ? 'border-cyan-500/50 bg-cyan-500/[0.03]'
                        : theme === 'dark' ? 'bg-black/20 border-white/5' : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold">4. Sección de Autenticación y Seguridad</h3>
                          <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-white/10 text-cyan-400">
                            {authImages.length + authSelectedFiles.length} capturas
                          </span>
                          {pagePasteTarget === 'auth' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500 text-black font-mono font-bold">
                              Objetivo Activo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-0.5">Pantallas de login, registro, 2FA y control de permisos.</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePasteButtonClick('auth');
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 transition-colors flex items-center gap-1.5"
                        >
                          <Copy size={13} />
                          <span>📋 Pegar aquí (Ctrl+V)</span>
                        </button>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files) setAuthSelectedFiles([...authSelectedFiles, ...Array.from(e.target.files)]);
                          }}
                          className="hidden"
                          id="auth-upload-btn"
                        />
                        <label
                          htmlFor="auth-upload-btn"
                          className="px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer transition-colors flex items-center gap-1.5"
                        >
                          <Plus size={13} />
                          <span>📁 Subir Archivos</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-5">
                        <label className="block text-xs font-semibold mb-1 text-zinc-300">Descripción del Sistema de Autenticación</label>
                        <textarea
                          value={authText}
                          onChange={(e) => setAuthText(e.target.value)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm leading-relaxed transition-all focus:outline-none focus:border-primary ${
                            theme === 'dark' ? 'bg-black/40 border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
                          }`}
                          rows={4}
                          placeholder="Describe el flujo de autenticación, JWT, roles o políticas de acceso..."
                        />
                      </div>

                      <div className="lg:col-span-7">
                        <label className="block text-xs font-semibold mb-1 text-zinc-300">Capturas de Autenticación</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {(() => {
                            const allAuth = [
                              ...authImages.map((img, idx) => ({ src: img, isNew: false, originalIndex: idx })),
                              ...authSelectedFiles.map((file, idx) => ({ src: getSafeFilePreview(file), isNew: true, originalIndex: idx }))
                            ];

                            return allAuth.map((imgItem, idx) => (
                              <div key={idx} className="aspect-square rounded-xl overflow-hidden relative group bg-black/40 border border-white/10 shadow-sm">
                                <img src={imgItem.src} alt="" className="w-full h-full object-cover" />
                                {imgItem.isNew && (
                                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-black">
                                    NUEVA
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (imgItem.isNew) {
                                      setAuthSelectedFiles(authSelectedFiles.filter((_, i) => i !== imgItem.originalIndex));
                                    } else {
                                      setAuthImages(authImages.filter((_, i) => i !== imgItem.originalIndex));
                                    }
                                  }}
                                  className="absolute top-1.5 right-1.5 p-1.5 rounded-lg bg-red-600/90 hover:bg-red-600 text-white shadow-md transition-all sm:opacity-0 sm:group-hover:opacity-100"
                                  title="Eliminar"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ));
                          })()}

                          <label
                            htmlFor="auth-upload-btn"
                            className="aspect-square rounded-xl border-2 border-dashed border-white/20 hover:border-cyan-400/60 bg-black/20 flex flex-col items-center justify-center p-2 text-center text-zinc-400 hover:text-white cursor-pointer transition-all"
                          >
                            <Plus size={20} className="text-primary mb-1" />
                            <span className="text-[11px] font-semibold">+ Agregar</span>
                            <span className="text-[10px] text-zinc-500">o Ctrl+V</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BARRA INFERIOR DE GUARDADO */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-6 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={isSavingProject}
                      className="w-full sm:flex-1 py-3.5 px-6 rounded-xl font-bold text-sm shadow-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: themeSettings.primary_color,
                        color: themeSettings.primary_foreground,
                        boxShadow: `0 4px 24px ${themeSettings.primary_color}40`
                      }}
                    >
                      {isSavingProject ? (
                        <>
                          <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                          <span>Guardando cambios...</span>
                        </>
                      ) : (
                        <>
                          <Check size={18} />
                          <span>Guardar Todos los Cambios en la Página</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                      }}
                      className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-300 font-semibold text-sm transition-all"
                    >
                      Cancelar
                    </button>
                  </div>

                </div>
              </div>
            )}

            {/* Projects List */}
            {projects.filter(hasPageContent).map((project) => (
              <div key={project.id} className={`${theme === 'dark' ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d]' : 'bg-gradient-to-br from-white to-blue-50/20'} p-6 rounded-2xl ${theme === 'dark' ? 'border border-primary/30' : 'border border-blue-200/60'} shadow-2xl`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{project.title}</h3>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleEdit(project)}
                      className="px-4 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/50 transition-all duration-300 text-primary font-medium"
                    >
                      Editar Página
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/50 transition-all duration-300"
                    >
                      <Trash2 size={16} className="text-red-400" />
                    </button>
                  </div>
                </div>
                <p className={`mb-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{project.description}</p>
                <a
                  href={`/project/${project.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/50 transition-all duration-300 text-primary font-medium"
                >
                  <ExternalLink size={16} />
                  Ver Página Completa
                </a>
              </div>
            ))}
          </div>
        )}

        {/* Companies Tab */}
        {activeTab === 'companies' && (
          <div className="space-y-6">
            <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d]' : 'bg-gradient-to-br from-blue-50/30 to-white'} p-6 rounded-2xl ${theme === 'dark' ? 'border border-primary/30' : 'border border-blue-200/60'} shadow-2xl`}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Users size={20} className="text-white" />
                </div>
                <h2 className="text-2xl font-bold">Gestionar Empresas</h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
                <input
                  type="text"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  placeholder="Nombre de la empresa"
                  className={`flex-1 px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                />
                <button
                  onClick={async () => {
                    if (!newCompany.trim()) return;
                    try {
                      const res = await fetch('/api/companies', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: newCompany.trim() })
                      });
                      if (res.ok) {
                        const data = await res.json();
                        setCompanies([...companies, data[0]]);
                        setNewCompany('');
                      } else {
                        const err = await res.json();
                        alert('Error: ' + (err.error || 'No se pudo guardar'));
                      }
                    } catch (e) {
                      alert('Error de red: ' + (e instanceof Error ? e.message : 'desconocido'));
                    }
                  }}
                  className="flex items-center justify-center gap-2 px-6 py-3 min-h-[44px] rounded-xl bg-primary text-white font-semibold hover:bg-primary/80 active:scale-[0.98] transition-all duration-300 shadow-md shadow-primary/20 flex-shrink-0"
                >
                  <Plus size={20} />
                  Agregar
                </button>
              </div>

              <div className="space-y-3">
                {companies.length === 0 ? (
                  <p className={`text-center py-8 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                    No hay empresas registradas. Agrega la primera empresa arriba.
                  </p>
                ) : (
                  companies.map((company) => (
                    <div key={company.id} className={`flex items-center justify-between p-4 rounded-xl ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border ${theme === 'dark' ? 'border-white/10' : 'border-blue-100'}`}>
                      <span className={`font-medium break-words pr-3 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{company.name}</span>
                      <button
                        onClick={async () => {
                          await fetch(`/api/companies?id=${company.id}`, { method: 'DELETE' });
                          setCompanies(companies.filter(c => c.id !== company.id));
                        }}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/50 transition-all duration-300 flex-shrink-0"
                        title="Eliminar empresa"
                      >
                        <Trash2 size={16} className="text-red-400" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Testimonials Tab */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            <div className="flex justify-end mb-6">
              <button
                onClick={() => {
                  setEditingTestimonialId(null);
                  setTestimonialForm({ name: '', role: '', company: '', message: '', rating: 5, image: '', is_visible: true });
                  setShowTestimonialModal(true);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-xl transition-all duration-300 active:scale-98 cursor-pointer"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                }}
              >
                <Plus size={20} />
                Nueva Recomendación
              </button>
            </div>

            {showTestimonialModal && (
              <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowTestimonialModal(false);
                    setEditingTestimonialId(null);
                  }
                }}
              >
                <div className={`relative w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl ${theme === 'dark' ? 'bg-[#151c2c] border border-primary/30' : 'bg-white border border-blue-200'} shadow-2xl overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-color shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shrink-0">
                        <MessageSquare size={20} className="text-white" />
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold">{editingTestimonialId ? 'Editar Recomendación' : 'Nueva Recomendación'}</h2>
                    </div>

                    <button
                      onClick={() => { setShowTestimonialModal(false); setEditingTestimonialId(null); }}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      aria-label="Cerrar"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const method = editingTestimonialId ? 'PUT' : 'POST';
                    const url = '/api/testimonials';
                    const body = editingTestimonialId
                      ? { id: editingTestimonialId, ...testimonialForm }
                      : testimonialForm;

                    const res = await fetch(url, {
                      method,
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(body)
                    });

                    if (res.ok) {
                      setShowTestimonialModal(false);
                      setEditingTestimonialId(null);
                      setTestimonialForm({ name: '', role: '', company: '', message: '', rating: 5, image: '', is_visible: true });
                      loadData();
                    }
                  }} className="flex flex-col min-h-0 flex-1">
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                      <div>
                        <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Nombre</label>
                        <input type="text" value={testimonialForm.name}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, name: e.target.value })}
                          className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                          placeholder="Nombre de la persona" required />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Cargo / Rol</label>
                          <input type="text" value={testimonialForm.role}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, role: e.target.value })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                            placeholder="CEO, Gerente, etc." />
                        </div>
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Empresa</label>
                          <input type="text" value={testimonialForm.company}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                            placeholder="Nombre de la empresa" />
                        </div>
                      </div>
                      <div>
                        <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Mensaje / Recomendación</label>
                        <textarea value={testimonialForm.message}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, message: e.target.value })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                          rows={3} placeholder="Escribe la recomendación..." required />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Rating (1-5)</label>
                          <select value={testimonialForm.rating}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} {n === 1 ? 'Estrella' : 'Estrellas'}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>URL de Foto (opcional)</label>
                          <input type="url" value={testimonialForm.image}
                            onChange={(e) => setTestimonialForm({ ...testimonialForm, image: e.target.value })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                            placeholder="https://ejemplo.com/foto.jpg" />
                        </div>
                      </div>
                      <div className="flex items-center gap-3 pt-2">
                        <input type="checkbox" id="testim-vis" checked={testimonialForm.is_visible}
                          onChange={(e) => setTestimonialForm({ ...testimonialForm, is_visible: e.target.checked })}
                          className="w-5 h-5 rounded border-gray-600 text-primary focus:ring-primary/40 cursor-pointer" />
                        <label htmlFor="testim-vis" className={`text-sm font-semibold cursor-pointer ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Visible en la página</label>
                      </div>
                    </div>

                    <div className={`p-4 sm:p-5 border-t ${theme === 'dark' ? 'border-primary/20 bg-[#121824]' : 'border-blue-100 bg-gray-50/70'} flex items-center justify-end gap-3 shrink-0`}>
                      <button
                        type="button"
                        onClick={() => { setShowTestimonialModal(false); setEditingTestimonialId(null); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold border ${theme === 'dark' ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:bg-gray-100'} transition-all min-h-[44px]`}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all min-h-[44px] cursor-pointer"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                        }}
                      >
                        {editingTestimonialId ? 'Guardar Cambios' : 'Crear Recomendación'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {testimonials.length === 0 ? (
                <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                  <MessageSquare size={48} className="mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-light">No hay recomendaciones aún.</p>
                </div>
              ) : (
                testimonials.map((t) => (
                  <div key={t.id} className={`${theme === 'dark' ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d]' : 'bg-gradient-to-br from-white to-blue-50/20'} p-4 sm:p-6 rounded-2xl ${theme === 'dark' ? 'border border-primary/30' : 'border border-blue-200/60'} shadow-xl`}>
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {t.image ? (
                          <img src={t.image} alt={t.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                            <span className="text-primary font-bold text-base">{t.name.charAt(0)}</span>
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className={`text-base font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{t.name}</h3>
                          <p className={`text-xs truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>{[t.role, t.company].filter(Boolean).join(' — ')}</p>
                          <div className="flex gap-1 mt-1" aria-label={`${t.rating} de 5`}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                className={`w-1.5 h-1.5 rounded-full ${i < t.rating ? 'bg-amber-400' : 'bg-gray-500/30'}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <span className={`px-2.5 py-1 text-xs rounded-lg font-medium ${t.is_visible ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'}`}>
                          {t.is_visible ? 'Visible' : 'Oculta'}
                        </span>
                        <button onClick={() => {
                          setEditingTestimonialId(t.id);
                          setTestimonialForm({ name: t.name, role: t.role || '', company: t.company || '', message: t.message, rating: t.rating, image: t.image || '', is_visible: t.is_visible });
                          setShowTestimonialModal(true);
                        }} className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 hover:border-yellow-500/50 transition-all duration-300" title="Editar">
                          <Edit2 size={16} className="text-yellow-400" />
                        </button>
                        <button onClick={async () => {
                          await fetch(`/api/testimonials?id=${t.id}`, { method: 'DELETE' });
                          loadData();
                        }} className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/50 transition-all duration-300" title="Eliminar">
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'} italic leading-relaxed break-words`}>&quot;{t.message}&quot;</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Experience Tab */}
        {activeTab === 'experience' && (
          <div className="space-y-6">
            {/* Experience Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Experiencia y Trayectoria</h2>
                <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Gestiona tu historial laboral, académico y certificaciones
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingTimelineId(null);
                  setTimelineForm({ title: '', subtitle: '', description: '', date: '', type: 'work', sort_order: timelineEvents.length + 1 });
                  setShowTimelineModal(true);
                }}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 active:scale-98 cursor-pointer"
                style={{
                  backgroundColor: themeSettings.primary_color,
                  color: themeSettings.primary_foreground,
                  boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                }}
              >
                <Plus size={18} />
                <span>Nueva Entrada</span>
              </button>
            </div>

            {showTimelineModal && (
              <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    setShowTimelineModal(false);
                    setEditingTimelineId(null);
                  }
                }}
              >
                <div className={`relative w-full sm:max-w-2xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl ${theme === 'dark' ? 'bg-[#151c2c] border border-primary/30' : 'bg-white border border-blue-200'} shadow-2xl overflow-hidden`}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border-color shrink-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${timelineForm.type === 'work' ? 'bg-gradient-to-br from-cyan-500 to-blue-600' : 'bg-gradient-to-br from-purple-500 to-pink-500'}`}>
                        {timelineForm.type === 'work' ? <Briefcase size={20} className="text-white" /> : <GraduationCap size={20} className="text-white" />}
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold">{editingTimelineId ? 'Editar Entrada' : 'Nueva Entrada'}</h2>
                    </div>

                    <button
                      onClick={() => { setShowTimelineModal(false); setEditingTimelineId(null); }}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      aria-label="Cerrar"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const method = editingTimelineId ? 'PUT' : 'POST';
                    const url = '/api/timeline';
                    const body = editingTimelineId
                      ? { id: editingTimelineId, ...timelineForm }
                      : timelineForm;

                    const res = await fetch(url, {
                      method,
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(body)
                    });

                    if (res.ok) {
                      setShowTimelineModal(false);
                      setEditingTimelineId(null);
                      setTimelineForm({ title: '', subtitle: '', description: '', date: '', type: 'work', sort_order: 0 });
                      loadData();
                    }
                  }} className="flex flex-col min-h-0 flex-1">
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                      <div>
                        <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Título</label>
                        <input type="text" value={timelineForm.title}
                          onChange={(e) => setTimelineForm({ ...timelineForm, title: e.target.value })}
                          className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                          placeholder="Desarrollador Full-Stack" required />
                      </div>
                      <div>
                        <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Subtítulo / Empresa</label>
                        <input type="text" value={timelineForm.subtitle}
                          onChange={(e) => setTimelineForm({ ...timelineForm, subtitle: e.target.value })}
                          className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                          placeholder="Empresa - Cargo" required />
                      </div>
                      <div>
                        <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Descripción</label>
                        <textarea value={timelineForm.description}
                          onChange={(e) => setTimelineForm({ ...timelineForm, description: e.target.value })}
                          className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                          rows={3} placeholder="Describe tu experiencia..." />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Fecha</label>
                          <input type="text" value={timelineForm.date}
                            onChange={(e) => setTimelineForm({ ...timelineForm, date: e.target.value })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                            placeholder="2025 — Presente" required />
                        </div>
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Tipo</label>
                          <select value={timelineForm.type}
                            onChange={(e) => setTimelineForm({ ...timelineForm, type: e.target.value as 'work' | 'education' })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            <option value="work">Trabajo / Experiencia</option>
                            <option value="education">Educación</option>
                          </select>
                        </div>
                        <div>
                          <label className={`block mb-1.5 text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Orden</label>
                          <input type="number" value={timelineForm.sort_order}
                            onChange={(e) => setTimelineForm({ ...timelineForm, sort_order: parseInt(e.target.value) || 0 })}
                            className={`w-full px-4 py-3 min-h-[44px] ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
                            min={0} />
                        </div>
                      </div>
                    </div>

                    <div className={`p-4 sm:p-5 border-t ${theme === 'dark' ? 'border-primary/20 bg-[#121824]' : 'border-blue-100 bg-gray-50/70'} flex items-center justify-end gap-3 shrink-0`}>
                      <button
                        type="button"
                        onClick={() => { setShowTimelineModal(false); setEditingTimelineId(null); }}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold border ${theme === 'dark' ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:bg-gray-100'} transition-all min-h-[44px]`}
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 rounded-xl text-sm font-semibold shadow-lg transition-all min-h-[44px] cursor-pointer"
                        style={{
                          backgroundColor: themeSettings.primary_color,
                          color: themeSettings.primary_foreground,
                          boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                        }}
                      >
                        {editingTimelineId ? 'Guardar Cambios' : 'Crear Entrada'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Timeline Search & Filter Toolbar */}
            <div className={`p-4 sm:p-5 rounded-2xl ${
              theme === 'dark' 
                ? 'bg-[#151c2c] border border-primary/20' 
                : 'bg-white border border-blue-100 shadow-sm'
            } space-y-4`}>
              {/* Row 1: Search input */}
              <div className="relative flex items-center">
                <Search size={18} className="absolute left-3.5 text-text-muted pointer-events-none" />
                <input
                  type="text"
                  value={timelineSearchQuery}
                  onChange={(e) => setTimelineSearchQuery(e.target.value)}
                  placeholder="Buscar por cargo, empresa, institución, fecha o descripción..."
                  className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border focus:outline-none focus:border-primary transition-all ${
                    theme === 'dark'
                      ? 'bg-[#0f1419] border-white/10 text-white placeholder-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:bg-white'
                  }`}
                />
                {timelineSearchQuery && (
                  <button
                    onClick={() => setTimelineSearchQuery('')}
                    className="absolute right-3 p-1 rounded-lg hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Row 2: Filter tabs / chips */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-border-color">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-xs font-semibold text-text-muted flex items-center gap-1.5 mr-1">
                    <Filter size={13} className="text-primary" />
                    <span>Tipo:</span>
                  </span>

                  <button
                    onClick={() => setTimelineFilterType('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      timelineFilterType === 'all'
                        ? 'bg-primary text-white shadow-md shadow-primary/20'
                        : theme === 'dark'
                          ? 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Todos ({timelineEvents.length})
                  </button>

                  <button
                    onClick={() => setTimelineFilterType('work')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      timelineFilterType === 'work'
                        ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                        : theme === 'dark'
                          ? 'bg-white/5 text-gray-400 hover:text-cyan-300 hover:bg-white/10'
                          : 'bg-gray-100 text-gray-600 hover:bg-cyan-50 hover:text-cyan-600'
                    }`}
                  >
                    <Briefcase size={13} />
                    <span>Laboral ({timelineEvents.filter(e => e.type === 'work').length})</span>
                  </button>

                  <button
                    onClick={() => setTimelineFilterType('education')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      timelineFilterType === 'education'
                        ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                        : theme === 'dark'
                          ? 'bg-white/5 text-gray-400 hover:text-purple-300 hover:bg-white/10'
                          : 'bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                    }`}
                  >
                    <GraduationCap size={13} />
                    <span>Educación ({timelineEvents.filter(e => e.type === 'education').length})</span>
                  </button>
                </div>

                {/* Counter & Clear */}
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-text-secondary">
                    Mostrando <strong className="text-primary font-bold">{filteredTimelineEvents.length}</strong> de {timelineEvents.length}
                  </span>
                  {(timelineSearchQuery || timelineFilterType !== 'all') && (
                    <button
                      onClick={() => {
                        setTimelineSearchQuery('');
                        setTimelineFilterType('all');
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all cursor-pointer"
                    >
                      Limpiar filtros
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {filteredTimelineEvents.length === 0 ? (
                <div className={`text-center py-12 px-4 rounded-2xl border ${
                  theme === 'dark' ? 'bg-[#151c2c] border-primary/20 text-gray-400' : 'bg-white border-blue-100 text-gray-500 shadow-sm'
                }`}>
                  <Calendar size={44} className="mx-auto mb-3 opacity-30 text-primary" />
                  <p className="text-base font-semibold mb-1">No se encontraron entradas</p>
                  <p className="text-xs text-text-muted mb-4">Ningún registro coincide con la búsqueda o el filtro seleccionado.</p>
                  {(timelineSearchQuery || timelineFilterType !== 'all') && (
                    <button
                      onClick={() => { setTimelineSearchQuery(''); setTimelineFilterType('all'); }}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition-all cursor-pointer"
                    >
                      Restablecer filtros
                    </button>
                  )}
                </div>
              ) : (
                filteredTimelineEvents.map((event) => (
                  <div 
                    key={event.id} 
                    className={`${theme === 'dark' ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d]' : 'bg-gradient-to-br from-white to-blue-50/20'} p-4 sm:p-6 rounded-2xl ${theme === 'dark' ? 'border border-primary/30' : 'border border-blue-200/60'} shadow-xl`}
                  >
                    {/* Header: Icon, Titles, and Actions */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 ${event.type === 'work' ? 'bg-cyan-500/20' : 'bg-purple-500/20'}`}>
                          {event.type === 'work' ? <Briefcase size={20} className="text-cyan-400" /> : <GraduationCap size={20} className="text-purple-400" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className={`text-base sm:text-lg font-bold break-words leading-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {event.title}
                          </h3>
                          <p className={`text-xs sm:text-sm mt-0.5 break-words ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {event.subtitle}
                          </p>
                        </div>
                      </div>

                      {/* Action Buttons: 44x44px touch targets */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button 
                          onClick={() => {
                            setEditingTimelineId(event.id);
                            setTimelineForm({
                              title: event.title,
                              subtitle: event.subtitle,
                              description: event.description || '',
                              date: event.date,
                              type: event.type,
                              sort_order: event.sort_order
                            });
                            setShowTimelineModal(true);
                          }} 
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 flex items-center justify-center transition-all"
                          aria-label="Editar experiencia"
                        >
                          <Edit2 size={16} className="text-yellow-400" />
                        </button>
                        <button 
                          onClick={async () => {
                            if (confirm('¿Estás seguro de eliminar esta entrada?')) {
                              await fetch(`/api/timeline?id=${event.id}`, { method: 'DELETE' });
                              loadData();
                            }
                          }} 
                          className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 flex items-center justify-center transition-all"
                          aria-label="Eliminar experiencia"
                        >
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </div>

                    {/* Metadata chips: Date and Type - wraps naturally, zero overflow */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-cyan-400">
                        <Calendar size={13} />
                        <span>{event.date}</span>
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg ${
                        event.type === 'work'
                          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                          : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      }`}>
                        {event.type === 'work' ? 'Experiencia Laboral' : 'Educación'}
                      </span>
                    </div>

                    {/* Description */}
                    {event.description && (
                      <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} text-xs sm:text-sm leading-relaxed break-words`}>
                        {event.description}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Intrusiones Tab */}
        {activeTab === 'intrusiones' && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h2 className={`text-2xl font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Registro de Intrusiones</h2>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {intrusionThreats > 0
                    ? `${intrusionThreats} amenaza(s) real(es) de ${intrusionLogs.length} eventos registrados.`
                    : 'Sin amenazas reales detectadas.'}{' '}
                  El ruido de bots, monitores e IPs locales ya no se guarda.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => purgeIntrusionLogs('noise')}
                  disabled={intrusionBusy}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    theme === 'dark' ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Limpiar ruido ({intrusionCounts.ignore})
                </button>
                <button
                  onClick={() => purgeIntrusionLogs('old')}
                  disabled={intrusionBusy}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    theme === 'dark' ? 'border-white/10 text-gray-300 hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Borrar +90 días
                </button>
                <button
                  onClick={() => purgeIntrusionLogs('all')}
                  disabled={intrusionBusy}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 transition-colors disabled:opacity-50"
                >
                  Borrar todo
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {([
                ['all', `Todas (${intrusionLogs.length})`],
                ['threats', `Amenazas (${intrusionThreats})`],
                ['low', `Bajas (${intrusionCounts.low})`],
                ['noise', `Ruido (${intrusionCounts.ignore})`],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setIntrusionFilter(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    intrusionFilter === key
                      ? 'bg-primary/15 text-primary border-primary/40'
                      : theme === 'dark'
                        ? 'border-white/10 text-gray-400 hover:bg-white/5'
                        : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {intrusionLogs.length === 0 ? (
              <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                <ShieldAlert size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-light">No hay intrusiones registradas.</p>
              </div>
            ) : intrusionView.length === 0 ? (
              <div className={`text-center py-16 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                <ShieldAlert size={48} className="mx-auto mb-4 opacity-30" />
                <p className="text-lg font-light">No hay eventos en este filtro.</p>
              </div>
            ) : (
              <>
                {/* Mobile Card View (< sm) */}
                <div className="sm:hidden space-y-3">
                  {intrusionView.map((log) => {
                    const isExpanded = expandedIntrusion === log.id;
                    const threat = getIntrusionThreat(log);
                    return (
                      <div
                        key={log.id}
                        className={`p-4 rounded-2xl border ${
                          theme === 'dark' ? 'bg-[#151c2c] border-primary/20' : 'bg-white border-blue-100'
                        } shadow-sm`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-xs font-bold text-cyan-400">{log.ip}</span>
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${LEVEL_STYLE[threat.level]}`}>
                              {LEVEL_LABEL[threat.level]}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              log.path.includes('failed')
                                ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            }`}>
                              {log.path.replace('/admin', '') || '/'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-text-muted mb-2">
                          <span className="truncate max-w-[180px]">
                            {log.location
                              ? [log.location.city, log.location.country].filter(Boolean).join(', ')
                              : 'Ubicación desconocida'}
                          </span>
                          <span className="font-mono text-[11px]">
                            {new Date(log.created_at).toLocaleDateString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>

                        <button
                          onClick={() => setExpandedIntrusion(isExpanded ? null : log.id)}
                          className="w-full py-1.5 text-[11px] font-medium text-primary hover:bg-primary/5 rounded-lg flex items-center justify-center gap-1 transition-colors"
                        >
                          <span>{isExpanded ? 'Ocultar detalles' : 'Ver detalles técnicos'}</span>
                          <ChevronDown size={12} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-border-subtle text-[11px] space-y-1.5 font-mono text-text-muted">
                            <p><strong className="text-text-primary">Ruta:</strong> {log.path}</p>
                            <p><strong className="text-text-primary">Nivel:</strong> {LEVEL_LABEL[threat.level]} ({threat.score}/100)</p>
                            <p><strong className="text-text-primary">Motivos:</strong> {threat.reasons.join(' · ')}</p>
                            <p><strong className="text-text-primary">ISP:</strong> {log.location?.isp || '—'}</p>
                            <p className="break-all"><strong className="text-text-primary">User-Agent:</strong> {log.user_agent || '—'}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table View (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className={`w-full text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                  <thead>
                    <tr className={`${theme === 'dark' ? 'bg-[#1e2432]' : 'bg-blue-50/30'} border-b ${theme === 'dark' ? 'border-primary/20' : 'border-blue-200/60'}`}>
                      <th className="px-4 py-3 text-left font-semibold">IP</th>
                      <th className="px-4 py-3 text-left font-semibold">Nivel</th>
                      <th className="px-4 py-3 text-left font-semibold">Ubicación</th>
                      <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Path</th>
                      <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">User-Agent</th>
                      <th className="px-4 py-3 text-right font-semibold">Fecha</th>
                      <th className="px-4 py-3 text-right font-semibold w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {intrusionView.map((log) => (
                      <React.Fragment key={log.id}>
                      <tr
                        className={`border-b ${theme === 'dark' ? 'border-primary/10 hover:bg-white/5' : 'border-blue-100 hover:bg-blue-50'} transition-colors ${expandedIntrusion === log.id ? theme === 'dark' ? 'bg-white/5' : 'bg-blue-50/30' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs">{log.ip}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${LEVEL_STYLE[getIntrusionThreat(log).level]}`}>
                            {LEVEL_LABEL[getIntrusionThreat(log).level]}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {log.location ? (
                            <span>
                              {[log.location.city, log.location.region, log.location.country].filter(Boolean).join(', ')}
                            </span>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs hidden md:table-cell">
                          <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                            log.path.includes('failed')
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                          }`}>
                            {log.path.replace('/admin', '') || '/'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 truncate max-w-[200px] hidden lg:table-cell" title={log.user_agent}>
                          {log.user_agent || '—'}
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-gray-500 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString('es-ES', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setExpandedIntrusion(expandedIntrusion === log.id ? null : log.id)}
                            className="p-1.5 rounded-lg hover:bg-primary/10 transition-colors"
                          >
                            <ChevronDown size={14} className={`text-primary transition-transform duration-200 ${expandedIntrusion === log.id ? 'rotate-180' : ''}`} />
                          </button>
                        </td>
                      </tr>
                      {expandedIntrusion === log.id && (
                        <tr className={`${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-blue-50/30'} border-b ${theme === 'dark' ? 'border-primary/10' : 'border-blue-100'}`}>
                          <td colSpan={7} className="px-4 py-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                              <div>
                                <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>IP</p>
                                <p className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{log.ip}</p>
                              </div>
                              <div>
                                <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Path</p>
                                <p className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{log.path}</p>
                              </div>
                              <div className="sm:col-span-2 lg:col-span-3">
                                <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Clasificación</p>
                                <p className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>
                                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${LEVEL_STYLE[getIntrusionThreat(log).level]}`}>
                                    {LEVEL_LABEL[getIntrusionThreat(log).level]}
                                  </span>
                                  <span className="ml-2 text-xs">Puntaje {getIntrusionThreat(log).score}/100</span>
                                  <span className="block mt-1 text-xs">{getIntrusionThreat(log).reasons.join(' · ')}</span>
                                </p>
                              </div>
                              <div>
                                <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Fecha</p>
                                <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{new Date(log.created_at).toLocaleString('es-ES')}</p>
                              </div>
                              <div className="sm:col-span-2 lg:col-span-3">
                                <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>User-Agent</p>
                                <p className={`font-mono text-xs break-all ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{log.user_agent || '—'}</p>
                              </div>
                              {log.location && (
                                <>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>País</p>
                                    <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{log.location.country || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Región</p>
                                    <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{log.location.region || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Ciudad</p>
                                    <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{log.location.city || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>ISP</p>
                                    <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{log.location.isp || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Org</p>
                                    <p className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{log.location.org || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>AS</p>
                                    <p className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{log.location.as || '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Lat</p>
                                    <p className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{log.location.lat ?? '—'}</p>
                                  </div>
                                  <div>
                                    <p className={`font-semibold mb-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Lon</p>
                                    <p className={`font-mono ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{log.location.lon ?? '—'}</p>
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          </div>
        )}

        {/* CV Tab */}
        {activeTab === 'cv' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className={`${theme === 'dark' ? 'bg-gradient-to-br from-[#1e2432] to-[#252b3d]' : 'bg-gradient-to-br from-blue-50/30 to-white'} p-8 rounded-2xl ${theme === 'dark' ? 'border border-primary/30' : 'border border-blue-200/60'} shadow-2xl`}>
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                  <FileText size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Actualizar CV</h2>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Sube un nuevo archivo PDF para tu currículum</p>
                </div>
              </div>

              <div className={`mb-6 overflow-hidden rounded-2xl border shadow-inner ${
                theme === 'dark' ? 'border-white/10 bg-[#0f1419]' : 'border-zinc-200 bg-white'
              }`}>
                <div className={`flex items-center justify-between gap-3 border-b px-4 py-3 ${
                  theme === 'dark' ? 'border-white/10' : 'border-zinc-200'
                }`}>
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <FileText size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className={`truncate text-xs font-semibold ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                      }`}>
                        {cvFile ? cvFile.name : 'CV actual'}
                      </p>
                      <p className={`text-[11px] ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        {cvFile
                          ? `${(cvFile.size / 1024 / 1024).toFixed(2)} MB · Vista previa antes de subir`
                          : 'Vista previa del documento publicado'}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-mono font-semibold uppercase tracking-wider ${
                    cvFile
                      ? 'bg-primary/10 text-primary'
                      : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {cvFile ? 'Nuevo' : 'Publicado'}
                  </span>
                </div>

                <div className={`h-[420px] sm:h-[560px] ${theme === 'dark' ? 'bg-[#0b0f14]' : 'bg-zinc-100'}`}>
                  <object
                    key={cvPreviewSrc}
                    data={cvPreviewSrc ? `${cvPreviewSrc}#toolbar=0&navpanes=0&view=FitH` : ''}
                    type="application/pdf"
                    aria-label="Vista previa del CV"
                    className="h-full w-full"
                  >
                    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                      <FileText size={32} className="text-gray-400" />
                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                        No se pudo mostrar la vista previa en este navegador.
                      </p>
                      <a
                        href={cvPreviewSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20"
                      >
                        Abrir PDF
                      </a>
                    </div>
                  </object>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={`block mb-2 font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Seleccionar archivo PDF</label>
                  <input
                    ref={cvFileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                    className={`w-full px-4 py-3 ${theme === 'dark' ? 'bg-[#0f1419]' : 'bg-white'} border-2 border-primary/30 rounded-xl focus:outline-none focus:border-primary transition-all duration-300 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                  />
                  {cvFile && (
                    <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                      {cvFile.name} ({(cvFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    if (cvUploadingRef.current) return;

                    if (!cvFile) {
                      showFeedbackToast('error', 'Por favor selecciona un archivo PDF.');
                      return;
                    }

                    const isPdf = cvFile.type === 'application/pdf' || cvFile.type === 'application/x-pdf' || cvFile.name.toLowerCase().endsWith('.pdf');
                    if (!isPdf) {
                      showFeedbackToast('error', 'Solo se permiten archivos PDF.');
                      return;
                    }

                    if (cvFile.size > 10 * 1024 * 1024) {
                      showFeedbackToast('error', 'El archivo es demasiado grande. Máximo 10MB.');
                      return;
                    }

                    cvUploadingRef.current = true;
                    setCvUploading(true);
                    try {
                      let uploaded = false;

                      // 1. Intento principal: Subida al servidor con FormData (evita RLS cliente)
                      try {
                        const formData = new FormData();
                        formData.append('file', cvFile);
                        const res = await fetch('/api/cv', {
                          method: 'POST',
                          body: formData
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setCurrentCvUrl(data.url);
                          setCvFile(null);
                          if (cvFileInputRef.current) cvFileInputRef.current.value = '';
                          void loadData(true);
                          showFeedbackToast('success', 'CV actualizado exitosamente.');
                          uploaded = true;
                        }
                      } catch (err) {
                        console.warn('Fallo upload servidor, intentando fallback cliente...', err);
                      }

                      // 2. Fallback: Subida cliente directa si la ruta de servidor falló
                      if (!uploaded) {
                        const fileName = `cv-${Date.now()}.pdf`;
                        const { error: uploadError } = await supabase.storage
                          .from('portfolio-images')
                          .upload(fileName, cvFile, {
                            contentType: 'application/pdf',
                            cacheControl: '3600'
                          });

                        if (uploadError) throw new Error(uploadError.message);

                        const { data: { publicUrl } } = supabase.storage
                          .from('portfolio-images')
                          .getPublicUrl(fileName);

                        const res = await fetch('/api/cv', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ url: publicUrl })
                        });

                        if (res.ok) {
                          const data = await res.json();
                          setCurrentCvUrl(data.url);
                          setCvFile(null);
                          if (cvFileInputRef.current) cvFileInputRef.current.value = '';
                          void loadData(true);
                          showFeedbackToast('success', 'CV actualizado exitosamente.');
                        } else {
                          const err = await res.json();
                          showFeedbackToast('error', err.error || 'No se pudo actualizar el CV.');
                        }
                      }
                    } catch (e) {
                      showFeedbackToast('error', e instanceof Error ? e.message : 'Error al actualizar el CV.');
                    } finally {
                      cvUploadingRef.current = false;
                      setCvUploading(false);
                    }
                  }}
                  disabled={cvUploading}
                  className="flex items-center justify-center gap-2 w-full px-6 py-4 rounded-xl font-semibold shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  style={{
                    backgroundColor: themeSettings.primary_color,
                    color: themeSettings.primary_foreground,
                    boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                  }}
                >
                  {cvUploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Subiendo...
                    </>
                  ) : (
                    <>
                      <Upload size={20} />
                      Subir CV
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PESTAÑA: COLORES Y TEMA ================= */}
        {activeTab === 'theme' && (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header del módulo */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform"
                    style={{ backgroundColor: themeSettings.primary_color, color: themeSettings.primary_foreground }}
                  >
                    <Palette size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Colores de Botones y Acento Global</h2>
                    <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Elige la paleta del portafolio o tu color HEX personalizado. Se aplicará de inmediato a todos los botones, badges y enlaces de todas las páginas.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    setThemeSaving(true);
                    setThemeFeedback(null);
                    const res = await saveSettingsToServer(themeSettings);
                    setThemeSaving(false);
                    if (res.success) {
                      setThemeFeedback({
                        type: 'success',
                        message: '¡Colores guardados y aplicados exitosamente a todo el sitio web!'
                      });
                      setTimeout(() => setThemeFeedback(null), 4000);
                    } else {
                      setThemeFeedback({
                        type: 'error',
                        message: res.error || 'Error al guardar la configuración'
                      });
                    }
                  }}
                  disabled={themeSaving}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: themeSettings.primary_color,
                    color: themeSettings.primary_foreground,
                    boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                  }}
                >
                  {themeSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Guardar en Todo el Sitio</span>
                    </>
                  )}
                </button>
              </div>

              {/* Mensaje de feedback */}
              {themeFeedback && (
                <div className={`mt-5 p-4 rounded-xl flex items-center gap-2.5 text-xs sm:text-sm font-medium border ${
                  themeFeedback.type === 'success'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                    : 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                }`}>
                  <CheckCircle2 size={18} className="shrink-0" />
                  <span>{themeFeedback.message}</span>
                </div>
              )}
            </div>

            {/* Bloque 1: Paletas Predefinidas */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-4`}>
              <div>
                <h3 className="font-heading text-lg font-bold">1. Paletas Rápidas (1 Clic)</h3>
                <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Selecciona una de las combinaciones probadas de alto impacto:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
                {THEME_PRESETS.map((preset) => {
                  const isSelected = themeSettings.preset_name === preset.id;
                  return (
                    <div
                      key={preset.id}
                      onClick={() => applyPreset(preset.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                        isSelected
                          ? 'border-2 border-primary shadow-lg ring-2 ring-primary/20'
                          : `${theme === 'dark' ? 'border-white/10 hover:border-white/20 bg-white/[0.02]' : 'border-zinc-200 hover:border-zinc-300 bg-zinc-50/50'}`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-5 h-5 rounded-full shadow-md border border-white/20 shrink-0"
                            style={{ backgroundColor: preset.primary }}
                          />
                          <span className="font-bold text-sm">{preset.name}</span>
                        </div>
                        {isSelected && (
                          <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                            <Check size={14} />
                          </span>
                        )}
                      </div>

                      <p className={`text-[11px] mb-3 leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        {preset.description}
                      </p>

                      <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-white/10">
                        <span
                          className="px-2.5 py-1 rounded-md text-[10px] font-bold shadow-sm"
                          style={{ backgroundColor: preset.primary, color: preset.foreground }}
                        >
                          Botón
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-mono"
                          style={{ backgroundColor: `${preset.primary}20`, color: preset.primary }}
                        >
                          Tag
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 ml-auto">{preset.primary}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bloque 2: Selector de Color Personalizado */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-6`}>
              <div>
                <h3 className="font-heading text-lg font-bold">2. Color Personalizado (Cualquier Color HEX)</h3>
                <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Si deseas un color específico (como el color exacto de tu marca o logo), puedes seleccionarlo directamente aquí:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Selector nativo color picker */}
                <div>
                  <label className={`block text-xs font-mono uppercase tracking-wider mb-2 font-semibold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Selector Visual
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={themeSettings.primary_color}
                      onChange={(e) => {
                        const newHex = e.target.value;
                        updateThemeSettings({
                          preset_name: 'custom',
                          primary_color: newHex,
                          primary_hover: newHex
                        });
                      }}
                      className="w-14 h-12 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                    />
                    <span className="text-xs font-mono font-bold">{themeSettings.primary_color.toUpperCase()}</span>
                  </div>
                </div>

                {/* Código HEX Color Primario */}
                <div>
                  <label className={`block text-xs font-mono uppercase tracking-wider mb-2 font-semibold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Color Primario (HEX)
                  </label>
                  <input
                    type="text"
                    value={themeSettings.primary_color}
                    onChange={(e) => {
                      const val = e.target.value;
                      updateThemeSettings({
                        preset_name: 'custom',
                        primary_color: val
                      });
                    }}
                    placeholder="#f59e0b"
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border font-mono text-sm uppercase ${
                      theme === 'dark' ? 'bg-zinc-900 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                    }`}
                  />
                </div>

                {/* Color Hover */}
                <div>
                  <label className={`block text-xs font-mono uppercase tracking-wider mb-2 font-semibold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Color Hover (Al pasar el cursor)
                  </label>
                  <input
                    type="text"
                    value={themeSettings.primary_hover}
                    onChange={(e) => {
                      updateThemeSettings({
                        preset_name: 'custom',
                        primary_hover: e.target.value
                      });
                    }}
                    placeholder="#d97706"
                    className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border font-mono text-sm uppercase ${
                      theme === 'dark' ? 'bg-zinc-900 border-white/10 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-900'
                    }`}
                  />
                </div>
              </div>

              {/* Selector de Contraste de Texto de Botón */}
              <div className="pt-4 border-t border-zinc-200 dark:border-white/10">
                <label className={`block text-xs font-mono uppercase tracking-wider mb-2.5 font-semibold ${theme === 'dark' ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  Color del Texto sobre el Botón
                </label>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateThemeSettings({ primary_foreground: '#09090b' })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                      themeSettings.primary_foreground === '#09090b'
                        ? 'border-2 border-primary bg-zinc-900 text-white'
                        : `${theme === 'dark' ? 'border-white/10 bg-white/5 text-zinc-400' : 'border-zinc-200 bg-zinc-100 text-zinc-700'}`
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-black border border-white/20" />
                    <span>Texto Oscuro (#09090b)</span>
                    {themeSettings.primary_foreground === '#09090b' && <Check size={14} className="ml-1" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => updateThemeSettings({ primary_foreground: '#ffffff' })}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2 ${
                      themeSettings.primary_foreground === '#ffffff'
                        ? 'border-2 border-primary bg-zinc-900 text-white'
                        : `${theme === 'dark' ? 'border-white/10 bg-white/5 text-zinc-400' : 'border-zinc-200 bg-zinc-100 text-zinc-700'}`
                    }`}
                  >
                    <span className="w-3 h-3 rounded-full bg-white border border-zinc-400" />
                    <span>Texto Blanco (#ffffff)</span>
                    {themeSettings.primary_foreground === '#ffffff' && <Check size={14} className="ml-1" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Bloque 3: Resplandores y Atmósfera */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-4`}>
              <div>
                <h3 className="font-heading text-lg font-bold">3. Atmósfera y Resplandores (Glows)</h3>
                <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Controla si deseas que el fondo tenga halos difusos suaves con tu color elegido o prefieres un fondo 100% plano.
                </p>
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={themeSettings.glow_enabled}
                  onChange={(e) => updateThemeSettings({ glow_enabled: e.target.checked })}
                  className="w-5 h-5 rounded-md accent-primary cursor-pointer"
                />
                <span className="text-sm font-medium">
                  Activar resplandores atmosféricos difusos (Glows) en la página principal y cabeceras
                </span>
              </label>
            </div>

            {/* Bloque 4: Previsualizador Interactivo en Vivo */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-4 relative overflow-hidden`}>
              {/* Muestra de glow simulado */}
              {themeSettings.glow_enabled && (
                <div
                  className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] pointer-events-none opacity-30"
                  style={{ backgroundColor: themeSettings.primary_color }}
                />
              )}

              <div>
                <h3 className="font-heading text-lg font-bold">Previsualización en Tiempo Real</h3>
                <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Así es exactamente como se verán los botones, badges y enlaces en las páginas públicas:
                </p>
              </div>

              <div className={`p-6 rounded-xl border ${theme === 'dark' ? 'bg-zinc-950/70 border-white/10' : 'bg-zinc-50 border-zinc-200'} space-y-6`}>
                {/* Botones de acción simulados */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    className="px-6 py-3 rounded-lg font-semibold text-sm transition-transform shadow-lg cursor-pointer active:scale-95"
                    style={{
                      backgroundColor: themeSettings.primary_color,
                      color: themeSettings.primary_foreground,
                      boxShadow: `0 4px 18px ${themeSettings.primary_color}45`
                    }}
                  >
                    Ver Proyectos (Botón Primario)
                  </button>

                  <button
                    type="button"
                    className="px-6 py-3 rounded-lg font-semibold text-sm border transition-colors cursor-pointer"
                    style={{
                      borderColor: `${themeSettings.primary_color}60`,
                      color: theme === 'dark' ? '#fafafa' : '#09090b'
                    }}
                  >
                    Hablemos por WhatsApp
                  </button>

                  <span
                    className="text-xs font-semibold cursor-pointer underline underline-offset-4"
                    style={{ color: themeSettings.primary_color }}
                  >
                    Descargar CV →
                  </span>
                </div>

                {/* Badges y chips */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-mono font-semibold"
                    style={{
                      backgroundColor: `${themeSettings.primary_color}18`,
                      color: themeSettings.primary_color,
                      border: `1px solid ${themeSettings.primary_color}40`
                    }}
                  >
                    ● En Producción
                  </span>

                  <span
                    className="px-2.5 py-1 rounded-md text-xs font-mono font-medium"
                    style={{
                      backgroundColor: `${themeSettings.primary_color}12`,
                      color: themeSettings.primary_color
                    }}
                  >
                    React 19 / Next.js
                  </span>

                  <span className="text-xs font-mono text-zinc-500">
                    Paleta actual: <strong>{themeSettings.preset_name.toUpperCase()}</strong> ({themeSettings.primary_color})
                  </span>
                </div>
              </div>

              {/* Botón Guardar al pie */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    setThemeSaving(true);
                    setThemeFeedback(null);
                    const res = await saveSettingsToServer(themeSettings);
                    setThemeSaving(false);
                    if (res.success) {
                      setThemeFeedback({
                        type: 'success',
                        message: '¡Configuración guardada exitosamente! Todas las páginas ahora usan esta paleta.'
                      });
                      setTimeout(() => setThemeFeedback(null), 4000);
                    } else {
                      setThemeFeedback({
                        type: 'error',
                        message: res.error || 'Error al guardar configuración'
                      });
                    }
                  }}
                  disabled={themeSaving}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm shadow-xl transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  style={{
                    backgroundColor: themeSettings.primary_color,
                    color: themeSettings.primary_foreground,
                    boxShadow: `0 6px 25px ${themeSettings.primary_color}50`
                  }}
                >
                  {themeSaving ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      <span>Guardando cambios...</span>
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      <span>Guardar y Aplicar a Todo el Sitio</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= PESTAÑA: APP MÓVIL (APK) ================= */}
        {activeTab === 'apk' && (
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            {/* Header del módulo */}
            <div className={`p-6 sm:p-8 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform"
                    style={{ backgroundColor: themeSettings.primary_color, color: themeSettings.primary_foreground }}
                  >
                    <Smartphone size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-2xl font-bold">App Móvil MP Admin (APK Nativo)</h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        v1.0.1 Lista
                      </span>
                    </div>
                    <p className={`text-xs sm:text-sm ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Tu aplicación Android exclusiva para gestionar el panel con lector de huella dactilar y notificaciones en tiempo real.
                    </p>
                    {apkUpdatedLabel && (
                      <p className={`text-[11px] mt-1 ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-500'}`}>
                        Última actualización del APK: <span className="font-semibold">{apkUpdatedLabel}</span>
                      </p>
                    )}
                  </div>
                </div>

                <a
                  href="/downloads/mp-admin.apk?v=1.0.1"
                  download="mp-admin.apk"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-lg transition-all active:scale-95 cursor-pointer"
                  style={{
                    backgroundColor: themeSettings.primary_color,
                    color: themeSettings.primary_foreground,
                    boxShadow: `0 4px 20px ${themeSettings.primary_color}40`
                  }}
                >
                  <DownloadCloud size={18} />
                  <span>Descargar APK (6.5 MB)</span>
                </a>
              </div>
            </div>

            {/* Grid Principal: 2 Columnas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Columna 1: Descarga y Código QR */}
              <div className="space-y-6">
                {/* Tarjeta de Descarga y Código QR */}
                <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-5`}>
                  <div className="flex items-center gap-2.5">
                    <QrCode size={20} className="text-primary" />
                    <h3 className="font-heading font-bold text-lg">Escanear con tu Celular</h3>
                  </div>
                  <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Apunta la cámara de tu teléfono Android a este código QR para descargar e instalar el archivo APK directamente en tu dispositivo:
                  </p>

                  <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-white text-zinc-900 border border-zinc-200 shadow-inner">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/downloads/mp-admin.apk?v=1.0.1` : 'https://marlon-pecho.vercel.app/downloads/mp-admin.apk?v=1.0.1')}`}
                      alt="Código QR de Descarga MP Admin APK"
                      className="w-48 h-48 rounded-lg shadow-sm"
                    />
                    <span className="text-[11px] font-mono font-medium text-zinc-500 mt-3">
                      mp-admin.apk · 6.5 MB · Android 8.0+
                    </span>
                  </div>

                  <div className="pt-2">
                    <a
                      href="/downloads/mp-admin.apk?v=1.0.1"
                      download="mp-admin.apk"
                      className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-98"
                      style={{
                        backgroundColor: themeSettings.primary_color,
                        color: themeSettings.primary_foreground,
                        boxShadow: `0 4px 16px ${themeSettings.primary_color}35`
                      }}
                    >
                      <DownloadCloud size={16} />
                      <span>Descargar mp-admin.apk en este dispositivo</span>
                    </a>
                  </div>
                </div>

                {/* Tarjeta de Token de Sincronización */}
                <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-3`}>
                  <h4 className="font-bold text-sm flex items-center gap-2">
                    <span>🔑 Token de Sincronización Móvil</span>
                  </h4>
                  <p className={`text-xs ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Este token permite a la app recibir alertas en segundo plano. Cópialo y pégalo en los Ajustes de la app Android:
                  </p>

                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-zinc-900/50 border border-white/10 font-mono text-xs">
                    <span className="flex-1 break-all select-all text-zinc-300">{mobileToken || 'Cargando token...'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (mobileToken) {
                          navigator.clipboard.writeText(mobileToken);
                          setCopiedToken(true);
                          setTimeout(() => setCopiedToken(false), 2500);
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center gap-1 shrink-0 text-[11px]"
                    >
                      {copiedToken ? (
                        <>
                          <Check size={12} className="text-emerald-400" />
                          <span className="text-emerald-400">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Columna 2: Huella Dactilar y Notificaciones */}
              <div className="space-y-6">
                {/* Tarjeta Lector de Huella */}
                <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                        <Fingerprint size={20} />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-base">Lector de Huella Dactilar</h3>
                        <p className="text-[11px] text-zinc-400 font-mono">BiometricPrompt Nativo de Android</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Activado
                    </span>
                  </div>

                  <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    Al abrir la aplicación en tu celular, el sistema te solicitará tu huella digital de inmediato. Una vez validada, ingresarás directamente al Panel de Control sin tener que escribir usuario ni contraseña cada vez.
                  </p>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>Acceso directo exclusivo al Panel de Control</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>No muestra la portada pública, va directo a administración</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                      <span>Fallback a contraseña en caso de fallo del sensor</span>
                    </div>
                  </div>
                </div>

                {/* Tarjeta Notificaciones en Tiempo Real */}
                <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                        <BellRing size={20} />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-base">Notificaciones en Tiempo Real</h3>
                        <p className="text-[11px] text-zinc-400 font-mono">4 canales Android · Monitor continuo (cada 8s) con la app cerrada</p>
                      </div>
                    </div>
                  </div>

                  <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    La app cuenta con un servicio en segundo plano activo que vigila el portafolio permanentemente. Recibirás una alerta inmediata con sonido y vibración aunque la app esté cerrada.
                  </p>

                  <div className="space-y-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5">
                      <span className="text-base shrink-0">📩</span>
                      <div>
                        <p className="font-bold text-zinc-200">Nuevo Mensaje de Contacto</p>
                        <p className="text-zinc-400 text-[11px]">«Nuevo mensaje en el portafolio: Juan Pérez - Cotización»</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5">
                      <span className="text-base shrink-0">🛡️</span>
                      <div>
                        <p className="font-bold text-zinc-200">Intento de Intrusión Bloqueado</p>
                        <p className="text-zinc-400 text-[11px]">«Intento de intrusión en /admin/... desde IP 190.234.xx.xx»</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5">
                      <span className="text-base shrink-0">💬</span>
                      <div>
                        <p className="font-bold text-zinc-200">Interacciones en Portafolio</p>
                        <p className="text-zinc-400 text-[11px]">«Alguien quiere contactarte por WhatsApp» o «Descarga de CV»</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-start gap-2.5">
                      <span className="text-base shrink-0">📊</span>
                      <div>
                        <p className="font-bold text-zinc-200">Resumen del Día</p>
                        <p className="text-zinc-400 text-[11px]">«Hoy: 42 visitas, 3 clics, 1 alerta de seguridad»</p>
                      </div>
                    </div>
                  </div>

                  {/* Botón de prueba de notificación */}
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={testNotifLoading}
                      onClick={async () => {
                        setTestNotifLoading(true);
                        setTestNotifFeedback(null);
                        try {
                          const res = await fetch('/api/admin/mobile-feed', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'test' })
                          });
                          const data = await res.json();
                          if (res.ok && data.success) {
                            setTestNotifFeedback('¡Notificación de prueba generada! Tu app móvil la mostrará al sincronizar.');
                            setTimeout(() => setTestNotifFeedback(null), 5000);
                          } else {
                            setTestNotifFeedback('Error al generar notificación: ' + (data.error || 'Desconocido'));
                          }
                        } catch (err: any) {
                          setTestNotifFeedback('Error de conexión al enviar prueba.');
                        } finally {
                          setTestNotifLoading(false);
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {testNotifLoading ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          <span>Enviando notificación...</span>
                        </>
                      ) : (
                        <>
                          <Bell size={14} className="text-amber-400" />
                          <span>Enviar Notificación de Prueba</span>
                        </>
                      )}
                    </button>

                    {testNotifFeedback && (
                      <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
                        <CheckCircle2 size={14} className="shrink-0" />
                        <span>{testNotifFeedback}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Guía Rápida de Instalación */}
                <div className={`p-6 rounded-2xl ${theme === 'dark' ? 'bg-[#151a24] border border-white/10' : 'bg-white border border-zinc-200'} shadow-xl space-y-3`}>
                  <h4 className="font-bold text-sm text-zinc-200">📲 Pasos para Instalar en Android:</h4>
                  <ol className={`text-xs space-y-2 list-decimal list-inside ${theme === 'dark' ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    <li>Escanea el código QR o pulsa en <strong>Descargar APK</strong>.</li>
                    <li>Abre el archivo descargado (<code className="px-1.5 py-0.5 rounded bg-white/5 text-zinc-200 font-mono">mp-admin.apk</code>).</li>
                    <li>Si Android te lo solicita, activa la casilla <strong>«Permitir desde esta fuente»</strong> (Instalar aplicaciones desconocidas).</li>
                    <li>Pulsa <strong>Instalar</strong>.</li>
                    <li>Abre la aplicación <strong>MP Admin</strong> y valida tu huella dactilar.</li>
                    <li>Copia el token de esta pantalla y pégalo en <strong>Ajustes</strong> de la app. Sin ese paso el panel abre, pero no llegarán notificaciones.</li>
                    <li>Cuando Android pregunte por la optimización de batería, permite que MP Admin se ejecute sin restricciones.</li>
                  </ol>
                  <p className={`text-[11px] ${theme === 'dark' ? 'text-zinc-500' : 'text-zinc-500'}`}>
                    El servicio consulta novedades cada 8 segundos y se inicia al abrir la app. Android puede detenerlo si mantienes activado el ahorro de batería.
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}
        </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2 py-2 ${
        theme === 'dark' ? 'bg-[#0f1419]/95 border-t border-primary/20' : 'bg-white/95 border-t border-blue-100'
      } backdrop-blur-xl flex items-center justify-around shadow-2xl safe-area-bottom`}>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            activeTab === 'dashboard' ? 'text-primary font-bold scale-105' : 'text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp size={18} />
          <span className="text-[10px]">Inicio</span>
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            activeTab === 'projects' ? 'text-primary font-bold scale-105' : 'text-gray-400 hover:text-white'
          }`}
        >
          <FolderOpen size={18} />
          <span className="text-[10px]">Proyectos</span>
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            activeTab === 'contacts' ? 'text-primary font-bold scale-105' : 'text-gray-400 hover:text-white'
          }`}
        >
          <MessageSquare size={18} />
          <span className="text-[10px]">Mensajes</span>
          {contacts.length > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-cyan-400" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('intrusiones')}
          className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            activeTab === 'intrusiones' ? 'text-primary font-bold scale-105' : 'text-gray-400 hover:text-white'
          }`}
        >
          <ShieldAlert size={18} />
          <span className="text-[10px]">Seguridad</span>
          {intrusionLogs.length > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-red-400" />
          )}
        </button>

        <button
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-gray-400 hover:text-white transition-colors"
        >
          <Menu size={18} />
          <span className="text-[10px]">Más</span>
        </button>
      </nav>
      </div>
    </div>
  );
}
