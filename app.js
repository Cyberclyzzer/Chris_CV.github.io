'use strict';

/**
 * Christopher Granadillo — Portfolio & Interactive CV Script
 * Fetches public repositories exclusively from GitHub API (Cyberclyzzer),
 * provides dynamic language filtering, search, sorting, ES/EN i18n,
 * certificate lightbox, and print/PDF CV export.
 */

const CONFIG = {
  githubUsername: 'Cyberclyzzer',
  apiUrl: 'https://api.github.com/users/Cyberclyzzer/repos?sort=updated&per_page=100',
  excludeGithubPagesRepo: true,
  cacheKey: 'cyberclyzzer_repos_cache_v1',
  cacheTtlMs: 10 * 60 * 1000, // 10 minutes
};

const LANGUAGE_COLORS = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Go: '#00ADD8',
  Java: '#b07219',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Shell: '#89e051',
  C: '#555555',
  'C++': '#f34b7d',
  'C#': '#178600',
  Dockerfile: '#384d54',
  Jupyter: '#DA5B0B',
  Other: '#94a3b8',
};

const LANGUAGE_SVGS = {
  Python:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3776AB" d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h3.9v.6H6.5S4 6 4 9.7s2.2 3.6 2.2 3.6h1.3v-1.7s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2.1V4.1S16 2 11.9 2zm-2 1.2a.7.7 0 110 1.4.7.7 0 010-1.4z"/><path fill="#FFD43B" d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9H12v-.6h5.5s2.5.3 2.5-3.4-2.2-3.6-2.2-3.6h-1.3v1.7s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2.1v3.2S8 22 12.1 22zm2-1.2a.7.7 0 110-1.4.7.7 0 010 1.4z"/></svg>',
  JavaScript:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="3" fill="#F7DF1E"/><path fill="#000" d="M13.3 17.5c.4.7.9 1.2 1.8 1.2.8 0 1.3-.4 1.3-.9 0-.6-.5-.9-1.4-1.3l-.5-.2c-1.4-.6-2.3-1.3-2.3-2.9 0-1.4 1.1-2.5 2.8-2.5 1.2 0 2.1.4 2.7 1.6l-1.5.9c-.3-.6-.7-.8-1.2-.8-.6 0-.9.4-.9.8 0 .6.4.8 1.2 1.2l.5.2c1.6.7 2.5 1.4 2.5 3 0 1.7-1.4 2.7-3.2 2.7-1.8 0-2.9-.8-3.5-2l1.7-.9zm-6.1.2c.3.5.6.9 1.2.9.6 0 1-.2 1-1.2V11h1.9v6.5c0 2-1.2 2.9-2.8 2.9-1.5 0-2.4-.8-2.9-1.8l1.6-.9z"/></svg>',
  TypeScript:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="3" fill="#3178C6"/><path fill="#FFF" d="M13.5 13h-2.3v7H9.4v-7H7.1v-1.6h6.4V13zm1.1 5.1c.5.4 1.2.7 2 .7.8 0 1.3-.3 1.3-.8 0-.5-.4-.8-1.4-1.2-1.5-.6-2.3-1.3-2.3-2.6 0-1.5 1.2-2.5 3-2.5.9 0 1.7.2 2.3.6l-.6 1.5c-.5-.3-1.1-.5-1.7-.5-.7 0-1.1.3-1.1.7 0 .5.4.7 1.5 1.1 1.5.6 2.2 1.4 2.2 2.7 0 1.5-1.2 2.6-3.3 2.6-1 0-2-.3-2.6-.8l.7-1.5z"/></svg>',
  Go:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="3" fill="#00ADD8"/><path fill="#FFF" d="M10.4 12.6H7.8v-1.4h4.3c0 2.7-1.6 4.4-4 4.4-2.3 0-4.1-1.7-4.1-4.1s1.8-4.1 4.1-4.1c1.4 0 2.6.6 3.3 1.6l-1.3 1c-.4-.6-1.1-1-2-1-1.3 0-2.3 1-2.3 2.5s1 2.5 2.3 2.5c1.1 0 1.9-.6 2.3-1.4zm6.4 3c-2.2 0-3.8-1.7-3.8-4.1s1.6-4.1 3.8-4.1 3.8 1.7 3.8 4.1-1.6 4.1-3.8 4.1zm0-6.6c-1.2 0-2 1-2 2.5s.8 2.5 2 2.5 2-1 2-2.5-.8-2.5-2-2.5z"/></svg>',
  Java:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path fill="#5382A1" d="M8.8 16.5s-.9.5.6.7c1.8.2 2.8.2 4.8-.2 0 0 .5.3 1.3.6-4.5 1.9-10.2-.1-6.7-1.1zm-.5-2.1s-1 .7.5.9c2 .2 3.5.2 6.2-.3 0 0 .4.4 1 .6-5.5 1.6-11.6.1-7.7-1.2z"/><path fill="#F89820" d="M13.2 10.6c1.1 1.3-.3 2.5-.3 2.5s2.8-1.5 1.5-3.3c-1.2-1.7-2.1-2.5 2.9-5.4 0 0-7.9 2-4.1 6.2z"/><path fill="#5382A1" d="M18.6 18.4s.7.6-.8 1c-2.8.9-11.8 1.1-14.3 0-.9-.4.8-.9 1.3-1 .5-.1.9-.1.9-.1-1-.7-6.6 1.4-2.8 2 10.2 1.7 18.6-.7 15.7-1.9z"/><path fill="#F89820" d="M13.9 2s2.4 2.4-2.3 6.1c-3.7 3-.8 4.7 0 6.6-2.1-1.9-3.7-3.6-2.6-5.2 1.5-2.3 5.7-3.4 4.9-7.5z"/></svg>',
  Rust:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#1E293B" stroke="#DEA584" stroke-width="1.8"/><path fill="#DEA584" d="M12 1.8l1.1 1.7h2l.3 2 1.8.8-.5 1.9 1.3 1.5-1.3 1.5.5 1.9-1.8.8-.3 2h-2L12 22.2l-1.1-1.7h-2l-.3-2-1.8-.8.5-1.9L6 14.3l1.3-1.5-.5-1.9 1.8-.8.3-2h2L12 1.8zm0 4.4a5.8 5.8 0 100 11.6 5.8 5.8 0 000-11.6z"/><path fill="#F8FAFC" d="M9.3 9h3.4c1.3 0 2.1.7 2.1 1.8 0 .9-.5 1.5-1.4 1.7l1.5 2.5h-1.8l-1.3-2.2h-.9V15H9.3V9zm1.6 1.3v1.3h1.6c.5 0 .8-.2.8-.6s-.3-.7-.8-.7h-1.6z"/></svg>',
  HTML:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3z"/><path fill="#FFF" d="M12 7.5H7.8l.3 3.2H12v2.4H8.3l.2 2.4L12 16.5v2.5l-5.2-1.4-.5-5.6h.1l-.4-4.5H12v2z"/></svg>',
  CSS:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><path fill="#264DE4" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3z"/><path fill="#FFF" d="M12 7.5H7.8l.2 2.2H12v2.2H8.2l.3 3.6 3.5 1v2.5l-5.2-1.4-.6-6.9h-.1l-.3-3.2H12z"/></svg>',
  Shell:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2.5" fill="#1E293B" stroke="#89E051" stroke-width="1.6"/><path fill="none" stroke="#89E051" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M7 9l3.5 3L7 15m5.5 0h4.5"/></svg>',
};

