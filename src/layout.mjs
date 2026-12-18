import { escape as e, icon, pathFor } from '../public/js/shared.js';

export const site = 'https://www.skifromania.ro';
export const links = {
  world: 'https://www.skifworld.com/',
  europe: 'https://www.skifeu.com/',
  referee: 'https://www.skief-referee.com/',
  youtube: 'https://www.youtube.com/channel/UCatlcsX-wTr4dFvz2mroBVg',
  instagram: 'https://www.instagram.com/skif.official/',
  founder: 'https://www.skif.jp/hirokazu-kanazawa-soke/',
  interview: 'https://karate-skif.fr/',
};

const menus = [
  [
    'organization',
    'despre',
    [
      ['about', 'despre'],
      ['history', 'despre/istoric'],
      ['board', 'despre/conducere'],
      ['committees', 'despre/comisii'],
      ['instructors', 'despre/instructori'],
      ['international', 'skif-international'],
    ],
  ],
  [
    'karate',
    'karate-do',
    [
      ['intro', 'karate-do'],
      ['shotokan', 'karate-do/shotokan'],
      ['kihon', 'karate-do/kihon'],
      ['kata', 'karate-do/kata'],
      ['kumite', 'karate-do/kumite'],
      ['dojoKun', 'karate-do/dojo-kun'],
      ['grades', 'karate-do/grade'],
    ],
  ],
  [
    'events',
    'evenimente',
    [
      ['allEvents', 'evenimente'],
      ['competition', 'evenimente/competitii'],
      ['training', 'evenimente/stagii'],
      ['seminar', 'evenimente/seminare'],
      ['exam', 'evenimente/examene'],
      ['archive', 'evenimente/arhiva'],
      ['results', 'rezultate'],
    ],
  ],
  [
    'media',
    'media',
    [
      ['news', 'media/stiri'],
      ['photo', 'media/galerie-foto'],
      ['video', 'media/galerie-video'],
      ['documents', 'documente'],
    ],
  ],
];

export const button = (label, href, kind = 'primary', arrow = 'arrow') =>
  '<a class="button button-' +
  kind +
  '" href="' +
  e(href) +
  '">' +
  e(label) +
  icon(arrow) +
  '</a>';

export const textLink = (label, href, arrow = 'arrow') =>
  '<a class="text-link" href="' +
  e(href) +
  '">' +
  e(label) +
  icon(arrow, 18) +
  '</a>';

export const eyebrow = (label) => '<p class="eyebrow">' + e(label) + '</p>';
const logo = '/assets/images/skif-romania.png';

export function emblem(extraClass) {
  return `<span class="skif-emblem ${extraClass}" aria-hidden="true"><img src="${logo}" alt="" width="283" height="282"></span>`;
}

function brand(lang) {
  const name = lang === 'ro' ? 'România' : 'Romania';
  return `<a class="brand" href="${pathFor(lang)}" aria-label="SKIF ${name}">
    ${emblem('brand-emblem')}
    <span class="brand-name">SKIF<span>${name}</span></span>
  </a>`;
}

function header(ctx, page) {
  const { lang, t, url } = ctx;
  const code = lang === 'ro' ? 'en' : 'ro';
  const mainLinks = menus
    .map(([label, slug, children]) => {
      const current =
        page.slug === slug ||
        page.slug.startsWith(slug + '/') ||
        (label === 'organization' &&
          page.slug.startsWith('skif-international')) ||
        (label === 'media' && page.slug.startsWith('documente')) ||
        (label === 'events' && page.slug.startsWith('rezultate'));
      return (
        '<details class="nav-group' +
        (current ? ' is-current' : '') +
        '"><summary>' +
        e(t[label]) +
        icon('chevron', 14) +
        '</summary><ul>' +
        children
          .map(
            ([key, target]) =>
              '<li><a href="' +
              url(target) +
              '"' +
              (page.slug === target ? ' aria-current="page"' : '') +
              '>' +
              e(t[key]) +
              '</a></li>',
          )
          .join('') +
        '</ul></details>'
      );
    })
    .join('');
  return (
    '<header class="site-header' +
    (!page.slug ? ' over-hero' : '') +
    '"><div class="header-inner">' +
    brand(lang) +
    '<button class="menu-toggle" type="button" aria-controls="primary-nav" aria-expanded="false"><span>' +
    e(t.menu) +
    '</span><span class="menu-icon" aria-hidden="true"><i></i><i></i></span></button>' +
    '<nav id="primary-nav" class="primary-nav" aria-label="' +
    e(t.navigation) +
    '">' +
    '<a class="mobile-home" href="' +
    url() +
    '">' +
    e(t.home) +
    '</a>' +
    mainLinks +
    '<a class="contact-nav" href="' +
    url('contact') +
    '"' +
    (page.slug === 'contact' ? ' aria-current="page"' : '') +
    '>' +
    e(t.contact) +
    '</a></nav>' +
    '<div class="header-actions"><a class="language" href="' +
    pathFor(code, page.slug) +
    '" hreflang="' +
    code +
    '" lang="' +
    code +
    '" aria-label="' +
    lang.toUpperCase() +
    ' / ' +
    code.toUpperCase() +
    (code === 'en' ? ' · English' : ' · Română') +
    '"><strong>' +
    lang.toUpperCase() +
    '</strong><span aria-hidden="true">/</span>' +
    code.toUpperCase() +
    '</a>' +
    button(t.findClub, url('cluburi'), 'header', 'diagonal') +
    '</div></div></header>'
  );
}

