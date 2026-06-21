/* ============================================================
   STACKLY OTT — App Logic v3
   All bugs fixed:
   1. Forgot password goes to 404
   2. Sidebar links stay in dashboard (toast, no 404 nav)
   3. Nav uniform spacing
   4. Live TV nav highlights red
   5. Home nav highlights red on load and click
   ============================================================ */

let loginRole    = 'user';
let signupRole   = 'user';
let selectedPlan = 'basic';
let currentPage  = 'home';
let currentSection = 'home';       /* tracks the last visible section */
let prev404State  = null;          /* { page, section } saved before 404 */

/* SPLASH */
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('splash').classList.add('hidden'), 2700);
});

/* LOGO RELOAD */
function reloadSite(e) {
  if (e) e.preventDefault();
  closeMenu();
  const splash = document.getElementById('splash');
  splash.classList.remove('hidden');
  const bar = splash.querySelector('.splash-progress');
  if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
  setTimeout(() => splash.classList.add('hidden'), 2700);
  navigateTo('home', false);
  setActiveNav('home');
  pushState('home');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* PAGE ROUTING */
function showPage(name, e) {
  if (e) e.preventDefault();
  closeMenu();
  navigateTo(name, true);
}

function show404() {
  prev404State = { page: currentPage, section: currentSection };
  closeMenu();
  navigateTo('404', true);
}

function goHome() {
  navigateTo('home', true);
  setActiveNav('home');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* GO BACK — returns to the exact page + section viewed before 404 */
function goBack() {
  if (prev404State) {
    const { page, section } = prev404State;
    prev404State = null;
    navigateTo(page, true);
    if (page === 'home' && section) {
      setActiveNav(section);
      setTimeout(() => scrollToSection(section), 200);
    } else if (page === 'home') {
      setActiveNav('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    goHome();
  }
}

function navigateTo(name, push) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  const map = {
    'home':             'page-home',
    '404':              'page-404',
    'login':            'page-login',
    'signup':           'page-signup',
    'user-dashboard':   'page-user-dashboard',
    'admin-dashboard':  'page-admin-dashboard',
  };

  const target = document.getElementById(map[name] || 'page-404');
  if (target) target.classList.add('active');

  currentPage = name;

  const isAuth = name === 'login' || name === 'signup';
  const isDash = name === 'user-dashboard' || name === 'admin-dashboard';
  const is404  = name === '404';

  document.getElementById('header').style.display = isDash ? 'none' : '';
  document.getElementById('footer').style.display = (isAuth || isDash || is404) ? 'none' : '';

  if (push) pushState(name);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (name === 'admin-dashboard') setTimeout(animateCounters, 350);
}

/* SECTION SCROLL */
function showSection(section, el) {
  if (window.event) window.event.preventDefault();
  closeMenu();
  currentSection = section;   /* track which section user navigated to */

  if (currentPage !== 'home') {
    navigateTo('home', false);
    setTimeout(() => scrollToSection(section), 200);
  } else {
    scrollToSection(section);
  }

  setActiveNav(section);
  pushState('home', section);
}

function scrollToSection(section) {
  const sectionMap = {
    home:    'section-home',
    movies:  'section-movies',
    series:  'section-series',
    live:    'section-live',
    pricing: 'section-pricing',
  };
  const target = document.getElementById(sectionMap[section]);
  if (target) {
    const top = target.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

/* ACTIVE NAV — matches by data-section attribute only */
function setActiveNav(section) {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-section') === section);
  });
}

/* BROWSER HISTORY */
function pushState(page, section) {
  const state = { page, section: section || null };
  const url   = page === 'home' ? (section ? '#' + section : '#home') : '#' + page;
  history.pushState(state, '', url);
}

window.addEventListener('popstate', (e) => {
  if (e.state) {
    navigateTo(e.state.page, false);
    if (e.state.section && e.state.page === 'home') {
      setTimeout(() => scrollToSection(e.state.section), 150);
    }
    if (e.state.page === 'home') setActiveNav(e.state.section || 'home');
  } else {
    navigateTo('home', false);
    setActiveNav('home');
  }
});

/* INIT */
window.addEventListener('DOMContentLoaded', () => {
  const hash  = window.location.hash.replace('#', '');
  const pages = ['404', 'login', 'signup', 'user-dashboard', 'admin-dashboard'];
  if (pages.includes(hash)) {
    navigateTo(hash, false);
  } else {
    navigateTo('home', false);
    setActiveNav('home');
    pushState('home');
  }
  initScrollReveal();
  initFooterLinks();
  initScrollSpy();
  initRipple();
});

/* MOBILE MENU */
function toggleMenu() {
  document.getElementById('nav').classList.toggle('open');
  document.getElementById('hamburger').classList.toggle('open');
}

function closeMenu() {
  document.getElementById('nav').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
}

document.addEventListener('click', (e) => {
  const nav = document.getElementById('nav');
  const ham = document.getElementById('hamburger');
  if (!nav.contains(e.target) && !ham.contains(e.target)) closeMenu();
});

/* HEADER SCROLL EFFECT */
window.addEventListener('scroll', () => {
  document.getElementById('header').classList.toggle('scrolled', window.scrollY > 60);
});

/* LOGIN */
function setLoginRole(role) {
  loginRole = role;
  document.getElementById('login-user-tab').classList.toggle('active',  role === 'user');
  document.getElementById('login-admin-tab').classList.toggle('active', role === 'admin');
}

function doLogin() {
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-pass').value.trim();
  if (!email)               { showToast('Please enter your email address.', 'error'); return; }
  if (!isValidEmail(email)) { showToast('Please enter a valid email address.', 'error'); return; }
  if (!pass)                { showToast('Please enter your password.', 'error'); return; }

  if (loginRole === 'admin') {
    navigateTo('admin-dashboard', true);
  } else {
    const name = capitalize(email.split('@')[0].replace(/[._-]/g, ' '));
    document.getElementById('dash-username').textContent = name;
    document.getElementById('dash-name').textContent     = name;
    navigateTo('user-dashboard', true);
  }
}

/* SIGNUP */
function setSignupRole(role) {
  signupRole = role;
  document.getElementById('signup-user-tab').classList.toggle('active',  role === 'user');
  document.getElementById('signup-admin-tab').classList.toggle('active', role === 'admin');
}

function selectPlan(plan) {
  selectedPlan = plan;
  ['basic', 'standard', 'premium'].forEach(p => {
    document.getElementById('pick-' + p).classList.toggle('active', p === plan);
  });
}

function doSignup() {
  const name  = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const pass  = document.getElementById('signup-pass').value.trim();
  if (!name)                { showToast('Please enter your full name.', 'error'); return; }
  if (!email)               { showToast('Please enter your email address.', 'error'); return; }
  if (!isValidEmail(email)) { showToast('Please enter a valid email address.', 'error'); return; }
  if (!pass)                { showToast('Please create a password.', 'error'); return; }
  if (pass.length < 6)      { showToast('Password must be at least 6 characters.', 'error'); return; }

  if (signupRole === 'admin') {
    navigateTo('admin-dashboard', true);
  } else {
    document.getElementById('dash-username').textContent = name.split(' ')[0];
    document.getElementById('dash-name').textContent     = name.split(' ')[0];
    navigateTo('user-dashboard', true);
  }
}

/* LOGOUT */
function doLogout() {
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value  = '';
  navigateTo('home', true);
  setActiveNav('home');
}

/* SIDEBAR CLICK — stays inside dashboard, shows toast */
function sidebarClick(el, label) {
  const sidebar = el.closest('.sidebar-nav');
  if (sidebar) {
    sidebar.querySelectorAll('.sidebar-link').forEach(a => a.classList.remove('active'));
    el.classList.add('active');
  }
  if (label !== 'Home' && label !== 'Dashboard') {
    showToast(label + ' — Coming Soon!', 'info');
  }
}

/* TOAST */
function showToast(msg, type) {
  const old = document.getElementById('stackly-toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'stackly-toast';
  toast.className = 'toast toast-' + (type || 'info');
  toast.textContent = msg;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('toast-show'));
  });

  setTimeout(() => {
    toast.classList.remove('toast-show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* HELPERS */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function capitalize(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

/* COUNTER ANIMATION (admin stats) */
function animateCounters() {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const step   = target / (1200 / 16);
    let current  = 0;
    const timer  = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = Math.floor(current).toLocaleString('en-IN');
      if (current >= target) clearInterval(timer);
    }, 16);
  });
}

/* SCROLL SPY — highlights nav link matching the visible section (BUG-001) */
function initScrollSpy() {
  const sections = [
    { id: 'section-home',    key: 'home' },
    { id: 'section-movies',  key: 'movies' },
    { id: 'section-series',  key: 'series' },
    { id: 'section-live',    key: 'live' },
    { id: 'section-pricing', key: 'pricing' },
  ];

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const match = sections.find(s => s.id === entry.target.id);
        if (match && currentPage === 'home') {
          currentSection = match.key;   /* keep currentSection in sync while scrolling */
          setActiveNav(match.key);
        }
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

  sections.forEach(s => {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  });
}

/* RIPPLE FEEDBACK on buttons (BUG-004 + BUG-008) */
function addRipple(e) {
  const btn = e.currentTarget;
  const existing = btn.querySelector('.btn-ripple');
  if (existing) existing.remove();
  const circle = document.createElement('span');
  circle.className = 'btn-ripple';
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  circle.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size/2}px;top:${e.clientY - rect.top - size/2}px`;
  btn.appendChild(circle);
  circle.addEventListener('animationend', () => circle.remove());
}

function initRipple() {
  document.querySelectorAll('.btn-primary, .btn-outline, .btn-plan, .btn-auth, .btn-sm-play, .genre-pill').forEach(btn => {
    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.addEventListener('click', addRipple);
  });
}

/* SCROLL REVEAL */
function initScrollReveal() {
  const els = document.querySelectorAll(
    '.card, .live-card, .pricing-card, .why-card, .testi-card, .originals-banner, .faq-item, .user-stat-card, .admin-stat-card'
  );
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = (i % 6) * 0.06 + 's';
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => { el.classList.add('scroll-hidden'); observer.observe(el); });
}

/* FOOTER LINKS — Quick Links scroll to section; others go to 404 */
function initFooterLinks() {
  const sectionMap = {
    'home':    'home',
    'movies':  'movies',
    'series':  'series',
    'live tv': 'live',
    'pricing': 'pricing',
  };

  document.querySelectorAll('#footer a:not(.logo):not(.footer-logo)').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const label = a.textContent.trim().toLowerCase();
      const section = sectionMap[label];
      if (section) {
        showSection(section, null);
      } else {
        show404();
      }
    });
  });
}

/* GENRE PILLS */
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('genre-pill')) {
    document.querySelectorAll('.genre-pill').forEach(p => p.classList.remove('active'));
    e.target.classList.add('active');
    if (!e.target.textContent.trim().startsWith('All')) show404();
  }
});