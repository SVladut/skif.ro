import {
  escape as e,
  icon,
  localize,
  dateRange,
  formatDay,
  pathFor,
  scopeLabel,
  eventIsPast,
  sortEvents,
} from './shared.js';

export function eventLink(event, lang) {
  return pathFor(lang, 'evenimente/' + event.id);
}

export function mapUrl(event, lang) {
  const query =
    event.coordinates?.join(',') ||
    [event.venue, localize(event.address, lang), localize(event.city, lang)]
      .filter(Boolean)
      .join(', ');
  return (
    event.mapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(query)
  );
}

export function locationLink(event, lang, t) {
  const city = localize(event.city, lang);
  return `<a class="event-location" href="${e(mapUrl(event, lang))}" target="_blank" rel="noopener"
    aria-label="${e(city + ' · ' + t.maps)}">${icon('pin', 16)}${e(city)}${icon('diagonal', 14)}</a>`;
}

export function eventRow(event, lang, t) {
  const title = localize(event.title, lang);
  const href = eventLink(event, lang);
  const month = formatDay(event.start, lang, { month: 'short' });
  return `<article class="event-row">
    <time class="event-date" datetime="${event.start}">
      <strong>${event.start.slice(-2)}</strong><span>${e(month)}</span>
    </time>
    <div class="event-info">
      <p class="meta">${e(t.eventType[event.type])} · ${e(scopeLabel(event.scope, t))}${event.demo ? ' · ' + e(t.demo) : ''}</p>
      <h3><a href="${href}">${e(title)}</a></h3>
      <p class="event-meta"><span>${icon('calendar', 16)}${e(dateRange(event, lang))}</span>${locationLink(event, lang, t)}</p>
    </div>
    <a class="circle-link" href="${href}" aria-label="${e(t.viewEvent + ' · ' + title)}">${icon('arrow')}</a>
  </article>`;
}

export function matchingEvents(events, type, period, date) {
  return events
    .filter((event) => {
      if (type && event.type !== type) return false;
      return (
        period === 'all' || eventIsPast(event, date) === (period === 'archive')
      );
    })
    .sort(period === 'archive' ? (a, b) => sortEvents(b, a) : sortEvents);
}
