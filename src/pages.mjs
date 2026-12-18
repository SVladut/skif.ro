import {
  dateRange,
  eventIsPast,
  escape as e,
  formatDay,
  icon,
  localize,
  scopeLabel,
} from '../public/js/shared.js';
import { mapUrl } from '../public/js/event-markup.js';
import { button, emblem, links, site, textLink } from './layout.mjs';
import {
  calendar,
  categoryName,
  clubDirectory,
  gallery,
  newsGrid,
  photo,
} from './components.mjs';
import { creditPage, editorialPages, groups, subpage } from './editorial.mjs';

const categories = [
  ['all', 'evenimente'],
  ['competition', 'evenimente/competitii'],
  ['training', 'evenimente/stagii'],
  ['seminar', 'evenimente/seminare'],
  ['exam', 'evenimente/examene'],
];

function eventHeading(ctx, title, lead, category) {
  const { t, url } = ctx;
  return `<header class="events-heading">
    <div class="wrap">
      ${emblem('heading-emblem')}
      <nav class="crumbs" aria-label="${ctx.lang === 'ro' ? 'Fir de navigare' : 'Breadcrumb'}">
        <a href="${url()}">${e(t.home)}</a>${icon('right', 14)}
        ${
          category
            ? `<a href="${url('evenimente')}">${e(t.events)}</a>${icon('right', 14)}
          <a href="${url(category[1])}">${e(t[category[0]])}</a>`
            : `<span>${e(t.events)}</span>`
        }
      </nav>
      <h1>${e(title)}</h1>
      ${lead ? `<p>${e(lead)}</p>` : ''}
    </div>
  </header>`;
}

function eventListing(ctx, [label, slug]) {
  const { t } = ctx;
  const archive = label === 'archive';
  const type = archive || label === 'all' ? '' : label;
  const period = archive ? 'archive' : type ? 'all' : 'future';
  return {
    slug,
    title: label === 'all' ? t.events : t[label],
    description: [t.events, t[label], t.viewCalendar].join(' · '),
    body: `${eventHeading(ctx, t.events)}
      <div class="wrap events-browser">
        ${tabs(ctx, categories, archive ? 'evenimente' : slug)}
        ${calendar(ctx, { type, period })}
      </div>`,
  };
}

function tabs(ctx, entries, slug) {
  return (
    '<nav class="page-tabs" aria-label="' +
    e(ctx.t.category) +
    '">' +
    entries
      .map(
        ([label, href]) =>
          '<a class="filter-tab" href="' +
          ctx.url(href) +
          '"' +
          (href === slug ? ' aria-current="page"' : '') +
          '>' +
          e(ctx.t[label]) +
          '</a>',
      )
      .join('') +
    '</nav>'
  );
}

function eventDetails(ctx, item) {
  const { t, lang, url, content } = ctx;
  const title = localize(item.title, lang);
  const city = localize(item.city, lang);
  const description = localize(item.summary, lang);
  const slug = 'evenimente/' + item.id;
  const documents = (item.documents ?? [])
    .map((id) => content.documents.find((document) => document.id === id))
    .filter(Boolean);

  const past = eventIsPast(item, ctx.date);
  const canRegister =
    !past &&
    item.registration &&
    (!item.registrationDeadline || item.registrationDeadline >= ctx.date);
  const registration =
    item.registration === item.source ? t.registrationInfo : t.registration;
  const location = mapUrl(item, lang);
  const address = [localize(item.address, lang), city]
    .filter(Boolean)
    .join(', ');
  const fact = (symbol, label, value) => `<div class="event-fact">
    <dt>${icon(symbol, 24)}${e(label)}</dt><dd>${value}</dd>
  </div>`;
  const venue = `<a class="venue-link" href="${e(location)}" target="_blank" rel="noopener">
    ${e(item.venue || city)}
    ${item.venue ? `<span>${e(address)}</span>` : ''}
    <strong>${e(t.maps)}${icon('diagonal', 15)}</strong>
  </a>`;
  const facts = `<dl class="event-facts">
    ${fact('calendar', t.eventDate, e(dateRange(item, lang)))}
    ${fact('pin', t.location, venue)}
    ${fact('tag', t.eventKind, e(t.eventType[item.type] + ' · ' + scopeLabel(item.scope, t)))}
    ${item.registrationDeadline ? fact('clock', t.registrationDeadline, e(formatDay(item.registrationDeadline, lang))) : ''}
  </dl>`;
  const actions = `<div class="event-actions">
    ${past ? `<p class="meta">${e(t.eventEnded)}</p>` : ''}
    ${canRegister ? button(registration, item.registration, 'primary', 'diagonal') : ''}
    ${button(t.addCalendar, url(slug) + 'eveniment.ics', canRegister || past ? 'outline' : 'primary', 'calendar')}
    ${!canRegister || item.source !== item.registration ? textLink(t.source, item.source, 'diagonal') : ''}
  </div>`;
  const downloads = documents
    .map(
      (document) => `<li>
    <a href="${e(document.file ?? document.url)}"${document.file ? ' download' : ''}>
      ${icon(document.file ? 'download' : 'diagonal', 20)}${e(localize(document.title, lang))}
    </a>
  </li>`,
    )
    .join('');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: title,
    description,
    startDate: item.start,
    endDate: item.end ?? item.start,
    url: site + url(slug),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: item.venue ?? city,
      address,
      hasMap: location,
    },
  };
  const category = categories.find(([key]) => key === item.type);
  return {
    slug,
    title,
    description,
    schema,
    body: `${eventHeading(ctx, title, description, category)}
      <div class="wrap event-detail">
        <div class="event-summary">${facts}${actions}</div>
        ${downloads ? `<section class="event-files"><h2>${e(t.documents)}</h2><ul>${downloads}</ul></section>` : ''}
        ${textLink(t.allEvents, url('evenimente'), 'left')}
      </div>`,
  };
}

