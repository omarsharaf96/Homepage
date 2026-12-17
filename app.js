// Mobile navigation drawer
const navToggle = document.getElementById('nav-toggle');
const navDrawer = document.getElementById('nav-drawer');
const navBackdrop = document.getElementById('nav-backdrop');
const siteNav = document.getElementById('site-nav');

const mobileNav = window.matchMedia('(max-width: 900px)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsObserver = typeof IntersectionObserver === 'function';

function setNavOpen(open, restoreFocus = false) {
  if (restoreFocus) navToggle.focus({ preventScroll: true });
  navDrawer.classList.toggle('open', open);
  navDrawer.inert = mobileNav.matches && !open;
  navToggle.setAttribute('aria-expanded', open);
  navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navBackdrop?.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
  if (open) navDrawer.querySelector('a')?.focus({ preventScroll: true });
}

if (siteNav && navToggle && navDrawer) {
  const isOpen = () => navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.addEventListener('click', () => setNavOpen(!isOpen()));
  navBackdrop?.addEventListener('click', () => setNavOpen(false, true));
  navDrawer.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || !isOpen() || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const target = document.getElementById(link.hash.slice(1));
    target?.focus({ preventScroll: true });
    setNavOpen(false, !target);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) setNavOpen(false, true);
  });
  document.addEventListener('focusin', e => {
    if (isOpen() && e.target !== navToggle && !navDrawer.contains(e.target)) {
      setNavOpen(false);
    }
  });
  mobileNav.addEventListener('change', () => {
    setNavOpen(false, mobileNav.matches && navDrawer.contains(document.activeElement));
  });
  setNavOpen(false);
  siteNav.classList.add('has-mobile-menu');
}

// Nav shadow on scroll
if (siteNav) {
  const onScroll = () => siteNav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

// Content starts visible. Enable the effect only after observation is ready.
if (supportsObserver && !reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, index) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      setTimeout(() => entry.target.classList.add('visible'), index * 60);
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  document.documentElement.classList.add('has-reveals');
}

// Active nav tab follows the section in view. Sections without a tab (logo strip,
// tech stack) keep the previous tab lit; the last tab wins at the bottom of the page.
const tabLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const tabSections = tabLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

function setActiveTab(id) {
  tabLinks.forEach(a => {
    const on = a.getAttribute('href') === '#' + id;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}

if (tabSections.length) {
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
  const spy = () => {
    const line = navH + window.innerHeight * 0.3;
    let current = tabSections[0].id;
    tabSections.forEach(s => { if (s.getBoundingClientRect().top <= line) current = s.id; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = tabSections[tabSections.length - 1].id;
    }
    setActiveTab(current);
  };

  // After a tab click, keep that tab lit until the smooth scroll settles,
  // instead of flickering through every section on the way.
  let clickLock = false;
  let lockTimer;
  const releaseLockSoon = () => {
    clearTimeout(lockTimer);
    lockTimer = setTimeout(() => { clickLock = false; }, 150);
  };
  tabLinks.forEach(a => a.addEventListener('click', () => {
    setActiveTab(a.getAttribute('href').slice(1));
    clickLock = true;
    releaseLockSoon();
  }));

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (clickLock) { releaseLockSoon(); return; }
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; spy(); });
  }, { passive: true });
  window.addEventListener('load', spy);
  spy();
}

const finePointer = window.matchMedia('(pointer: fine)').matches;

function countUp(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const valueNode = el.firstChild;
  if (valueNode?.nodeType !== Node.TEXT_NODE) return;
  const duration = 1100;
  const start = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const value = Math.round(target * eased);
    valueNode.textContent = value;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const statEls = document.querySelectorAll('.stat-num[data-count]');
if (supportsObserver && !reduceMotion && statEls.length) {
  const statObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      statObs.unobserve(entry.target);
    });
  }, { threshold: 0.4 });
  statEls.forEach(el => statObs.observe(el));
}

// Photo frame pointer highlight
const photoFrame = document.getElementById('hero-photo-frame');
if (photoFrame && finePointer && !reduceMotion) {
  photoFrame.addEventListener('mousemove', e => {
    const r = photoFrame.getBoundingClientRect();
    photoFrame.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    photoFrame.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
  });
}

// Contact form -> mailto fallback
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('fname').value.trim();
    const email = document.getElementById('femail').value.trim();
    const subject = document.getElementById('fsubject').value.trim();
    const message = document.getElementById('fmessage').value.trim();
    const body = `${message}\n\n— ${name}${email ? ' · ' + email : ''}`;
    const mailto = `mailto:omarsharaf96@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
  });
  contactForm.hidden = false;
}

// Keep "N+ years" copy current: whole years elapsed since the YYYY-MM in data-years-since.
document.querySelectorAll('[data-years-since]').forEach(el => {
  const [y, m] = el.dataset.yearsSince.split('-').map(Number);
  const now = new Date();
  const years = now.getFullYear() - y - (now.getMonth() + 1 < m ? 1 : 0);
  if (el.dataset.count !== undefined) {
    el.dataset.count = years; // count-up stat: animation reads this when it runs
    el.firstChild.textContent = years;
  } else {
    el.textContent = years;
  }
});
