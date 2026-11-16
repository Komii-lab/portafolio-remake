'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'es' | 'en';

interface Translations {
  hero: {
    welcome: string;
    greeting: string;
    role: string;
    headline?: string;
    description: string;
    available: string;
    connect: string;
    viewProjects: string;
    slides: {
      title: string;
      subtitle: string;
    }[];
  };
  about: {
    title: string;
    professionalSummary: string;
    professionalDescription: string;
    experience: string;
    skills: string;
    fullStack: string;
    fullStackDesc: string;
    dataManagement: string;
    dataManagementDesc: string;
    uxui: string;
    uxuiDesc: string;
  };
  services: {
    title: string;
    subtitle: string;
    services: {
      title: string;
      description: string;
    }[];
  };
  projects: {
    title: string;
    subtitle: string;
    personal: string;
    company: string;
    completed: string;
    inProgress: string;
    techStack: string;
    noTech: string;
    viewDemo: string;
    viewMore: string;
    visitGithub: string;
  };
  contact: {
    title: string;
    connect: string;
    description: string;
    name: string;
    phone: string;
    email: string;
    message: string;
    send: string;
    contactInfo: string;
    socialMedia: string;
    sendMessage: string;
    whatsapp: string;
    github: string;
    linkedin: string;
    submitSuccess: string;
    submitError: string;
  };
  aboutPage: {
    title: string;
    description: string;
    downloadCV: string;
    experienceEducation: string;
    technologiesSkills: string;
    ctaTitle: string;
    ctaDesc: string;
    contactNow: string;
    yearsExp: string;
    projectsCompleted: string;
    satisfiedClients: string;
  };
  footer: {
    rights: string;
  };
  nav: {
    home: string;
    about: string;
    projects: string;
    contact: string;
    services: string;
  };
  theme: {
    light: string;
    dark: string;
    system: string;
  };
  project: {
    header: {
      landing: string;
      panels: string;
      roles: string;
      auth: string;
      name: string;
      role: string;
    };
    hero: {
      titlePlaceholder: string;
      descriptionPlaceholder: string;
      techPlaceholder: string;
      linkPlaceholder: string;
      githubPlaceholder: string;
      viewDemo: string;
      github: string;
      backHome: string;
    };
    sections: {
      landing: string;
      panels: string;
      roles: string;
      auth: string;
      landingTextPlaceholder: string;
      panelsTextPlaceholder: string;
      roleDescriptionPlaceholder: string;
      authTextPlaceholder: string;
      addRole: string;
      addImages: string;
    };
    edit: {
      edit: string;
      save: string;
      cancel: string;
    };
    loading: {
      loading: string;
      notFound: string;
      comingSoon: string;
    };
  };
}

