(function () {
  const state = {
    tab: 'home',
    lang: 'es',
    dark: true,
    projectFilter: 'all',
    timelineFilter: 'all',
    data: null,
    roleIdx: 0,
  };

  const I18N = {
    es: {
      navHome: 'Inicio',
      navAbout: 'Sobre Mí',
      navProjects: 'Proyectos',
      navContact: 'Contacto',
      kickerHero: 'Portafolio de Ingeniería · Modo Reunión Offline',
      heroDesc: 'Software Engineer y cofundador de Ventify. Construyo sistemas SaaS, plataformas web y automatizaciones en producción para negocios reales.',
      btnProjects: 'Ver Proyectos',
      btnContact: 'Contactar',
      btnCv: 'Ver CV (PDF)',
      featuredTitle: 'Proyectos Destacados',
      viewCase: 'Ver caso →',
      stackTitle: 'Stack Tecnológico',
      aboutTitle: 'Sobre Mí',
      aboutLead: 'Experiencia profesional, formación e ingeniería de software aplicada a producción.',
      timelineTitle: 'Experiencia y Educación',
      skillsTitle: 'Habilidades Técnicas',
      projectsTitle: 'Proyectos',
      projectsLead: 'Sistemas de software, productos SaaS y plataformas diseñadas para automatizar negocios reales.',
      allProjects: 'Todos',
      saas: 'Productos SaaS',
      custom: 'Plataformas y E-commerce',
      corporate: 'Sitios Corporativos',
      contactTitle: 'Contacto Directo',
      contactLead: 'Disponible para proyectos, consultoría y desarrollo de software a medida.',
      offlineNote: 'Estás viendo la versión offline sincronizada en tu dispositivo. No se envían datos ni se cuentan visitas.',
      copy: 'Copiar',
      copied: 'Copiado al portapapeles',
      liveSite: 'Visitar en vivo',
      code: 'Código GitHub',
    },
    en: {
      navHome: 'Home',
      navAbout: 'About',
      navProjects: 'Projects',
      navContact: 'Contact',
      kickerHero: 'Engineering Portfolio · Offline Meeting Mode',
      heroDesc: 'Software Engineer & co-founder of Ventify. I build production SaaS systems, web platforms, and business automation tools.',
      btnProjects: 'View Projects',
      btnContact: 'Contact',
      btnCv: 'View CV (PDF)',
      featuredTitle: 'Featured Projects',
      viewCase: 'View case →',
      stackTitle: 'Tech Stack',
      aboutTitle: 'About Me',
      aboutLead: 'Professional experience, education, and production software engineering.',
      timelineTitle: 'Experience & Education',
      skillsTitle: 'Technical Skills',
      projectsTitle: 'Projects',
      projectsLead: 'Software systems, SaaS products, and custom platforms engineered for real-world businesses.',
      allProjects: 'All',
      saas: 'SaaS Products',
      custom: 'Platforms & E-commerce',
      corporate: 'Corporate Sites',
      contactTitle: 'Direct Contact',
      contactLead: 'Available for projects, consulting, and custom software engineering.',
      offlineNote: 'Viewing the offline synced snapshot on your device. No data is sent and no visits are counted.',
      copy: 'Copy',
      copied: 'Copied to clipboard',
      liveSite: 'Live site',
      code: 'GitHub Code',
    },
  };

  const ROLES = [
    'Software Engineer · Cofundador de Ventify',
    'Sistemas y Automatización de Negocios',
    'Java, Python y React Specialist',
  ];

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || key;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function getProjectSections(p) {
    const explicit = p.content_structure && p.content_structure.display_sections;
    if (Array.isArray(explicit)) return explicit;
    if (p.project_type && p.project_type !== 'personal' && p.project_type !== 'company') return [];
    const title = (p.title || '').toLowerCase();
    const desc = (p.description || '').toLowerCase();
    if (title.includes('ventify') || title.includes('komi') || title.includes('saas') || desc.includes('saas')) return ['saas'];
    if (title.includes('café') || title.includes('hilos') || title.includes('inmobiliaria') || desc.includes('e-commerce')) return ['custom'];
    return ['corporate'];
  }

  function collectProjectImages(p) {
    const list = [];
    const add = (u) => { if (u && typeof u === 'string' && !list.includes(u)) list.push(u); };
    (p.images || []).forEach((i) => add(i.image));
    const secs = p.content_structure && p.content_structure.sections;
    if (Array.isArray(secs)) {
      secs.filter((s) => s && s.enabled !== false).forEach((s) => {
        add(s.desktopImage);
        add(s.mobileImage);
        (s.images || []).forEach(add);
        (s.roles || []).forEach((r) => (r.images || []).forEach(add));
      });
    }
    return list;
  }

  function openProjectModal(projectId) {
    const projects = (state.data && state.data.projects) || [];
    const p = projects.find((item) => item.id === projectId);
    if (!p) return;

    const modal = document.getElementById('project-modal');
    const badge = document.getElementById('modal-badge');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');

    const typeLabel = p.project_type === 'company' ? (p.company || 'Empresa') : (p.project_type === 'personal' ? 'Personal' : p.project_type);
    badge.textContent = `${typeLabel} · ${p.status || 'COMPLETADO'}`;
    title.textContent = p.title || '';

    const allImgs = collectProjectImages(p);
    const techs = Array.isArray(p.technologies) ? p.technologies : [];

    body.innerHTML = `
      <p style="font-size:14px;color:var(--text-muted);line-height:1.65;white-space:pre-line;">${escapeHtml(p.description)}</p>
      ${allImgs.length > 0 ? `
        <div class="modal-gallery">
          ${allImgs.map((src) => `
            <div class="media-frame">
              <img src="${escapeHtml(src)}" alt="${escapeHtml(p.title)}" />
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${techs.length > 0 ? `
        <div class="tags-row">
          ${techs.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}
        </div>
      ` : ''}
      <div class="cta-row">
        ${p.link ? `<a class="btn-primary" href="${escapeHtml(p.link)}" target="_blank">${escapeHtml(t('liveSite'))}</a>` : ''}
        ${p.github_link ? `<a class="btn-secondary" href="${escapeHtml(p.github_link)}" target="_blank">${escapeHtml(t('code'))}</a>` : ''}
      </div>
    `;

    modal.classList.remove('hidden');
  }

  function renderHome() {
    const projects = (state.data && state.data.projects) || [];
    const skills = (state.data && state.data.skills) || [];
    const featured = projects.filter((p) => p.featured);
    const primary = featured.find((p) => p.id === 6) || featured[0] || projects[0];
    const secondary = featured.filter((p) => p.id !== (primary && primary.id)).slice(0, 2);
    const cvUrl = (state.data && state.data.cvUrl) || 'https://offline.mp.engineer/cv-marlon-pecho.pdf';

    const primaryImgs = primary ? (primary.images || []).map((i) => i.image).filter(Boolean) : [];
    const primaryExtra = primaryImgs.slice(1, 7);
    const primaryLogo = primary && primary.content_structure && primary.content_structure.official_logo;
    const isVentify = primary && (primary.id === 6 || (primary.title || '').toLowerCase().includes('ventify'));

    return `
      <section class="hero-grid">
        <div>
          <span class="mono-kicker">${escapeHtml(t('kickerHero'))}</span>
          <h1 class="h1">Marlon Pecho</h1>
          <div id="role-rotator" class="role-rotator">${escapeHtml(ROLES[state.roleIdx])}</div>
          <p class="lead">${escapeHtml(t('heroDesc'))}</p>
          <div class="cta-row">
            <button type="button" class="btn-primary" data-nav="projects">${escapeHtml(t('btnProjects'))}</button>
            <button type="button" class="btn-secondary" data-nav="contact">${escapeHtml(t('btnContact'))}</button>
            <a class="btn-secondary" href="${escapeHtml(cvUrl)}" target="_blank">${escapeHtml(t('btnCv'))}</a>
          </div>
        </div>
        <div class="hero-photo-card">
          <img src="https://offline.mp.engineer/principalmarlonpecho.webp" alt="Marlon Pecho" class="hero-photo" />
        </div>
      </section>

      ${primary ? `
        <section>
          <div class="section-header">
            <h2 class="h2">${escapeHtml(t('featuredTitle'))}</h2>
          </div>
          <div class="bento-grid">
            <article class="card clickable" data-project-id="${primary.id}">
              <div class="card-meta">
                <span>${escapeHtml(primary.project_type === 'company' ? (primary.company || 'Cliente') : (primary.project_type === 'personal' ? 'SaaS Propio · En Producción' : primary.project_type))}</span>
                <span>${escapeHtml(t('viewCase'))}</span>
              </div>
              <div class="title-row">
                ${primaryLogo ? `<img src="${escapeHtml(primaryLogo)}" alt="Logo" class="official-logo" />` : ''}
                <h3 class="card-title-lg">${escapeHtml(primary.title)}</h3>
              </div>
              <p class="card-desc ${isVentify ? '' : 'clamp-2'}">${escapeHtml(primary.description)}</p>
              ${primaryImgs[0] ? `
                <div class="media-frame">
                  <img src="${escapeHtml(primaryImgs[0])}" alt="${escapeHtml(primary.title)}" />
                </div>
              ` : ''}
              ${primaryExtra.length > 0 ? `
                <div class="mini-gallery">
                  ${primaryExtra.map((src, idx) => `
                    <div class="mini-thumb">
                      <img src="${escapeHtml(src)}" alt="Vista ${idx + 2}" />
                      ${idx === 5 && primaryImgs.length > 7 ? `<div class="mini-more">+${primaryImgs.length - 7}</div>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
              <div class="tags-row">
                ${(primary.technologies || []).slice(0, 4).map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}
              </div>
            </article>

            <div class="bento-stack">
              ${secondary.map((p) => {
                const img = (p.images && p.images[0] && p.images[0].image) || '';
                return `
                  <article class="card clickable" data-project-id="${p.id}">
                    <div class="card-meta">
                      <span>${escapeHtml(p.project_type === 'company' ? (p.company || 'Cliente') : (p.project_type === 'personal' ? 'Plataforma Web' : p.project_type))}</span>
                      <span>${escapeHtml(t('viewCase'))}</span>
                    </div>
                    <h3 class="card-title">${escapeHtml(p.title)}</h3>
                    <p class="card-desc clamp-2">${escapeHtml(p.description)}</p>
                    ${img ? `<div class="media-frame"><img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" /></div>` : ''}
                    <div class="tags-row">
                      ${(p.technologies || []).slice(0, 3).map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}
                    </div>
                  </article>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      ${skills.length > 0 ? `
        <section>
          <div class="section-header">
            <h2 class="h2">${escapeHtml(t('stackTitle'))}</h2>
          </div>
          <div class="tags-row" style="border-top:none;padding-top:0;">
            ${skills.slice(0, 14).map((s) => `<span class="tag">${escapeHtml(s.name)}</span>`).join('')}
          </div>
        </section>
      ` : ''}
    `;
  }

  function renderAbout() {
    const timeline = (state.data && state.data.timeline) || [];
    const skills = (state.data && state.data.skills) || [];
    const filteredTimeline = timeline.filter((e) => state.timelineFilter === 'all' || e.type === state.timelineFilter);

    return `
      <section class="section-header">
        <span class="mono-kicker">mp.engineer</span>
        <h1 class="h1">${escapeHtml(t('aboutTitle'))}</h1>
        <p class="lead">${escapeHtml(t('aboutLead'))}</p>
      </section>

      <section style="margin-bottom:36px;">
        <h2 class="h2">${escapeHtml(t('timelineTitle'))}</h2>
        <div class="filter-bar" style="margin-top:14px;">
          <button type="button" class="filter-pill ${state.timelineFilter === 'all' ? 'active' : ''}" data-tl-filter="all">${escapeHtml(t('allProjects'))}</button>
          <button type="button" class="filter-pill ${state.timelineFilter === 'work' ? 'active' : ''}" data-tl-filter="work">Experiencia</button>
          <button type="button" class="filter-pill ${state.timelineFilter === 'education' ? 'active' : ''}" data-tl-filter="education">Educación</button>
        </div>
        <div class="timeline-list">
          ${filteredTimeline.length === 0 ? `<div class="card"><p class="card-desc">Sin registros sincronizados.</p></div>` : filteredTimeline.map((item) => `
            <article class="card">
              <div class="card-meta">
                <span>${escapeHtml(item.type === 'education' ? 'Educación' : 'Experiencia')}</span>
                <span>${escapeHtml(item.start_date || '')}${item.end_date ? ` - ${escapeHtml(item.end_date)}` : ' - Actualidad'}</span>
              </div>
              <h3 class="card-title">${escapeHtml(item.title)}</h3>
              ${item.subtitle ? `<p style="font-size:13px;color:var(--primary);font-weight:600;margin-bottom:6px;">${escapeHtml(item.subtitle)}</p>` : ''}
              ${item.description ? `<p class="card-desc" style="margin-bottom:0;">${escapeHtml(item.description)}</p>` : ''}
            </article>
          `).join('')}
        </div>
      </section>

      <section>
        <h2 class="h2">${escapeHtml(t('skillsTitle'))}</h2>
        <div class="skills-grid">
          ${skills.map((s) => `
            <div class="card" style="padding:14px 16px;">
              <div class="card-meta" style="margin-bottom:4px;">
                <span>${escapeHtml(s.category || 'Skill')}</span>
                <span>${escapeHtml(s.level ? `${s.level}%` : '')}</span>
              </div>
              <strong style="font-size:14px;">${escapeHtml(s.name)}</strong>
            </div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderProjects() {
    const projects = (state.data && state.data.projects) || [];
    const customTypes = Array.from(new Set(
      projects.map((p) => p.project_type).filter((pt) => pt && pt !== 'personal' && pt !== 'company')
    ));

    const tabs = [
      { id: 'all', label: t('allProjects') },
      { id: 'saas', label: t('saas') },
      { id: 'custom', label: t('custom') },
      { id: 'corporate', label: t('corporate') },
      ...customTypes.map((ct) => ({ id: `type:${ct}`, label: ct })),
    ];

    const filtered = projects.filter((p) => {
      if (state.projectFilter === 'all') return true;
      if (state.projectFilter.startsWith('type:')) return p.project_type === state.projectFilter.slice(5);
      return getProjectSections(p).includes(state.projectFilter);
    });

    return `
      <section class="section-header">
        <span class="mono-kicker">Portafolio</span>
        <h1 class="h1">${escapeHtml(t('projectsTitle'))}</h1>
        <p class="lead">${escapeHtml(t('projectsLead'))}</p>
      </section>

      <div class="filter-bar">
        ${tabs.map((tab) => `
          <button type="button" class="filter-pill ${state.projectFilter === tab.id ? 'active' : ''}" data-proj-filter="${escapeHtml(tab.id)}">
            ${escapeHtml(tab.label)}
          </button>
        `).join('')}
      </div>

      <div class="cards-grid">
        ${filtered.map((p) => {
          const img = (p.images && p.images[0] && p.images[0].image) || '';
          const label = p.project_type && p.project_type !== 'personal' && p.project_type !== 'company'
            ? p.project_type
            : (p.company || 'Proyecto');
          return `
            <article class="card clickable" data-project-id="${p.id}">
              ${img ? `<div class="media-frame" style="margin-bottom:14px;"><img src="${escapeHtml(img)}" alt="${escapeHtml(p.title)}" /></div>` : ''}
              <div class="card-meta">
                <span>${escapeHtml(label)}</span>
                <span>${escapeHtml(t('viewCase'))}</span>
              </div>
              <h3 class="card-title">${escapeHtml(p.title)}</h3>
              <p class="card-desc clamp-2">${escapeHtml(p.description)}</p>
              <div class="tags-row">
                ${(p.technologies || []).slice(0, 3).map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderContact() {
    const cvUrl = (state.data && state.data.cvUrl) || 'https://offline.mp.engineer/cv-marlon-pecho.pdf';
    return `
      <section class="section-header">
        <span class="mono-kicker">mp.engineer</span>
        <h1 class="h1">${escapeHtml(t('contactTitle'))}</h1>
        <p class="lead">${escapeHtml(t('contactLead'))}</p>
      </section>

      <div class="card" style="margin-bottom:18px;border-color:rgba(16,185,129,0.35);">
        <p style="font-size:13px;color:#34d399;font-weight:600;">● ${escapeHtml(t('offlineNote'))}</p>
      </div>

      <div class="cards-grid">
        <div class="card">
          <span class="mono-kicker">Email</span>
          <h3 class="card-title" style="font-size:16px;margin-bottom:12px;">contacto@mp.engineer</h3>
          <button type="button" class="btn-secondary" data-copy="contacto@mp.engineer">${escapeHtml(t('copy'))}</button>
        </div>
        <div class="card">
          <span class="mono-kicker">Web & Portafolio</span>
          <h3 class="card-title" style="font-size:16px;margin-bottom:12px;">marlon-pecho.vercel.app</h3>
          <button type="button" class="btn-secondary" data-copy="https://marlon-pecho.vercel.app">${escapeHtml(t('copy'))}</button>
        </div>
        <div class="card">
          <span class="mono-kicker">Currículum</span>
          <h3 class="card-title" style="font-size:16px;margin-bottom:12px;">CV Marlon Pecho (PDF)</h3>
          <a class="btn-primary" href="${escapeHtml(cvUrl)}" target="_blank">${escapeHtml(t('btnCv'))}</a>
        </div>
      </div>
    `;
  }

  function render() {
    const main = document.getElementById('app-main');
    if (!main) return;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });

    document.querySelectorAll('.nav-link').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === state.tab);
    });

    if (state.tab === 'home') main.innerHTML = renderHome();
    else if (state.tab === 'about') main.innerHTML = renderAbout();
    else if (state.tab === 'projects') main.innerHTML = renderProjects();
    else if (state.tab === 'contact') main.innerHTML = renderContact();

    main.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        state.tab = el.getAttribute('data-nav');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
      });
    });

    main.querySelectorAll('[data-project-id]').forEach((el) => {
      el.addEventListener('click', () => {
        openProjectModal(Number(el.getAttribute('data-project-id')));
      });
    });

    main.querySelectorAll('[data-proj-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        state.projectFilter = el.getAttribute('data-proj-filter');
        render();
      });
    });

    main.querySelectorAll('[data-tl-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        state.timelineFilter = el.getAttribute('data-tl-filter');
        render();
      });
    });

    main.querySelectorAll('[data-copy]').forEach((el) => {
      el.addEventListener('click', () => {
        const val = el.getAttribute('data-copy');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(() => showToast(t('copied')));
        } else {
          showToast(val);
        }
      });
    });
  }

  function startParticles() {
    const canvas = document.getElementById('particles-bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const dots = Array.from({ length: 32 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = state.dark ? 'rgba(6, 182, 212, 0.35)' : 'rgba(2, 132, 199, 0.25)';
      dots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
        if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  async function init() {
    document.querySelectorAll('.navbar [data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        state.tab = el.getAttribute('data-nav');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        render();
      });
    });

    document.getElementById('btn-lang')?.addEventListener('click', () => {
      state.lang = state.lang === 'es' ? 'en' : 'es';
      document.getElementById('btn-lang').textContent = state.lang.toUpperCase();
      render();
    });

    document.getElementById('btn-theme')?.addEventListener('click', () => {
      state.dark = !state.dark;
      document.documentElement.classList.toggle('dark', state.dark);
      document.getElementById('btn-theme').textContent = state.dark ? '☀' : '☾';
    });

    document.getElementById('btn-go-admin')?.addEventListener('click', () => {
      window.location.href = 'https://marlon-pecho.vercel.app/admin';
    });

    document.getElementById('modal-close')?.addEventListener('click', () => {
      document.getElementById('project-modal')?.classList.add('hidden');
    });

    document.getElementById('project-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'project-modal') {
        e.currentTarget.classList.add('hidden');
      }
    });

    try {
      const res = await fetch('https://offline.mp.engineer/data.json');
      state.data = await res.json();
      if (state.data && state.data.themeSettings && state.data.themeSettings.primary_color) {
        document.documentElement.style.setProperty('--primary', state.data.themeSettings.primary_color);
      }
      if (state.data && state.data.syncedAt) {
        const d = new Date(state.data.syncedAt);
        const pill = document.getElementById('sync-badge');
        if (pill && !isNaN(d.getTime())) {
          pill.textContent = `● Offline (${d.toLocaleDateString()})`;
        }
      }
    } catch {
      state.data = { projects: [], skills: [], timeline: [] };
    }

    startParticles();
    setInterval(() => {
      state.roleIdx = (state.roleIdx + 1) % ROLES.length;
      const el = document.getElementById('role-rotator');
      if (el) el.textContent = ROLES[state.roleIdx];
    }, 3200);

    render();
  }

  init();
})();