function createLanguageVisual(lang) {
  const markup = LANGUAGE_SVGS[lang];
  if (markup) {
    const tpl = document.createElement('template');
    tpl.innerHTML = markup;
    return tpl.content.firstElementChild;
  }
  const dot = document.createElement('span');
  dot.className = 'w-2.5 h-2.5 rounded-full inline-block shrink-0';
  dot.style.backgroundColor = LANGUAGE_COLORS[lang] || LANGUAGE_COLORS.Other;
  return dot;
}

const I18N = {
  es: {
    pageTitle: 'Christopher Granadillo | Ciberseguridad & Ingeniería en Computación',
    'a11y.skip': 'Saltar al contenido principal',
    'nav.profile': 'Perfil',
    'nav.stack': 'Stack Técnico',
    'nav.credentials': 'Certificaciones',
    'nav.projects': 'Repositorios',
    'nav.exportPdf': 'Exportar CV (PDF)',
    'hero.role': 'Ciberseguridad (Red/Blue Team · OSINT · Cloud) · Ingeniero en Computación',
    'hero.badge': 'Ciberseguridad · Ingeniero en Computación (UJAP)',
    'hero.subtitle':
      'Ciberseguridad Ofensiva & Defensiva (Red Team · Blue Team · OSINT · Cloud) · Redes & Ingeniería de Software',
    'hero.summary':
      'Profesional enfocado principalmente en <strong class="text-emerald-300 font-semibold">Ciberseguridad</strong> (<strong class="text-cyan-300 font-medium">Red Team</strong>, <strong class="text-emerald-300 font-medium">Blue Team</strong>, <strong class="text-cyan-300 font-medium">OSINT</strong> y <strong class="text-emerald-300 font-medium">Cloud Security</strong>) e Ingeniero en Computación egresado de la <strong class="text-slate-100 font-semibold">Universidad José Antonio Páez (UJAP)</strong>. Combino práctica activa en análisis de vulnerabilidades, redes y competencias CTF con desarrollo de software (Backend, Frontend & Mobile) para automatizar herramientas y construir sistemas seguros.',
    'hero.credlyBtn': 'Certificaciones Credly (Cisco & AWS)',
    'hero.projectsBtn': 'Explorar Repositorios',
    'snapshot.header': 'Ficha Técnica',
    'snapshot.degreeLabel': 'Formación Académica',
    'snapshot.degreeValue': 'Ingeniería en Computación · UJAP',
    'snapshot.focusLabel': 'Áreas de Enfoque',
    'meta.locationLabel': 'Ubicación:',
    'meta.languagesLabel': 'Idiomas:',
    'meta.languagesValue': 'Español (Nativo) · Inglés (Competencia técnica y profesional)',
    'achievement.placeBadge': '3er Lugar · CTF',
    'achievement.semesterBadge': '7mo vs. 10mo Sem.',
    'achievement.description':
      '<strong class="text-emerald-300 font-semibold">3er Lugar</strong> en competencia de ciberseguridad cursando <strong class="text-cyan-300 font-semibold">7mo semestre</strong> frente a equipos de <strong class="text-slate-100 font-semibold">10mo semestre</strong>.',
    'achievement.zoom': 'Ver certificado',
    'stack.kicker': 'Capacidades Técnicas',
    'stack.title': 'Stack Técnico & Fundamentos de Ingeniería',
    'stack.subtitle':
      'Organización estructurada de tecnologías, arquitectura y disciplinas aplicadas en desarrollo de software y seguridad informática.',
    'stack.catLanguages': 'Lenguajes de Programación',
    'stack.catLanguagesDesc':
      'Scripting de seguridad, automatización, herramientas de sistemas y desarrollo de aplicaciones.',
    'stack.catFrameworks': 'Frameworks & Desarrollo (Web / Mobile)',
    'stack.catFrameworksDesc':
      'Interfaces reactivas, aplicaciones móviles multiplataforma y APIs REST seguras.',
    'stack.catDatabases': 'Bases de Datos',
    'stack.catDatabasesDesc':
      'Modelado relacional, consultas seguras y almacenamiento orientado a documentos.',
    'stack.catCS': 'Redes & Fundamentos de Ingeniería',
    'stack.catCSDesc':
      'Base de ciencias de la computación, redes y arquitectura para sistemas seguros y escalables.',
    'stack.csDataStructures': 'Estructuras de Datos',
    'stack.csDesignPatterns': 'Patrones de Diseño',
    'stack.csNetworking': 'Redes de Computadoras',
    'stack.csArchitecture': 'Arquitectura de Sistemas',
    'stack.catSecurity': 'Ciberseguridad, Cloud & Laboratorios Prácticos',
    'stack.catSecurityDesc':
      'Enfoque principal en seguridad ofensiva y defensiva, inteligencia de fuentes abiertas (OSINT), seguridad en la nube y práctica continua en laboratorios reales.',
    'stack.secCloud': 'Seguridad en la Nube (AWS)',
    'stack.secCredly': 'Certificaciones Cisco & AWS (Credly)',
    'credentials.kicker': 'Validación, Logros & Entrenamiento',
    'credentials.title': 'Certificaciones, Logros & Laboratorios',
    'credentials.credlyTitle': 'Insignias y Certificaciones en Cisco y AWS',
    'credentials.credlyDesc':
      'Insignias digitales verificables en redes, ciberseguridad y fundamentos de seguridad en la nube con Cisco y AWS.',
    'credentials.credlyLink': 'Verificar en Credly',
    'credentials.labsTag': 'Práctica Continua',
    'credentials.labsTitle': 'Plataformas de Ciberseguridad & Wargames',
    'credentials.htbDesc': 'Pentesting y explotación',
    'credentials.thmDesc': 'Red Team, Blue Team y SOC',
    'credentials.otwDesc': '(Linux y Web)',
    'projects.kicker': 'Código Fuente en Vivo',
    'projects.title': 'Repositorios de GitHub',
    'projects.subtitle':
      'Sincronizado dinámicamente desde la API pública de GitHub (<code class="font-mono text-cyan-300">Cyberclyzzer</code>).',
    'projects.searchPlaceholder': 'Buscar repositorio...',
    'projects.sortLabel': 'Ordenar repositorios',
    'projects.sortUpdated': 'Más recientes',
    'projects.sortStars': 'Más estrellas',
    'projects.sortName': 'Nombre (A-Z)',
    'projects.includeForks': 'Incluir forks',
    'projects.loading': 'Consultando repositorios en api.github.com...',
    'projects.allLanguages': 'Todos',
    'projects.otherLanguage': 'Otros',
    'projects.noDescription': 'Repositorio público sin descripción registrada en GitHub.',
    'projects.updatedPrefix': 'Actualizado',
    'projects.viewRepo': 'Ver código',
    'projects.liveDemo': 'Demo',
    'projects.forkBadge': 'Fork',
    'projects.countLabel': 'Mostrando {shown} de {total} repositorios públicos',
    'projects.emptyFilter': 'Ningún repositorio coincide con el filtro seleccionado.',
    'projects.emptyAccount': 'No se encontraron repositorios públicos disponibles para mostrar.',
    'projects.rateLimitError':
      'Se alcanzó temporalmente el límite de consultas de la API pública de GitHub. Puedes explorar los repositorios directamente en GitHub.',
    'projects.networkError':
      'No se pudo conectar con la API pública de GitHub en este momento. Verifica tu conexión o visita el perfil directamente.',
    'projects.retryBtn': 'Reintentar conexión',
    'footer.location': 'Valencia / Naguanagua, Carabobo, Venezuela',
    'footer.backToTop': 'Arriba ↑',
  },
  en: {
    pageTitle: 'Christopher Granadillo | Cybersecurity & Computer Engineering',
    'a11y.skip': 'Skip to main content',
    'nav.profile': 'Profile',
    'nav.stack': 'Tech Stack',
    'nav.credentials': 'Certifications',
    'nav.projects': 'Repositories',
    'nav.exportPdf': 'Export CV (PDF)',
    'hero.role': 'Cybersecurity (Red/Blue Team · OSINT · Cloud) · Computer Engineer',
    'hero.badge': 'Cybersecurity · Computer Engineer (UJAP)',
    'hero.subtitle':
      'Offensive & Defensive Cybersecurity (Red Team · Blue Team · OSINT · Cloud) · Networking & Software Engineering',
    'hero.summary':
      'Professional focused primarily on <strong class="text-emerald-300 font-semibold">Cybersecurity</strong> (<strong class="text-cyan-300 font-medium">Red Team</strong>, <strong class="text-emerald-300 font-medium">Blue Team</strong>, <strong class="text-cyan-300 font-medium">OSINT</strong>, and <strong class="text-emerald-300 font-medium">Cloud Security</strong>) and Computer Engineering graduate from <strong class="text-slate-100 font-semibold">Universidad José Antonio Páez (UJAP)</strong>. I combine hands-on vulnerability analysis, networking, and CTF competition experience with software engineering (Backend, Frontend & Mobile) to build security tooling and resilient systems.',
    'hero.credlyBtn': 'Credly Certifications (Cisco & AWS)',
    'hero.projectsBtn': 'Explore Repositories',
    'snapshot.header': 'Candidate Snapshot',
    'snapshot.degreeLabel': 'Education',
    'snapshot.degreeValue': 'B.S. in Computer Engineering · UJAP',
    'snapshot.focusLabel': 'Core Focus',
    'meta.locationLabel': 'Location:',
    'meta.languagesLabel': 'Languages:',
    'meta.languagesValue': 'Spanish (Native) · English (Technical & Professional Proficiency)',
    'achievement.placeBadge': '3rd Place · CTF',
    'achievement.semesterBadge': '7th vs. 10th Sem.',
    'achievement.description':
      '<strong class="text-emerald-300 font-semibold">3rd Place</strong> cybersecurity podium finish earned in my <strong class="text-cyan-300 font-semibold">7th semester</strong> against <strong class="text-slate-100 font-semibold">10th semester</strong> teams.',
    'achievement.zoom': 'View certificate',
    'stack.kicker': 'Technical Capabilities',
    'stack.title': 'Tech Stack & Engineering Foundations',
    'stack.subtitle':
      'Structured overview of languages, frameworks, system architecture, and security disciplines applied in production and labs.',
    'stack.catLanguages': 'Programming Languages',
    'stack.catLanguagesDesc':
      'Security scripting, automation, systems tooling, and application development.',
    'stack.catFrameworks': 'Frameworks & Development (Web / Mobile)',
    'stack.catFrameworksDesc':
      'Reactive web interfaces, cross-platform mobile apps, and secure REST APIs.',
    'stack.catDatabases': 'Databases',
    'stack.catDatabasesDesc':
      'Relational data modeling, secure queries, and document-oriented storage.',
    'stack.catCS': 'Networking & Engineering Foundations',
    'stack.catCSDesc':
      'Computer Science, networking, and architectural foundations for secure, scalable systems.',
    'stack.csDataStructures': 'Data Structures',
    'stack.csDesignPatterns': 'Design Patterns',
    'stack.csNetworking': 'Computer Networks',
    'stack.csArchitecture': 'Systems Architecture',
    'stack.catSecurity': 'Cybersecurity, Cloud & Practical Labs',
    'stack.catSecurityDesc':
      'Primary focus on offensive and defensive security, open-source intelligence (OSINT), cloud security, and continuous hands-on lab practice.',
    'stack.secCloud': 'Cloud Security (AWS)',
    'stack.secCredly': 'Cisco & AWS Certifications (Credly)',
    'credentials.kicker': 'Validation, Achievements & Training',
    'credentials.title': 'Certifications, Achievements & Labs',
    'credentials.credlyTitle': 'Cisco & AWS Badges and Certifications',
    'credentials.credlyDesc':
      'Verifiable digital badges in computer networking, cybersecurity, and cloud security fundamentals with Cisco and AWS.',
    'credentials.credlyLink': 'Verify on Credly',
    'credentials.labsTag': 'Continuous Practice',
    'credentials.labsTitle': 'Cybersecurity Platforms & Wargames',
    'credentials.htbDesc': 'Pentesting & exploitation',
    'credentials.thmDesc': 'Red Team, Blue Team & SOC',
    'credentials.otwDesc': '(Linux & Web)',
    'projects.kicker': 'Live Source Code',
    'projects.title': 'GitHub Repositories',
    'projects.subtitle':
      'Dynamically fetched from the public GitHub REST API (<code class="font-mono text-cyan-300">Cyberclyzzer</code>).',
    'projects.searchPlaceholder': 'Search repository...',
    'projects.sortLabel': 'Sort repositories',
    'projects.sortUpdated': 'Recently updated',
    'projects.sortStars': 'Most stars',
    'projects.sortName': 'Name (A-Z)',
    'projects.includeForks': 'Include forks',
    'projects.loading': 'Fetching repositories from api.github.com...',
    'projects.allLanguages': 'All',
    'projects.otherLanguage': 'Other',
    'projects.noDescription': 'Public repository with no description provided on GitHub.',
    'projects.updatedPrefix': 'Updated',
    'projects.viewRepo': 'View code',
    'projects.liveDemo': 'Live',
    'projects.forkBadge': 'Fork',
    'projects.countLabel': 'Showing {shown} of {total} public repositories',
    'projects.emptyFilter': 'No repositories match the selected filter.',
    'projects.emptyAccount': 'No public repositories available to display.',
    'projects.rateLimitError':
      'GitHub public API rate limit temporarily reached. You can browse all repositories directly on GitHub.',
    'projects.networkError':
      'Unable to reach the GitHub public API right now. Check your connection or visit the profile directly.',
    'projects.retryBtn': 'Retry',
    'footer.location': 'Valencia / Naguanagua, Carabobo, Venezuela',
    'footer.backToTop': 'Top ↑',
  },
};

