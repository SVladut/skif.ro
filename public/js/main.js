const header = document.querySelector('.site-header');
const nav = document.querySelector('.primary-nav');
const menu = document.querySelector('.menu-toggle');
const groups = [...nav.querySelectorAll('details')];

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  header.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (!open)
    groups.forEach((group) => {
      group.open = false;
    });
}

menu.addEventListener('click', () =>
  setMenu(menu.getAttribute('aria-expanded') === 'false'),
);
for (const group of groups) {
  group.addEventListener('toggle', () => {
    if (group.open)
      groups
        .filter((other) => other !== group)
        .forEach((other) => {
          other.open = false;
        });
  });
}
document.addEventListener('click', (event) => {
  if (
    !header.contains(event.target) &&
    header.matches(':has([open]), .is-open')
  )
    setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const openGroup = groups.find((group) => group.open);
  if (openGroup) {
    openGroup.open = false;
    openGroup.querySelector('summary').focus();
  } else if (nav.classList.contains('is-open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 870px)').addEventListener('change', () =>
  setMenu(false),
);
const updateHeader = () =>
  header.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

document.querySelector('[data-year]').textContent = new Date().getFullYear();

if (
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  'IntersectionObserver' in window
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        const target = Number(entry.target.dataset.count);
        if (Number.isFinite(target)) {
          const start = performance.now();
          const formatter = new Intl.NumberFormat(
            document.documentElement.lang,
          );
          const frame = (now) => {
            const progress = Math.min(1, (now - start) / 650);
            entry.target.textContent = formatter.format(
              Math.round(target * progress),
            );
            if (progress < 1) requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        }
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll('[data-reveal], [data-count]')
    .forEach((element) => {
      if (element.hasAttribute('data-reveal'))
        element.classList.add('will-reveal');
      observer.observe(element);
    });
}

const lang = document.documentElement.lang;
const widgets = [];
if (document.querySelector('[data-calendar], [data-next-event]'))
  widgets.push(import('./calendar.js'));
if (document.querySelector('[data-clubs], [data-documents], [data-gallery]'))
  widgets.push(import('./resources.js'));
if (widgets.length) {
  const content = fetch('/content/' + lang + '.json').then((response) => {
    if (!response.ok) throw new Error('Content request failed');
    return response.json();
  });
  const [data, ...modules] = await Promise.all([content, ...widgets]);
  for (const module of modules) module.setup(data, lang);
}
