import {
  escape as e,
  icon,
  localize,
  normalize,
  pathFor,
  formatDay,
} from './shared.js';

function setupClubs(root, clubs, lang, t) {
  const form = root.querySelector('form');
  const { county, query } = form.elements;
  const results = root.querySelector('[data-club-results]');
  const paths = [...root.querySelectorAll('[data-county]')];

  function render() {
    const term = normalize(query.value);
    const matching = clubs.filter(
      (item) =>
        (!county.value || item.county === county.value) &&
        normalize(localize(item.name, lang) + ' ' + item.city).includes(term),
    );
    paths.forEach((path) =>
      path.setAttribute(
        'aria-pressed',
        String(path.dataset.county === county.value),
      ),
    );
    results.innerHTML = matching.length
      ? matching
          .map(
            (item) =>
              '<article class="club-entry"><a href="' +
              pathFor(lang, 'cluburi/' + item.id) +
              '">' +
              e(localize(item.name, lang)) +
              '</a><p>' +
              e(item.city) +
              (item.demo ? ' · ' + e(t.demo) : '') +
              '</p></article>',
          )
          .join('')
      : '<p class="empty">' +
        e(clubs.length ? t.noClubMatches : t.noClubs) +
        '</p>';
  }

  function select(path) {
    county.value =
      county.value === path.dataset.county ? '' : path.dataset.county;
    render();
  }

  form.addEventListener('input', render);
  form.addEventListener('submit', (event) => event.preventDefault());
  paths.forEach((path, index) => {
    path.setAttribute('tabindex', index === 0 ? '0' : '-1');
    path.addEventListener('click', () => select(path));
    path.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        select(path);
      }
      const offset = {
        ArrowRight: 1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowUp: -1,
      }[event.key];
      if (!offset) return;
      event.preventDefault();
      const neighbor = paths[(index + offset + paths.length) % paths.length];
      path.setAttribute('tabindex', '-1');
      neighbor.setAttribute('tabindex', '0');
      neighbor.focus();
    });
  });
  render();
}

function setupGallery(root) {
  const gallery = [...root.querySelectorAll('[data-image]')];
  const box = root.querySelector('dialog');
  const image = box.querySelector('img');
  const caption = box.querySelector('figcaption');
  const position = box.querySelector('[data-gallery-position]');
  let index = 0;
  let touchStart;

  function show(number) {
    index = (number + gallery.length) % gallery.length;
    const current = gallery[index];
    image.src = current.href;
    image.alt = current.querySelector('img').alt;
    caption.textContent = current.dataset.caption;
    position.textContent = index + 1 + ' / ' + gallery.length;
  }

  gallery.forEach((button, number) =>
    button.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      show(number);
      box.showModal();
    }),
  );
  box
    .querySelector('[data-lightbox-close]')
    .addEventListener('click', () => box.close());
  box
    .querySelectorAll('[data-gallery-shift]')
    .forEach((button) =>
      button.addEventListener('click', () =>
        show(index + Number(button.dataset.galleryShift)),
      ),
    );
  box.addEventListener('click', (event) => {
    if (event.target === box) box.close();
  });
  box.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  image.addEventListener(
    'touchstart',
    (event) => {
      touchStart = event.changedTouches[0].clientX;
    },
    { passive: true },
  );
  image.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(delta) > 40) show(index + (delta < 0 ? 1 : -1));
    touchStart = undefined;
  });
}

function documentItem(item, lang, t) {
  const title = localize(item.title, lang);
  const info = [
    t[item.category],
    item.updated && formatDay(item.updated, lang),
    item.size &&
      new Intl.NumberFormat(lang, {
        style: 'unit',
        unit: 'kilobyte',
        maximumFractionDigits: 0,
      }).format(item.size / 1000),
    item.language?.toUpperCase(),
  ]
    .filter(Boolean)
    .join(' · ');
  const action = item.file
    ? '<button class="button button-outline" type="button" data-preview="' +
      e(item.file) +
      '" data-title="' +
      e(title) +
      '">' +
      e(t.preview) +
      '</button><a class="button button-primary" download href="' +
      e(item.file) +
      '">' +
      e(t.download) +
      icon('down', 17) +
      '</a>'
    : '<a class="button button-outline" href="' +
      e(item.url) +
      '">' +
      e(t.outside) +
      icon('diagonal', 17) +
      '</a>';
  return (
    '<li class="resource-item"><p class="meta">' +
    e(info) +
    '</p><h2>' +
    e(title) +
    '</h2><div class="resource-actions">' +
    action +
    '<a class="text-link" href="' +
    e(item.source) +
    '">' +
    e(t.source) +
    icon('diagonal', 16) +
    '</a></div></li>'
  );
}

function setupDocuments(root, documents, lang, t) {
  const form = root.querySelector('form');
  const results = root.querySelector('[data-document-results]');
  const dialog = root.querySelector('dialog');
  const view = dialog.querySelector('iframe');
  function render() {
    const { query, category } = form.elements;
    const term = normalize(query.value);
    const matching = documents.filter(
      (item) =>
        (!category.value || item.category === category.value) &&
        normalize(localize(item.title, lang)).includes(term),
    );
    results.innerHTML = matching.length
      ? matching.map((item) => documentItem(item, lang, t)).join('')
      : '<li class="empty">' + e(t.noDocs) + '</li>';
  }
  form.addEventListener('input', render);
  form.addEventListener('submit', (event) => event.preventDefault());
  results.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-preview]');
    if (!trigger) return;
    dialog.querySelector('strong').textContent = trigger.dataset.title;
    view.title = trigger.dataset.title;
    view.src = trigger.dataset.preview;
    dialog.showModal();
  });
  dialog.addEventListener('close', () => view.removeAttribute('src'));
  dialog
    .querySelector('button')
    .addEventListener('click', () => dialog.close());
  render();
}

export function setup({ clubs, documents, t }, lang) {
  document
    .querySelectorAll('[data-clubs]')
    .forEach((root) => setupClubs(root, clubs, lang, t));
  document.querySelectorAll('[data-gallery]').forEach(setupGallery);
  document
    .querySelectorAll('[data-documents]')
    .forEach((root) => setupDocuments(root, documents, lang, t));
}