const I18N_HTML_KEYS = new Set([
  'hero.summary',
  'achievement.description',
  'projects.subtitle',
]);

const state = {
  lang: 'es',
  allRepos: [],
  selectedLanguage: 'ALL',
  searchQuery: '',
  sortBy: 'updated',
  includeForks: false,
  fetchStatus: 'loading', // 'loading' | 'ready' | 'error'
  errorType: null, // 'rate_limit' | 'network'
};

// DOM References
const elements = {
  langToggle: document.getElementById('lang-toggle'),
  langLabel: document.getElementById('lang-label'),
  langAlt: document.getElementById('lang-alt'),
  printBtn: document.getElementById('print-cv-btn'),
  mobileMenuBtn: document.getElementById('mobile-menu-btn'),
  mobileMenu: document.getElementById('mobile-menu'),
  repoSearch: document.getElementById('repo-search'),
  repoSort: document.getElementById('repo-sort'),
  toggleForks: document.getElementById('toggle-forks'),
  languageFilters: document.getElementById('language-filters'),
  reposCount: document.getElementById('repos-count'),
  reposGrid: document.getElementById('repos-grid'),
  certModal: document.getElementById('cert-modal'),
  openCertModal: document.getElementById('open-cert-modal'),
  closeCertModal: document.getElementById('close-cert-modal'),
};

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.es[key] ?? key;
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.title = t('pageTitle');

  if (elements.langLabel && elements.langAlt) {
    elements.langLabel.textContent = state.lang.toUpperCase();
    elements.langAlt.textContent = state.lang === 'es' ? 'EN' : 'ES';
  }

  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    if (!key) return;
    const value = t(key);
    if (I18N_HTML_KEYS.has(key)) {
      node.innerHTML = value;
    } else {
      node.textContent = value;
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
    const key = node.getAttribute('data-i18n-placeholder');
    if (key) {
      node.setAttribute('placeholder', t(key));
    }
  });

  if (state.fetchStatus === 'ready') {
    renderLanguageFilters();
    renderRepos();
  } else if (state.fetchStatus === 'error') {
    renderErrorState();
  }
}