function clubDetails(ctx, item) {
  const { t, lang } = ctx;
  const name = localize(item.name, lang);
  const county = ctx.content.counties.regions.find(
    (county) => county.id === item.county,
  )?.name;
  const query =
    item.coordinates?.join(',') ||
    [name, item.address, item.city, 'România'].filter(Boolean).join(', ');
  const map =
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(query);
  const detail = [
    [t.address, [item.address, item.city, county].filter(Boolean).join(' · ')],
    [t.schedule, localize(item.schedule, lang)],
    [
      t.instructors,
      item.instructors
        ?.map((instructor) =>
          [instructor.name, instructor.rank].filter(Boolean).join(' · '),
        )
        .join(', '),
    ],
  ].filter(([, value]) => value);
  const contacts = [
    [t.phone, item.phone && 'tel:' + item.phone, item.phone],
    [t.email, item.email && 'mailto:' + item.email, item.email],
    [t.website, item.website, item.website],
    ...Object.entries(item.social ?? {}).map(([label, href]) => [
      label,
      href,
      label,
    ]),
  ].filter(([, href]) => href);
  const body =
    '<article class="prose">' +
    (item.logo
      ? '<img class="club-logo" src="' +
        e(item.logo) +
        '" alt="' +
        e(name) +
        '">'
      : '') +
    '<dl class="details-list">' +
    detail
      .map(
        ([label, value]) =>
          '<div><dt>' + e(label) + '</dt><dd>' + e(value) + '</dd></div>',
      )
      .join('') +
    '</dl>' +
    (contacts.length
      ? '<ul>' +
        contacts
          .map(
            ([label, href, value]) =>
              '<li>' +
              e(label) +
              ' · <a href="' +
              e(href) +
              '">' +
              e(value) +
              '</a></li>',
          )
          .join('') +
        '</ul>'
      : '') +
    button(t.maps, map, 'primary', 'diagonal') +
    '</article>' +
    (item.gallery?.length
      ? '<div class="spaced-gallery">' + gallery(ctx, item.gallery) + '</div>'
      : '');
  return subpage(ctx, {
    slug: 'cluburi/' + item.id,
    title: name,
    lead: localize(item.description, lang) || item.city,
    body: (item.demo ? '<p class="meta">' + e(t.demo) + '</p>' : '') + body,
    group: 'clubs',
  });
}

function article(ctx, item) {
  const { t, lang, url } = ctx;
  const slug = 'media/stiri/' + item.id;
  const title = localize(item.title, lang);
  const lead = localize(item.summary, lang);
  const body =
    '<article class="prose"><p class="meta">' +
    e(categoryName(t, item.category)) +
    ' · <time datetime="' +
    item.date +
    '">' +
    e(formatDay(item.date, lang)) +
    '</time></p>' +
    (item.image
      ? '<figure class="media-image">' +
        photo(ctx, item.image) +
        '<figcaption class="media-credit">' +
        e(t.photoCredit) +
        ' · <a href="' +
        url('credite') +
        '">' +
        e(t.credits) +
        '</a></figcaption></figure>'
      : '') +
    '<p>' +
    e(localize(item.body, lang)) +
    '</p>' +
    textLink(t.source, item.source, 'diagonal') +
    '</article>';
  return subpage(ctx, {
    slug,
    title,
    lead,
    body,
    group: 'media',
    image: item.image,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: title,
      description: lead,
      datePublished: item.date,
      inLanguage: lang,
      url: site + url(slug),
      ...(item.image
        ? { image: site + '/assets/images/' + item.image + '.webp' }
        : {}),
    },
  });
}

