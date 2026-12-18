export const localize = (value, lang) =>
  typeof value === 'string' ? value : (value?.[lang] ?? '');
export const escape = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );

export const normalize = (value) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
export const localeName = (lang) => (lang === 'ro' ? 'ro-RO' : 'en-GB');
export const day = (value) => new Date(value + 'T12:00:00Z');
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest' }).format(
    new Date(),
  );
export const formatDay = (value, lang, options = { dateStyle: 'long' }) =>
  new Intl.DateTimeFormat(localeName(lang), {
    ...options,
    timeZone: 'UTC',
  }).format(day(value));
export const dateRange = (event, lang) =>
  new Intl.DateTimeFormat(localeName(lang), {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).formatRange(day(event.start), day(event.end ?? event.start));
export const eventIsPast = (event, date = today()) =>
  (event.end ?? event.start) < date;
export const sortEvents = (a, b) =>
  a.start.localeCompare(b.start) || a.id.localeCompare(b.id);

export function pathFor(lang, path = '') {
  return (lang === 'en' ? '/en/' : '/') + (path ? path + '/' : '');
}

export function icon(name, size = 20) {
  const shapes = {
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
    down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    left: '<path d="m14 6-6 6 6 6"/>',
    right: '<path d="m10 6 6 6-6 6"/>',
    up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    tag: '<path d="M3 4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.3"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.6M3 12h.6M3 18h.6"/>',
    reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    calendar:
      '<rect x="4" y="6" width="16" height="14" rx="1"/><path d="M8 4v4m8-4v4M4 10h16"/>',
  };
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    shapes[name] +
    '</svg>'
  );
}

export function scopeLabel(scope, t) {
  return scope === 'national' ? t.national : t.internationalScope;
}
