const root = document.documentElement;
const header = document.querySelector('.header');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
if (toggle && nav) {
  const setOpen = open => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
}

// Scroll reveal (elements are tagged here so the page still works without JS)
const revealSelectors = [
  '.about-copy > *', '.section-head > *', '.service', '.banner-text .wrap > *', '.pillar',
  '.product-card', '.product-cta', '.partner-group', '.contact-grid > div', '.contact-card',
  '.article-card', '.prose > *', '.article-aside',
];
const revealEls = document.querySelectorAll(revealSelectors.join(','));
revealEls.forEach(el => el.classList.add('reveal'));

// Stagger siblings that enter together (rows, pillars, columns)
document.querySelectorAll('.about-copy, .section-head, .service-grid, .banner-text .wrap, .pillars, .product-cols, .contact-grid, .contact-page, .article-grid').forEach(group => {
  [...group.children].forEach((child, i) => child.style.setProperty('--d', `${i * 0.09}s`));
});

if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
    }
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
}

// Scroll progress, header hide/show, gentle parallax
const progress = document.createElement('div');
progress.className = 'progress';
document.body.prepend(progress);
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
let lastY = window.scrollY;
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const max = root.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  const menuOpen = header.classList.contains('menu-open');
  header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 200);
  lastY = y;

  if (!reduceMotion) {
    for (const el of parallaxEls) {
      const rect = el.parentElement.getBoundingClientRect();
      const t = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight; // -1..1 around centre
      el.style.transform = `scale(1.12) translateY(${(t * -6).toFixed(2)}%)`;
    }
  }
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

// Footer year
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

// Article table of contents: highlight the section being read
const tocLinks = [...document.querySelectorAll('.toc a')];
if (tocLinks.length && 'IntersectionObserver' in window) {
  const byId = new Map(tocLinks.map(a => [a.getAttribute('href').slice(1), a]));
  const tocIo = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      tocLinks.forEach(a => a.classList.remove('is-active'));
      byId.get(entry.target.id)?.classList.add('is-active');
    }
  }, { rootMargin: '-20% 0px -70% 0px' });
  byId.forEach((_, id) => { const h = document.getElementById(id); if (h) tocIo.observe(h); });
}
