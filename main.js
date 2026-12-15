// Tradução de textos dinâmicos (i18n.js)
const tr = (s) => (window.i18n ? window.i18n.t(s) : s);

// Menu mobile
const btn = document.querySelector('.menubtn');
const menu = document.getElementById('mobileMenu');
if (btn && menu) {
  const setOpen = (open) => {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = tr(open ? 'Fechar' : 'Menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setOpen(menu.hidden));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// Revelar ao rolar
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv, .rvi').forEach((el) => io.observe(el));
