import {
  escape as e,
  icon,
  localize,
  dateRange,
  formatDay,
  day,
  today,
  pathFor,
  eventIsPast,
  sortEvents,
} from './shared.js';
import {
  eventLink,
  eventRow,
  matchingEvents,
  locationLink,
} from './event-markup.js';

function monthDate(year, month, dayOfMonth = 1) {
  return new Date(Date.UTC(year, month, dayOfMonth, 12));
}

function renderMonth(events, month, lang, t) {
  const iso = month.toISOString().slice(0, 10);
  const title = formatDay(iso, lang, { month: 'long', year: 'numeric' });
  const start = 1 - ((month.getUTCDay() + 6) % 7);
  const year = month.getUTCFullYear();
  const index = month.getUTCMonth();
  const days = monthDate(year, index + 1, 0).getUTCDate();
  const cells = Math.ceil((days - start + 1) / 7) * 7;
  const weekdays = Array.from(
    { length: 7 },
    (_, offset) =>
      '<div class="month-weekday">' +
      e(formatDay('2024-01-0' + (offset + 1), lang, { weekday: 'short' })) +
      '</div>',
  ).join('');
  const matching = events.filter(
    (event) =>
      event.start <=
        monthDate(year, index + 1, 0)
          .toISOString()
          .slice(0, 10) && (event.end ?? event.start) >= iso,
  );
  const grid = Array.from({ length: cells }, (_, offset) => {
    const number = start + offset;
    if (number < 1 || number > days)
      return '<div class="month-day is-outside" aria-hidden="true"></div>';
    const date = monthDate(year, index, number).toISOString().slice(0, 10);
    const entries = matching
      .filter(
        (event) => event.start <= date && (event.end ?? event.start) >= date,
      )
      .map(
        (event) =>
          '<a href="' +
          eventLink(event, lang) +
          '">' +
          e(localize(event.title, lang)) +
          '</a>',
      )
      .join('');
    return (
      '<div class="month-day' +
      (entries ? ' has-events' : '') +
      '"><time datetime="' +
      date +
      '" aria-label="' +
      e(formatDay(date, lang)) +
      '">' +
      number +
      '</time>' +
      entries +
      '</div>'
    );
  }).join('');
  const calendarContent = matching.length
    ? matching.map((event) => eventRow(event, lang, t)).join('')
    : '<p class="empty">' + e(t.noEvents) + '</p>';
  return (
    '<div class="calendar-month-header"><button class="circle-link" type="button" data-shift="-1" aria-label="' +
    e(t.previousMonth) +
    '">' +
    icon('left') +
    '</button><h3>' +
    e(title) +
    '</h3><button class="circle-link" type="button" data-shift="1" aria-label="' +
    e(t.nextMonth) +
    '">' +
    icon('right') +
    '</button></div><div class="month-grid">' +
    weekdays +
    grid +
    '</div><div class="' +
    (matching.length ? 'month-events-mobile' : '') +
    '">' +
    calendarContent +
    '</div>'
  );
}

function firstMatchingMonth(event, year, month) {
  const start = day(event.start);
  const end = day(event.end ?? event.start);
  for (
    let cursor = monthDate(start.getUTCFullYear(), start.getUTCMonth());
    cursor <= end;
    cursor = monthDate(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1)
  ) {
    if (
      (!year || cursor.getUTCFullYear() === Number(year)) &&
      (!month || cursor.getUTCMonth() + 1 === Number(month))
    )
      return cursor;
  }
}