function resultsPage(ctx, [label, slug], index) {
  const { t, lang, content } = ctx;
  const active = ['', 'national', 'international', 'achievements'][index];
  const records = content.results.filter(
    (item) => !active || active === item.category,
  );
  const body =
    tabs(ctx, groups.results, slug) +
    '<ul class="resource-list">' +
    (records.length
      ? records
          .map(
            (item) =>
              '<li class="resource-item"><p class="meta">' +
              e(categoryName(t, item.category)) +
              ' · ' +
              e(formatDay(item.date, lang)) +
              '</p><h2>' +
              e(localize(item.title, lang)) +
              '</h2><p>' +
              e(localize(item.summary, lang)) +
              '</p>' +
              textLink(t.source, item.source, 'diagonal') +
              '</li>',
          )
          .join('')
      : '<li class="empty">' + e(t.resultsEmpty) + '</li>') +
    '</ul>';
  return subpage(ctx, { slug, title: t[label], body });
}

const documentCategories = ['rules', 'grading', 'forms', 'official', 'coaches'];
function documentPage(ctx, [label, slug], index) {
  const { t, lang, content } = ctx;
  const active = documentCategories[index - 1] ?? '';
  const items = content.documents.filter(
    (item) => !active || active === item.category,
  );
  const options = ['', ...documentCategories]
    .map(
      (category) =>
        '<option value="' +
        category +
        '"' +
        (category === active ? ' selected' : '') +
        '>' +
        e(t[category || 'all']) +
        '</option>',
    )
    .join('');
  const list = items.length
    ? items
        .map(
          (item) =>
            '<li class="resource-item"><p class="meta">' +
            e(t[item.category]) +
            '</p><h2>' +
            e(localize(item.title, lang)) +
            '</h2>' +
            textLink(
              item.file ? t.download : t.outside,
              item.file ?? item.url,
            ) +
            '</li>',
        )
        .join('')
    : '<li class="empty">' + e(t.noDocs) + '</li>';
  const body =
    tabs(ctx, groups.documents, slug) +
    '<section data-documents><form class="field-grid">' +
    '<label><span>' +
    e(t.searchDocs) +
    '</span><input type="search" name="query"></label><label><span>' +
    e(t.category) +
    '</span><select name="category">' +
    options +
    '</select></label></form><ul class="resource-list" data-document-results aria-live="polite">' +
    list +
    '</ul><dialog class="preview-dialog" aria-label="' +
    e(t.preview) +
    '"><div class="lightbox-top"><strong></strong><button type="button" aria-label="' +
    e(t.close) +
    '">' +
    icon('close') +
    '</button></div><iframe title="' +
    e(t.preview) +
    '"></iframe></dialog></section>';
  return subpage(ctx, { slug, title: t[label], body });
}

export function pages(ctx) {
  const { t, lang, url, content } = ctx;
  const directories = groups.clubs.map(([label, slug]) => {
    const directory = label === 'clubs';
    const lead = directory
      ? t.directoryText
      : localize(content.editorial[slug][0], lang);
    const panel = directory
      ? clubDirectory(ctx)
      : textLink(t.contact, url('contact'));
    return subpage(ctx, {
      slug,
      title: t[label],
      lead,
      body: tabs(ctx, groups.clubs, slug) + panel,
    });
  });
  const calendars = [...categories, ['archive', 'evenimente/arhiva']].map(
    (entry) => eventListing(ctx, entry),
  );
  const media = groups.media.map(([label, slug]) => {
    let body;
    if (label === 'photo')
      body =
        '<p class="section-lead standalone">' +
        e(t.galleryNote) +
        '</p>' +
        gallery(ctx);
    else if (label === 'video')
      body =
        '<ul class="resource-list">' +
        content.videos
          .map(
            (item) =>
              '<li class="resource-item"><h2>' +
              e(localize(item.title, lang)) +
              '</h2>' +
              textLink(t.outside, item.source, 'diagonal') +
              '</li>',
          )
          .join('') +
        '</ul>' +
        textLink(t.officialChannel, links.youtube, 'diagonal');
    else body = newsGrid(ctx, label === 'news');
    return subpage(ctx, {
      slug,
      title: t[label],
      body: tabs(ctx, groups.media, slug) + body,
    });
  });
  const notFound = {
    slug: '404',
    title: t.notFound,
    body: `<main class="wrap not-found">
      <a href="${url()}" aria-label="${e(t.about)}">${emblem('not-found-logo')}</a>
      <h1><span>404</span>${e(t.notFound)}</h1>
      <a href="${url()}">${e(t.notFoundText)}</a>
    </main>`,
  };
  return [
    ...editorialPages(ctx),
    ...directories,
    ...content.clubs.map((item) => clubDetails(ctx, item)),
    ...calendars,
    ...content.events.map((item) => eventDetails(ctx, item)),
    ...groups.results.map((entry, index) => resultsPage(ctx, entry, index)),
    ...media,
    ...content.news.map((item) => article(ctx, item)),
    ...groups.documents.map((entry, index) => documentPage(ctx, entry, index)),
    creditPage(ctx),
    notFound,
  ];
}
