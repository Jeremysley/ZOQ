/* Zoq UI polish — active landing navigation only. */

(function initUiPolish() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUiPolish, { once: true });
    return;
  }

  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!sections.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = '#' + entry.target.id;
      navLinks.forEach(link => {
        link.classList.toggle('current', link.getAttribute('href') === id);
      });
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(section => observer.observe(section));
})();