function setupCalendar(root, events, lang, t) {
  const form = root.querySelector('form');
  const results = root.querySelector('[data-event-results]');
  const compact = root.dataset.compact === 'true';
  const { period, year, month } = form.elements;
  const reset = form.querySelector('[data-reset]');
  const params = new URLSearchParams(location.search);
  const categories = root
    .closest('.events-browser')
    ?.querySelectorAll('.page-tabs a');
  const language = document.querySelector('.language');
  let type = root.dataset.category;
  let monthly = !compact && params.get('view') === 'month';

  function ensureYear(yearText) {
    if (![...year.options].some((option) => option.value === yearText)) {
      year.add(new Option(yearText, yearText));
    }
  }

  function setMonth(date) {
    const yearText = String(date.getUTCFullYear());
    ensureYear(yearText);
    year.value = yearText;
    month.value = String(date.getUTCMonth() + 1).padStart(2, '0');
  }

  function syncFilters() {
    const changed =
      period.value !== root.dataset.period ||
      Boolean(year.value || month.value);
    reset.hidden = !changed;
    for (const control of [year, month, period]) {
      const current = control.value;
      control
        .closest('label')
        .classList.toggle('is-filtered', current !== control.options[0].value);
      if (current && (control !== period || current !== root.dataset.period)) {
        params.set(control.name, current);
      } else {
        params.delete(control.name);
      }
    }
    if (monthly) params.set('view', 'month');
    else params.delete('view');
    const pageUrl = new URL(location.href);
    pageUrl.search = params.toString();
    if (pageUrl.href !== location.href) history.replaceState(null, '', pageUrl);
    const filters = new URLSearchParams();
    for (const key of ['period', 'year', 'month', 'view']) {
      if (params.has(key)) filters.set(key, params.get(key));
    }
    const translation = new URL(language.href);
    translation.search = filters.toString();
    language.href = translation.href;
    for (const link of categories) {
      const categoryUrl = new URL(link.href);
      categoryUrl.search = filters.toString();
      if (period.value === 'archive' || changed || monthly)
        categoryUrl.searchParams.set('period', period.value);
      link.href = categoryUrl.href;
    }
    form.querySelectorAll('[data-view]').forEach((control) => {
      control.setAttribute(
        'aria-pressed',
        String(monthly === (control.dataset.view === 'month')),
      );
    });
  }

  function render() {
    const available = matchingEvents(
      events,
      type,
      period?.value || root.dataset.period,
      today(),
    );
    const selected =
      year?.value || month?.value
        ? available.filter((event) =>
            firstMatchingMonth(event, year.value, month.value),
          )
        : available;
    if (monthly) {
      const reference = selected.length
        ? firstMatchingMonth(selected[0], year.value, month.value)
        : day(today());
      const shown = monthDate(
        Number(year.value || reference.getUTCFullYear()),
        month.value ? Number(month.value) - 1 : reference.getUTCMonth(),
      );
      setMonth(shown);
      results.innerHTML = renderMonth(available, shown, lang, t);
    } else {
      const display = compact ? selected.slice(0, 4) : selected;
      results.innerHTML = display.length
        ? display.map((event) => eventRow(event, lang, t)).join('')
        : `<p class="empty">${e(t.noEvents)}</p>`;
    }
    if (!compact) syncFilters();
  }

  if (!compact) {
    const yearParam = params.get('year');
    if (/^[1-9]\d{3}$/.test(yearParam)) ensureYear(yearParam);
    for (const control of [year, month, period]) {
      const value = params.get(control.name);
      if ([...control.options].some((option) => option.value === value))
        control.value = value;
    }
    reset.addEventListener('click', () => {
      form.reset();
      monthly = false;
      render();
      period.focus();
    });
  }
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', (event) => {
    if (monthly && event.target === period) {
      year.value = '';
      month.value = '';
    } else if (monthly && (!month.value || !year.value)) {
      monthly = false;
    }
    render();
  });
  form.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button === reset) return;
    if (compact) {
      type = button.dataset.type;
      form
        .querySelectorAll('[data-type]')
        .forEach((control) =>
          control.setAttribute('aria-pressed', String(control === button)),
        );
    } else {
      monthly = button.dataset.view === 'month';
    }
    render();
  });
  results.addEventListener('click', (event) => {
    const button = event.target.closest('[data-shift]');
    if (!button) return;
    const shift = button.dataset.shift;
    setMonth(
      monthDate(Number(year.value), Number(month.value) - 1 + Number(shift)),
    );
    render();
    results
      .querySelector('[data-shift="' + shift + '"]')
      .focus({ preventScroll: true });
  });
  render();
}

function setupNext(root, events, lang, t) {
  const content = root.querySelector('[data-next-content]');
  const calendar = pathFor(lang, 'evenimente');
  let lastDate;
  function refresh() {
    const date = today();
    if (date === lastDate) return;
    lastDate = date;
    const event = events
      .filter((item) => !item.demo && !eventIsPast(item, date))
      .sort(sortEvents)[0];
    if (!event) {
      content.innerHTML =
        '<div class="next-copy"><h2>' +
        e(t.nextEvent) +
        '</h2><p>' +
        e(t.noUpcoming) +
        '</p></div><div class="next-actions"><a class="button button-outline-light" href="' +
        calendar +
        '">' +
        e(t.viewCalendar) +
        icon('arrow') +
        '</a></div>';
      return;
    }
    const delta = Math.round((day(event.start) - day(date)) / 86400000);
    const count =
      delta > 0
        ? '<strong>' +
          new Intl.NumberFormat(lang).format(delta) +
          '</strong> ' +
          e(delta === 1 ? t.nextEventUnitSingular : t.nextEventUnit)
        : e(delta === 0 ? t.eventToday : t.inProgress);
    content.innerHTML =
      '<div class="next-date"><strong>' +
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
      '</p></div><div class="next-count">' +
      count +
      '</div><div class="next-actions"><a class="button button-outline-light" href="' +
      eventLink(event, lang) +
      '">' +
      e(t.viewEvent) +
      icon('diagonal') +
      '</a><a class="text-link" href="' +
      calendar +
      '">' +
      e(t.viewCalendar) +
      icon('arrow', 18) +
      '</a></div>';
  }
  refresh();
  setInterval(refresh, 60_000);
}

export function setup({ events, t }, lang) {
  document
    .querySelectorAll('[data-calendar]')
    .forEach((root) => setupCalendar(root, events, lang, t));
  document
    .querySelectorAll('[data-next-event]')
    .forEach((root) => setupNext(root, events, lang, t));
}