function footer({ lang, t, url }) {
  const nav = (items) =>
    items
      .map(
        ([label, href]) =>
          '<li><a href="' + e(href) + '">' + e(label) + '</a></li>',
      )
      .join('');
  return (
    '<footer class="footer"><div class="wrap"><div class="footer-main"><div>' +
    brand(lang) +
    '<p>' +
    e(t.footerText) +
    '</p></div><div><h2>' +
    e(t.footerExplore) +
    '</h2><ul>' +
    nav([
      [t.about, url('despre')],
      [t.karate, url('karate-do')],
      [t.events, url('evenimente')],
      [t.clubs, url('cluburi')],
      [t.documents, url('documente')],
    ]) +
    '</ul></div><div><h2>' +
    e(t.footerNetwork) +
    '</h2><ul>' +
    nav([
      [t.world, links.world],
      [t.europe, links.europe],
      ['Instagram · SKIF', links.instagram],
      [t.officialChannel, links.youtube],
    ]) +
    '</ul></div><div><h2>' +
    e(t.contact) +
    '</h2><ul>' +
    nav([
      [t.contact, url('contact')],
      [t.credits, url('credite')],
    ]) +
    '</ul><a class="back-top" href="#top">' +
    e(t.back) +
    icon('up', 17) +
    '</a></div></div><div class="footer-bottom"><small>© <span data-year>' +
    new Date().getFullYear() +
    '</span> ' +
    e(t.about) +
    '</small><a href="' +
    url('confidentialitate') +
    '">' +
    e(t.privacy) +
    '</a></div></div></footer>'
  );
}

export function layout(ctx, page, body) {
  const { lang, t, url, development } = ctx;
  const title = page.slug
    ? page.title + ' | ' + t.about
    : t.about + ' | Shotokan Karate-Do';
  if (page.slug === '404') {
    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>404 | ${e(title)}</title>
  <link rel="icon" href="${logo}" type="image/png">
  <link rel="stylesheet" href="/css/site.css">
</head>
<body>${body}</body>
</html>`;
  }
  const canonical = site + url(page.slug);
  const description = page.description ?? t.footerText;
  const schema = JSON.stringify(
    page.schema ?? {
      '@context': 'https://schema.org',
      '@type': page.slug ? 'WebPage' : 'WebSite',
      name: title,
      url: canonical,
      description,
      inLanguage: lang,
      publisher: {
        '@type': 'SportsOrganization',
        name: t.about,
        logo: site + logo,
        url: site,
        parentOrganization: {
          '@type': 'SportsOrganization',
          name: t.federation,
          url: links.world,
        },
      },
    },
  ).replaceAll('<', '\\u003c');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#111110">
  <title>${e(title)}</title>
  ${development ? '<meta name="robots" content="noindex">' : ''}
  <meta name="description" content="${e(description)}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="ro" href="${site + pathFor('ro', page.slug)}">
  <link rel="alternate" hreflang="en" href="${site + pathFor('en', page.slug)}">
  <link rel="alternate" hreflang="x-default" href="${site + pathFor('ro', page.slug)}">
  <meta property="og:type" content="${page.schema?.['@type'] === 'NewsArticle' ? 'article' : 'website'}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="${lang === 'ro' ? 'ro_RO' : 'en_GB'}">
  <meta property="og:image" content="${site}/assets/images/${page.image ?? 'hero'}.webp">
  <link rel="icon" href="${logo}" type="image/png">
  <link rel="preload" href="/assets/fonts/barlow-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/css/site.css">
  ${page.slug.startsWith('evenimente') ? '<link rel="stylesheet" href="/css/events.css">' : ''}
  <script type="application/ld+json">${schema}</script>
  <script type="module" src="/js/main.js"></script>
</head>
<body id="top">
  <a class="skip-link" href="#main">${e(t.skip)}</a>
  ${header(ctx, page)}
  <main id="main">${body}</main>
  ${footer(ctx)}
</body>
</html>`;
}

export function pageTitle(ctx, title, lead, parent = '') {
  return (
    '<div class="page-title"><div class="wrap"><nav class="crumbs" aria-label="' +
    (ctx.lang === 'ro' ? 'Fir de navigare' : 'Breadcrumb') +
    '"><a href="' +
    ctx.url() +
    '">' +
    e(ctx.t.home) +
    '</a>' +
    icon('right', 14) +
    '<span>' +
    e(parent || title) +
    '</span></nav><h1>' +
    e(title) +
    '</h1>' +
    (lead ? '<p>' + e(lead) + '</p>' : '') +
    '</div></div>'
  );
}
