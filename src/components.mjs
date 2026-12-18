import {
  escape as e,
  icon,
  formatDay,
  localize,
  dateRange,
  eventIsPast,
  sortEvents,
} from '../public/js/shared.js';
import {
  eventRow,
  locationLink,
  matchingEvents,
} from '../public/js/event-markup.js';
import { button, textLink } from './layout.mjs';

export const eventTypes = ['competition', 'training', 'seminar', 'exam'];
export const categoryName = (t, key) =>
  t[key === 'international' ? 'internationalScope' : key] ?? key;

export function photo(ctx, id, options = {}) {
  const item = ctx.content.gallery.find((image) => image.id === id);
  const decorative = options.decorative ?? false;
  const alt = decorative ? '' : localize(item?.alt, ctx.lang);
  const dimensions = item?.width
    ? ' width="' + item.width + '" height="' + item.height + '"'
    : '';
  return (
    '<img src="/assets/images/' +
    id +
    '.webp"' +
    (id === 'hero'
      ? ' srcset="/assets/images/hero-small.webp 720w, /assets/images/hero.webp 1440w" sizes="(max-width: 620px) 100vw, 77vw"'
      : '') +
    ' alt="' +
    e(alt) +
    '"' +
    dimensions +
    (options.priority
      ? ' fetchpriority="high"'
      : ' loading="lazy" decoding="async"') +
    '>'
  );
}

export function nextEvent(ctx) {
  const { t, lang, content, url } = ctx;
  const event = content.events
    .filter((item) => !item.demo && !eventIsPast(item))
    .sort(sortEvents)[0];
  const info = event
    ? '<div class="next-date"><strong>' +
      event.start.slice(-2) +
      '</strong><span>' +
      e(formatDay(event.start, lang, { month: 'short' })) +
      '</span></div><div class="next-copy"><p class="eyebrow">' +
      e(t.nextEvent) +
      ' · ' +
      e(t.eventType[event.type]) +
      '</p><h2>' +
      e(localize(event.title, lang)) +
      '</h2><p>' +
      locationLink(event, lang, t) +
      '<span>·</span>' +
      e(dateRange(event, lang)) +
      '</p></div><div class="next-count" data-countdown></div><div class="next-actions">' +
      button(
        t.viewEvent,
        url('evenimente/' + event.id),
        'outline-light',
        'diagonal',
      ) +
      textLink(t.viewCalendar, url('evenimente')) +
      '</div>'
    : '<div class="next-copy"><h2>' +
      e(t.nextEvent) +
      '</h2><p>' +
      e(t.noUpcoming) +
      '</p></div><div class="next-actions">' +
      button(t.viewCalendar, url('evenimente'), 'outline-light') +
      '</div>';
  return (
    '<section class="next-event" id="next-event" data-next-event><div class="wrap next-inner" data-next-content>' +
    info +
    '</div></section>'
  );
}

function dateFilters(ctx, period) {
  const { t, lang, content } = ctx;
  const years = new Set([ctx.date.slice(0, 4)]);
  for (const event of content.events) {
    const endYear = Number((event.end ?? event.start).slice(0, 4));
    for (let year = Number(event.start.slice(0, 4)); year <= endYear; year++) {
      years.add(String(year));
    }
  }
  const months = Array.from({ length: 12 }, (_, index) => {
    const number = String(index + 1).padStart(2, '0');
    const name = formatDay('2026-' + number + '-01', lang, { month: 'long' });
    return [number, name[0].toUpperCase() + name.slice(1)];
  });
  const select = (name, symbol, choices) => `<label class="date-filter">
    ${icon(symbol, 18)}
    <select name="${name}" aria-label="${e(t[name])}">
      ${choices.map(([value, text]) => `<option value="${value}"${value === period ? ' selected' : ''}>${e(text)}</option>`).join('')}
    </select>
    ${icon('chevron', 15)}
  </label>`;
  return `<div class="date-filters">
    ${select('period', 'clock', [
      ['future', t.future],
      ['archive', t.archive],
      ['all', t.allPeriods],
    ])}
    ${select('year', 'calendar', [['', t.allYears], ...[...years].sort().map((year) => [year, year])])}
    ${select('month', 'calendar', [['', t.allMonths], ...months])}
    <button class="filter-reset" type="button" data-reset hidden>${icon('reset', 16)}${e(t.resetFilters)}</button>
  </div>
  <div class="calendar-mode" role="group" aria-label="${e(t.viewMode)}">
    <button type="button" data-view="list" aria-pressed="true">${icon('list', 18)}${e(t.list)}</button>
    <button type="button" data-view="month" aria-pressed="false">${icon('calendar', 18)}${e(t.monthly)}</button>
  </div>`;
}

export function calendar(
  ctx,
  { compact = false, period = 'future', type = '' } = {},
) {
  const { content, t, lang, url } = ctx;
  const rows = matchingEvents(content.events, type, period, ctx.date);
  const records = compact ? rows.slice(0, 4) : rows;
  const categories = ['', ...eventTypes]
    .map(
      (key) => `<button type="button" class="filter-tab"
    data-type="${key}" aria-pressed="${key === type}">${e(t[key || 'all'])}</button>`,
    )
    .join('');
  return `<div class="calendar-widget" data-calendar data-compact="${compact}" data-period="${period}" data-category="${type}">
    <form class="calendar-controls">
      ${compact ? `<div class="filter-tabs" role="group" aria-label="${e(t.category)}">${categories}</div>` : dateFilters(ctx, period)}
    </form>
    <div class="event-results" data-event-results aria-live="polite">
      ${records.length ? records.map((event) => eventRow(event, lang, t)).join('') : `<p class="empty">${e(t.noEvents)}</p>`}
    </div>
    ${compact ? `<div class="calendar-more">${textLink(t.viewCalendar, url('evenimente'))}${textLink(t.exploreArchive, url('evenimente/arhiva'))}</div>` : ''}
  </div>`;
}