function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const locale = state.lang === 'es' ? 'es-VE' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

function getBaseRepos() {
  return state.allRepos.filter((repo) => {
    if (CONFIG.excludeGithubPagesRepo && repo.name.toLowerCase().endsWith('.github.io')) {
      return false;
    }
    if (!state.includeForks && repo.fork) {
      return false;
    }
    return true;
  });
}

function getFilteredAndSortedRepos() {
  const base = getBaseRepos();
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = base.filter((repo) => {
    const repoLang = repo.language || '__OTHER__';
    if (state.selectedLanguage !== 'ALL' && repoLang !== state.selectedLanguage) {
      return false;
    }
    if (query) {
      const haystack = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
      return haystack.includes(query);
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (state.sortBy === 'stars') {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return new Date(b.updated_at) - new Date(a.updated_at);
    }
    if (state.sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at);
  });

  return { baseCount: base.length, visible: filtered };
}

function renderLanguageFilters() {
  const container = elements.languageFilters;
  if (!container) return;

  const baseRepos = getBaseRepos();
  const counts = new Map();

  baseRepos.forEach((repo) => {
    const langKey = repo.language || '__OTHER__';
    counts.set(langKey, (counts.get(langKey) || 0) + 1);
  });

  if (state.selectedLanguage !== 'ALL' && !counts.has(state.selectedLanguage)) {
    state.selectedLanguage = 'ALL';
  }

  container.textContent = '';

  const createPill = (key, label, count) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-pill${state.selectedLanguage === key ? ' is-active' : ''}`;
    btn.setAttribute('aria-pressed', String(state.selectedLanguage === key));

    if (key !== 'ALL') {
      btn.appendChild(createLanguageVisual(key));
    }

    const text = document.createElement('span');
    text.textContent = `${label} (${count})`;
    btn.appendChild(text);

    btn.addEventListener('click', () => {
      state.selectedLanguage = key;
      renderLanguageFilters();
      renderRepos();
    });

    return btn;
  };

  container.appendChild(createPill('ALL', t('projects.allLanguages'), baseRepos.length));

  const sortedLangs = Array.from(counts.entries()).sort((a, b) => {
    if (a[0] === '__OTHER__') return 1;
    if (b[0] === '__OTHER__') return -1;
    return b[1] - a[1] || a[0].localeCompare(b[0]);
  });

  sortedLangs.forEach(([langKey, count]) => {
    const label = langKey === '__OTHER__' ? t('projects.otherLanguage') : langKey;
    container.appendChild(createPill(langKey, label, count));
  });
}

function createRepoCard(repo) {
  const article = document.createElement('article');
  article.className = 'repo-card';

  // Top section: name + badges + description
  const top = document.createElement('div');
  top.className = 'min-w-0 space-y-2.5';

  const headerRow = document.createElement('div');
  headerRow.className = 'min-w-0 flex items-start justify-between gap-2';

  const titleLink = document.createElement('a');
  titleLink.href = repo.html_url;
  titleLink.target = '_blank';
  titleLink.rel = 'noopener noreferrer';
  titleLink.className =
    'repo-card-title flex-1 font-mono text-base font-semibold text-white hover:text-cyan-300 transition-colors';
  titleLink.textContent = repo.name;
  headerRow.appendChild(titleLink);

  if (repo.fork) {
    const forkBadge = document.createElement('span');
    forkBadge.className =
      'shrink-0 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-400 border border-slate-700';
    forkBadge.textContent = t('projects.forkBadge');
    headerRow.appendChild(forkBadge);
  }

  top.appendChild(headerRow);

  const desc = document.createElement('p');
  desc.className = 'text-sm text-slate-300/90 leading-relaxed line-clamp-3 break-words';
  desc.textContent = repo.description || t('projects.noDescription');
  top.appendChild(desc);

  // Topics (up to 4)
  if (Array.isArray(repo.topics) && repo.topics.length > 0) {
    const topicsRow = document.createElement('div');
    topicsRow.className = 'flex flex-wrap gap-1.5 pt-1 no-print';
    repo.topics.slice(0, 4).forEach((topic) => {
      const chip = document.createElement('span');
      chip.className =
        'px-2 py-0.5 rounded-md text-[11px] font-mono bg-cyan-500/10 text-cyan-300 border border-cyan-500/20';
      chip.textContent = topic;
      topicsRow.appendChild(chip);
    });
    top.appendChild(topicsRow);
  }

  // Bottom section: metadata & links
  const bottom = document.createElement('div');
  bottom.className = 'pt-3 border-t border-slate-800/80 space-y-3';

  const metaRow = document.createElement('div');
  metaRow.className = 'flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400';

  const leftMeta = document.createElement('div');
  leftMeta.className = 'flex items-center gap-3';

  const langSpan = document.createElement('span');
  langSpan.className = 'inline-flex items-center gap-1.5 text-slate-300';
  const langIcon = createLanguageVisual(repo.language);
  const langText = document.createElement('span');
  langText.textContent = repo.language || t('projects.otherLanguage');
  langSpan.append(langIcon, langText);
  leftMeta.appendChild(langSpan);

  const starsSpan = document.createElement('span');
  starsSpan.className = 'inline-flex items-center gap-1';
  starsSpan.title = 'Stars';
  starsSpan.textContent = `★ ${repo.stargazers_count}`;
  leftMeta.appendChild(starsSpan);

  const updatedSpan = document.createElement('span');
  updatedSpan.textContent = `${t('projects.updatedPrefix')} ${formatDate(repo.pushed_at || repo.updated_at)}`;

  metaRow.append(leftMeta, updatedSpan);
  bottom.appendChild(metaRow);

  const actionsRow = document.createElement('div');
  actionsRow.className = 'flex items-center justify-between gap-3 text-xs font-mono no-print';

  const repoLink = document.createElement('a');
  repoLink.href = repo.html_url;
  repoLink.target = '_blank';
  repoLink.rel = 'noopener noreferrer';
  repoLink.className = 'inline-flex items-center gap-1 text-cyan-400 hover:text-emerald-300 font-semibold transition-colors';
  repoLink.textContent = `${t('projects.viewRepo')} →`;
  actionsRow.appendChild(repoLink);

  if (repo.homepage && /^https?:\/\//i.test(repo.homepage)) {
    const demoLink = document.createElement('a');
    demoLink.href = repo.homepage;
    demoLink.target = '_blank';
    demoLink.rel = 'noopener noreferrer';
    demoLink.className = 'inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors';
    demoLink.textContent = `${t('projects.liveDemo')} ↗`;
    actionsRow.appendChild(demoLink);
  }

  bottom.appendChild(actionsRow);
  article.append(top, bottom);
  return article;
}

function renderRepos() {
  const grid = elements.reposGrid;
  if (!grid) return;

  const { baseCount, visible } = getFilteredAndSortedRepos();

  if (elements.reposCount) {
    elements.reposCount.textContent = t('projects.countLabel')
      .replace('{shown}', String(visible.length))
      .replace('{total}', String(baseCount));
  }

  grid.textContent = '';

  if (visible.length === 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className =
      'col-span-full rounded-2xl border border-slate-800 bg-surface/70 p-8 text-center text-sm text-slate-400';
    emptyBox.textContent = baseCount === 0 ? t('projects.emptyAccount') : t('projects.emptyFilter');
    grid.appendChild(emptyBox);
    return;
  }

  const fragment = document.createDocumentFragment();
  visible.forEach((repo) => {
    fragment.appendChild(createRepoCard(repo));
  });
  grid.appendChild(fragment);
}

function renderErrorState() {
  const grid = elements.reposGrid;
  if (!grid) return;

  if (elements.reposCount) {
    elements.reposCount.textContent = '';
  }

  grid.textContent = '';
  const box = document.createElement('div');
  box.className =
    'col-span-full rounded-2xl border border-amber-500/30 bg-surface/90 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4';

  const msg = document.createElement('p');
  msg.className = 'text-sm text-slate-300 max-w-2xl';
  msg.textContent = state.errorType === 'rate_limit' ? t('projects.rateLimitError') : t('projects.networkError');

  const actions = document.createElement('div');
  actions.className = 'flex flex-wrap items-center gap-3 shrink-0 no-print';

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className =
    'px-4 py-2 rounded-lg bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-xs font-mono hover:bg-cyan-500/25 transition-colors cursor-pointer';
  retryBtn.textContent = t('projects.retryBtn');
  retryBtn.addEventListener('click', () => loadGitHubRepos({ bypassCache: true }));

  const ghLink = document.createElement('a');
  ghLink.href = `https://github.com/${CONFIG.githubUsername}?tab=repositories`;
  ghLink.target = '_blank';
  ghLink.rel = 'noopener noreferrer';
  ghLink.className =
    'px-4 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs font-mono hover:border-emerald-400/50 transition-colors';
  ghLink.textContent = `github.com/${CONFIG.githubUsername} ↗`;

  actions.append(retryBtn, ghLink);
  box.append(msg, actions);
  grid.appendChild(box);
}

function readCachedRepos() {
  try {
    const raw = sessionStorage.getItem(CONFIG.cacheKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.repos) || typeof parsed.timestamp !== 'number') {
      return null;
    }
    if (Date.now() - parsed.timestamp > CONFIG.cacheTtlMs) {
      return null;
    }
    return parsed.repos;
  } catch {
    return null;
  }
}