const translations: Record<Language, Translations> = {
  es: {
    hero: {
      welcome: 'Bienvenido',
      greeting: 'Hola, soy',
      role: 'Software Engineer · Cofundador de Ventify',
      headline: 'Construyo software que automatiza la operación de tu negocio.',
      description: 'Ventify, Komi y plataformas a medida para pymes peruanas, de la idea al sistema en producción.',
      available: 'Disponible para proyectos',
      connect: 'Iniciar Conversación',
      viewProjects: 'Ver Proyectos',
      slides: [
        { title: 'Software Engineer · Cofundador de Ventify', subtitle: 'Construyo software que automatiza la operación de tu negocio' },
        { title: 'Ventify en Producción', subtitle: 'SaaS de ventas e inventario para comercios' },
        { title: 'Komi · Plataforma Web y Móvil', subtitle: 'Ecosistema de lectura y monetización de cómics' },
        { title: '+10 Soluciones Entregadas', subtitle: 'De la arquitectura técnica al despliegue productivo' },
      ]
    },
    about: {
      title: 'Sobre Mí',
      professionalSummary: 'Resumen Profesional',
      professionalDescription: 'Software Engineer y cofundador de Ventify. Me especializo en diseñar e implementar software transaccional, automatización de operaciones comerciales y plataformas web modernas con Java, Python, React y PostgreSQL. Convierto requerimientos de negocio en sistemas confiables en producción.',
      experience: 'Experiencia',
      skills: 'Habilidades',
      fullStack: 'Sistemas y Automatización',
      fullStackDesc: 'Desarrollo de software transaccional, puntos de venta, pasarelas de pago y lógica de negocio.',
      dataManagement: 'Arquitectura de Datos',
      dataManagementDesc: 'Bases de datos relacionales robustas, modelado PostgreSQL, RLS y optimización de flujos.',
      uxui: 'Interfaces Reactivas',
      uxuiDesc: 'Experiencias de usuario fluidas, rápidas y accesibles con Next.js y Tailwind CSS.',
    },
    services: {
      title: 'Servicios',
      subtitle: 'Lo que construyo',
      services: [
        { title: 'Puntos de Venta y SaaS', description: 'Automatización de inventario, cajas y ventas para pymes.' },
        { title: 'Plataformas Web y E-commerce', description: 'Arquitecturas reactivas, rápidas y orientadas a conversión.' },
        { title: 'APIs y Microservicios', description: 'Servicios backend robustos y seguros en Java y Python.' },
      ]
    },
    projects: {
      title: 'Proyectos',
      subtitle: 'SaaS propios, plataformas a medida y soluciones web en producción',
      personal: 'Personales',
      company: 'Empresa',
      completed: 'COMPLETADO',
      inProgress: 'EN DESARROLLO',
      techStack: 'Stack Tecnológico',
      noTech: 'Sin tecnologías especificadas',
      viewDemo: 'Ver en vivo',
      viewMore: '¿Quieres ver más de mi trabajo?',
      visitGithub: 'Visita mi GitHub',
    },
    contact: {
      title: 'Contacto',
      connect: 'Iniciar Conversación',
      description: '¿Tienes un proyecto, propuesta técnica o proceso comercial que automatizar? Escríbeme y coordinaremos una llamada o intercambio técnico.',
      name: 'Nombre',
      phone: 'WhatsApp / Celular',
      email: 'Correo electrónico',
      message: 'Mensaje',
      send: 'Enviar mensaje',
      contactInfo: 'Información de Contacto',
      socialMedia: 'Redes Sociales',
      sendMessage: 'Enviar un Mensaje',
      whatsapp: 'WhatsApp',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      submitSuccess: 'Mensaje enviado correctamente. Te responderé en breve.',
      submitError: 'Error al enviar. Por favor intenta nuevamente.',
    },
    aboutPage: {
      title: 'Sobre Mí',
      description: 'Soy Marlon Pecho, Software Engineer y cofundador de Ventify. Me enfoco en construir plataformas digitales que automatizan procesos operativos, optimizan inventarios y generan tracción real para negocios y pymes.',
      downloadCV: 'Descargar CV',
      experienceEducation: 'Trayectoria y Formación',
      technologiesSkills: 'Capacidades y Tecnologías',
      ctaTitle: '¿Tienes un proyecto o proceso que automatizar?',
      ctaDesc: 'Conversemos sobre cómo estructurar la solución técnica adecuada para tu negocio, desde la arquitectura hasta el despliegue.',
      contactNow: 'Hablemos por WhatsApp',
      yearsExp: 'Años de Desarrollo',
      projectsCompleted: 'Proyectos Entregados',
      satisfiedClients: 'Soluciones en Producción',
    },
    footer: {
      rights: 'Todos los derechos reservados.',
    },
    nav: {
      home: 'Inicio',
      about: 'Sobre Mí',
      projects: 'Proyectos',
      contact: 'Contacto',
      services: 'Servicios',
    },
    theme: {
      light: 'Claro',
      dark: 'Oscuro',
      system: 'Sistema',
    },
    project: {
      header: {
        landing: 'Landing',
        panels: 'Paneles',
        roles: 'Roles',
        auth: 'Autenticación',
        name: 'Marlon Pecho',
        role: 'Desarrollador Full-Stack',
      },
      hero: {
        titlePlaceholder: 'Título del proyecto',
        descriptionPlaceholder: 'Descripción del proyecto',
        techPlaceholder: 'Tecnologías separadas por coma',
        linkPlaceholder: 'Enlace del proyecto',
        githubPlaceholder: 'Enlace de GitHub',
        viewDemo: 'Ver en vivo',
        github: 'GitHub',
        backHome: 'Volver al inicio',
      },
      sections: {
        landing: 'Landing',
        panels: 'Paneles',
        roles: 'Roles',
        auth: 'Autenticación',
        landingTextPlaceholder: 'Escribe aquí la introducción...',
        panelsTextPlaceholder: 'Describe la galería o paneles del proyecto...',
        roleDescriptionPlaceholder: 'Descripción del rol',
        authTextPlaceholder: 'Describe las características de autenticación y seguridad...',
        addRole: 'Agregar Rol',
        addImages: 'Agregar Imágenes',
      },
      edit: {
        edit: 'Editar',
        save: 'Guardar',
        cancel: 'Cancelar',
      },
      loading: {
        loading: 'Cargando proyecto...',
        notFound: 'Proyecto no encontrado',
        comingSoon: 'Página Próximamente',
      },
    },
  },
  en: {
    hero: {
      welcome: 'Welcome',
      greeting: "Hi, I'm",
      role: 'Software Engineer · Co-founder of Ventify',
      headline: 'I build software that automates your business operations.',
      description: 'Ventify, Komi, and custom platforms for growing businesses, from concept to production.',
      available: 'Available for projects',
      connect: 'Start a Conversation',
      viewProjects: 'View Projects',
      slides: [
        { title: 'Software Engineer · Co-founder of Ventify', subtitle: 'I build software that automates your business operations' },
        { title: 'Ventify in Production', subtitle: 'Sales and inventory SaaS for retail and local businesses' },
        { title: 'Komi · Web and Mobile App', subtitle: 'Comic reading and monetization ecosystem' },
        { title: '+10 Delivered Solutions', subtitle: 'From technical architecture to production deployment' },
      ]
    },
    about: {
      title: 'About Me',
      professionalSummary: 'Professional Summary',
      professionalDescription: 'Software Engineer and co-founder of Ventify. I specialize in designing and engineering transactional software, business process automation, and modern web platforms with Java, Python, React, and PostgreSQL. I turn business operations into reliable production systems.',
      experience: 'Experience',
      skills: 'Skills',
      fullStack: 'Systems and Automation',
      fullStackDesc: 'Transactional software development, POS, payment integrations, and business logic.',
      dataManagement: 'Data Architecture',
      dataManagementDesc: 'Robust relational databases, PostgreSQL modeling, RLS policies, and query optimization.',
      uxui: 'Reactive Interfaces',
      uxuiDesc: 'Fast, smooth, accessible interfaces with Next.js and Tailwind CSS.',
    },
    services: {
      title: 'Services',
      subtitle: 'What I build',
      services: [
        { title: 'Point of Sale and SaaS', description: 'Automating inventory, billing, and retail sales.' },
        { title: 'Web Platforms and E-commerce', description: 'Fast, reactive, conversion-oriented architectures.' },
        { title: 'APIs and Microservices', description: 'Robust, secure backend services in Java and Python.' },
      ]
    },
    projects: {
      title: 'Projects',
      subtitle: 'Proprietary SaaS, custom platforms, and production web systems',
      personal: 'Personal',
      company: 'Company',
      completed: 'COMPLETED',
      inProgress: 'IN PROGRESS',
      techStack: 'Tech Stack',
      noTech: 'No technologies specified',
      viewDemo: 'Live site',
      viewMore: 'Want to see more of my work?',
      visitGithub: 'Visit my GitHub',
    },
    contact: {
      title: 'Contact',
      connect: 'Start a Conversation',
      description: 'Have a project, technical proposal, or business workflow to automate? Reach out and let’s schedule a call.',
      name: 'Name',
      phone: 'WhatsApp / Phone',
      email: 'Email',
      message: 'Message',
      send: 'Send message',
      contactInfo: 'Contact Information',
      socialMedia: 'Social Media',
      sendMessage: 'Send a Message',
      whatsapp: 'WhatsApp',
      github: 'GitHub',
      linkedin: 'LinkedIn',
      submitSuccess: 'Message sent successfully. I will reply shortly.',
      submitError: 'Error sending. Please try again.',
    },
    aboutPage: {
      title: 'About Me',
      description: "I'm Marlon Pecho, Software Engineer and co-founder of Ventify. I build digital platforms that automate operational workflows, streamline inventories, and drive real traction for small and medium businesses.",
      downloadCV: 'Download CV',
      experienceEducation: 'Experience and Education',
      technologiesSkills: 'Core Skills and Tech',
      ctaTitle: 'Have an operation or project to automate?',
      ctaDesc: 'Let’s discuss the right technical architecture and execution roadmap for your business.',
      contactNow: 'Chat on WhatsApp',
      yearsExp: 'Years of Development',
      projectsCompleted: 'Delivered Projects',
      satisfiedClients: 'Production Solutions',
    },
    footer: {
      rights: 'All rights reserved.',
    },
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      contact: 'Contact',
      services: 'Services',
    },
    theme: {
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    project: {
      header: {
        landing: 'Landing',
        panels: 'Panels',
        roles: 'Roles',
        auth: 'Authentication',
        name: 'Marlon Pecho',
        role: 'Full-Stack Developer',
      },
      hero: {
        titlePlaceholder: 'Project Title',
        descriptionPlaceholder: 'Project Description',
        techPlaceholder: 'Technologies separated by comma',
        linkPlaceholder: 'Project Link',
        githubPlaceholder: 'GitHub Link',
        viewDemo: 'Live site',
        github: 'GitHub',
        backHome: 'Back to Home',
      },
      sections: {
        landing: 'Landing',
        panels: 'Panels',
        roles: 'Roles',
        auth: 'Authentication',
        landingTextPlaceholder: 'Write the introduction here...',
        panelsTextPlaceholder: 'Describe the gallery or panels of the project...',
        roleDescriptionPlaceholder: 'Role description',
        authTextPlaceholder: 'Describe the authentication and security features...',
        addRole: 'Add Role',
        addImages: 'Add Images',
      },
      edit: {
        edit: 'Edit',
        save: 'Save',
        cancel: 'Cancel',
      },
      loading: {
        loading: 'Loading project...',
        notFound: 'Project not found',
        comingSoon: 'Page Coming Soon',
      },
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('es');

  useEffect(() => {
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang && (savedLang === 'es' || savedLang === 'en')) {
      setLanguage(savedLang);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t: translations[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