export function clubDirectory(ctx) {
  const { t, content, url, lang } = ctx;
  const regions = content.counties.regions;
  const mapLabel = lang === 'ro' ? 'Județele României' : 'Counties of Romania';
  const map =
    '<div class="map-panel"><svg viewBox="0 0 640 450" role="group" aria-label="' +
    mapLabel +
    '">' +
    regions
      .map(
        (region) =>
          '<path tabindex="-1" role="button" aria-pressed="false" aria-label="' +
          e(region.name) +
          '" data-county="' +
          region.id +
          '" d="' +
          region.path +
          '"><title>' +
          e(region.name) +
          '</title></path>',
      )
      .join('') +
    '</svg><p class="map-credit"><a href="https://www.geoboundaries.org/api/current/gbOpen/ROU/ADM1/">geoBoundaries / World Bank · CC BY 4.0</a></p></div>';
  return (
    '<div class="club-finder" data-clubs><div class="club-controls"><form>' +
    '<label><span>' +
    e(t.county) +
    '</span><select name="county"><option value="">' +
    e(t.allCounties) +
    '</option>' +
    [...regions]
      .sort((a, b) => a.name.localeCompare(b.name, 'ro'))
      .map(
        (region) =>
          '<option value="' + region.id + '">' + e(region.name) + '</option>',
      )
      .join('') +
    '</select></label><label><span>' +
    e(t.searchClub) +
    '</span><span class="search-wrap">' +
    icon('search', 17) +
    '<input type="search" name="query" placeholder="' +
    e(t.searchClubPlaceholder) +
    '"></span></label></form>' +
    '<div class="club-output" data-club-results aria-live="polite">' +
    (content.clubs.length
      ? content.clubs
          .map(
            (club) =>
              '<p><a href="' +
              url('cluburi/' + club.id) +
              '">' +
              e(localize(club.name, lang)) +
              '</a></p>',
          )
          .join('')
      : '<p class="empty">' + e(t.noClubs) + '</p>') +
    '</div></div>' +
    map +
    '</div>'
  );
}

export function newsGrid(ctx, all = false) {
  const { t, lang, content, url } = ctx;
  const items = [...content.news]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, all ? undefined : 3);
  const cards = items.map(
    (item, index) =>
      '<article class="news-card' +
      (index === 0 ? ' principal' : '') +
      '">' +
      (item.image
        ? '<a class="news-photo media-image" href="' +
          url('media/stiri/' + item.id) +
          '" aria-label="' +
          e(localize(item.title, lang)) +
          '">' +
          photo(ctx, item.image, { decorative: true }) +
          '</a><p class="image-note">' +
          e(t.photoCredit) +
          '</p>'
        : '') +
      '<div class="news-copy"><p class="meta">' +
      e(categoryName(t, item.category)) +
      ' <span>·</span> <time datetime="' +
      item.date +
      '">' +
      e(formatDay(item.date, lang)) +
      '</time></p><h3><a href="' +
      url('media/stiri/' + item.id) +
      '">' +
      e(localize(item.title, lang)) +
      '</a></h3><p>' +
      e(localize(item.summary, lang)) +
      '</p>' +
      textLink(t.read, url('media/stiri/' + item.id), 'diagonal') +
      '</div></article>',
  );
  return (
    '<div class="news-grid">' +
    (cards.length
      ? cards[0] +
        '<div class="news-secondary">' +
        cards.slice(1).join('') +
        '</div>'
      : '<p class="empty">' + e(t.noContent) + '</p>') +
    '</div>'
  );
}

export function gallery(ctx, ids) {
  const { t, lang, content } = ctx;
  const photos = ids
    ? ids
        .map((id) => content.gallery.find((item) => item.id === id))
        .filter(Boolean)
    : content.gallery.filter((item) => item.inGallery !== false);
  return (
    '<div class="gallery-grid" data-gallery>' +
    photos
      .map(
        (item) =>
          '<a class="gallery-image media-image" href="/assets/images/' +
          item.id +
          '.webp" data-image data-caption="' +
          e(
            localize(item.alt, lang) +
              ' · ' +
              item.author +
              ' · ' +
              item.license,
          ) +
          '">' +
          photo(ctx, item.id) +
          '<span class="circle-link" aria-hidden="true">' +
          icon('diagonal', 17) +
          '</span></a>',
      )
      .join('') +
    '<dialog class="lightbox" aria-label="' +
    e(t.photo) +
    '"><div class="lightbox-top"><span data-gallery-position></span><button type="button" data-lightbox-close aria-label="' +
    e(t.close) +
    '">' +
    icon('close', 24) +
    '</button></div><figure><img alt=""><figcaption></figcaption></figure><div class="lightbox-nav"><button type="button" data-gallery-shift="-1" aria-label="' +
    e(t.previous) +
    '">' +
    icon('left', 24) +
    '</button><button type="button" data-gallery-shift="1" aria-label="' +
    e(t.next) +
    '">' +
    icon('right', 24) +
    '</button></div></dialog></div>'
  );
}