function writeCachedRepos(repos) {
  try {
    sessionStorage.setItem(
      CONFIG.cacheKey,
      JSON.stringify({ timestamp: Date.now(), repos })
    );
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

async function loadGitHubRepos({ bypassCache = false } = {}) {
  state.fetchStatus = 'loading';
  state.errorType = null;

  if (elements.reposCount) {
    elements.reposCount.textContent = t('projects.loading');
  }

  if (!bypassCache) {
    const cached = readCachedRepos();
    if (cached) {
      state.allRepos = cached;
      state.fetchStatus = 'ready';
      renderLanguageFilters();
      renderRepos();
      return;
    }
  }

  try {
    const response = await fetch(CONFIG.apiUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      state.fetchStatus = 'error';
      state.errorType = response.status === 403 || response.status === 429 ? 'rate_limit' : 'network';
      renderErrorState();
      return;
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected GitHub API payload');
    }

    state.allRepos = data;
    state.fetchStatus = 'ready';
    writeCachedRepos(data);
    renderLanguageFilters();
    renderRepos();
  } catch {
    state.fetchStatus = 'error';
    state.errorType = 'network';
    renderErrorState();
  }
}

function setupModal() {
  const { certModal, openCertModal, closeCertModal } = elements;
  if (!certModal || !openCertModal || !closeCertModal) return;

  const open = () => {
    certModal.classList.remove('hidden');
    certModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    closeCertModal.focus();
  };

  const close = () => {
    certModal.classList.add('hidden');
    certModal.classList.remove('flex');
    document.body.style.overflow = '';
    openCertModal.focus();
  };

  openCertModal.addEventListener('click', open);
  closeCertModal.addEventListener('click', close);

  certModal.addEventListener('click', (event) => {
    if (event.target === certModal) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !certModal.classList.contains('hidden')) {
      close();
    }
  });
}

function setupNavigation() {
  const { mobileMenuBtn, mobileMenu } = elements;
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Highlight active section in desktop navbar
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window && navLinks.length > 0 && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const active = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', active);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => observer.observe(section));
  }
}

function setupControls() {
  if (elements.langToggle) {
    elements.langToggle.addEventListener('click', () => {
      state.lang = state.lang === 'es' ? 'en' : 'es';
      applyTranslations();
    });
  }

  if (elements.printBtn) {
    elements.printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (elements.repoSearch) {
    elements.repoSearch.addEventListener('input', (event) => {
      state.searchQuery = event.target.value;
      if (state.fetchStatus === 'ready') renderRepos();
    });
  }

  if (elements.repoSort) {
    elements.repoSort.addEventListener('change', (event) => {
      state.sortBy = event.target.value;
      if (state.fetchStatus === 'ready') renderRepos();
    });
  }

  if (elements.toggleForks) {
    elements.toggleForks.addEventListener('change', (event) => {
      state.includeForks = event.target.checked;
      if (state.fetchStatus === 'ready') {
        renderLanguageFilters();
        renderRepos();
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavigation();
  setupModal();
  setupControls();
  applyTranslations();
  loadGitHubRepos();
});
