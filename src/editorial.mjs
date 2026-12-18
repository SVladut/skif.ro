import { escape as e, icon, localize } from '../public/js/shared.js';
import { links, pageTitle, textLink } from './layout.mjs';
import { photo } from './components.mjs';

export const groups = {
  about: [
    ['about', 'despre'],
    ['history', 'despre/istoric'],
    ['board', 'despre/conducere'],
    ['committees', 'despre/comisii'],
    ['instructors', 'despre/instructori'],
  ],
  karate: [
    ['intro', 'karate-do'],
    ['shotokan', 'karate-do/shotokan'],
    ['kihon', 'karate-do/kihon'],
    ['kata', 'karate-do/kata'],
    ['kumite', 'karate-do/kumite'],
    ['dojoKun', 'karate-do/dojo-kun'],
    ['grades', 'karate-do/grade'],
  ],
  international: [
    ['international', 'skif-international'],
    ['worldHistory', 'skif-international/istorie'],
    ['kanazawa', 'skif-international/kanazawa'],
    ['worldBoard', 'skif-international/conducere'],
    ['world', 'skif-international/world'],
    ['europe', 'skif-international/europa'],
  ],
  clubs: [
    ['clubs', 'cluburi'],
    ['affiliate', 'cluburi/afiliere'],
  ],
  results: [
    ['results', 'rezultate'],
    ['nationalResults', 'rezultate/nationale'],
    ['internationalResults', 'rezultate/internationale'],
    ['achievements', 'rezultate/performante'],
  ],
  media: [
    ['media', 'media'],
    ['news', 'media/stiri'],
    ['photo', 'media/galerie-foto'],
    ['video', 'media/galerie-video'],
  ],
  documents: [
    ['documents', 'documente'],
    ['rules', 'documente/regulamente'],
    ['grading', 'documente/examinare'],
    ['forms', 'documente/formulare'],
    ['official', 'documente/oficiale'],
    ['coaches', 'documente/arbitri-antrenori'],
  ],
};

const sources = {
  despre: [['international', 'skif-international']],
  'despre/istoric': [['archive', 'evenimente/arhiva']],
  'despre/comisii': [['documents', 'documente']],
  'karate-do': [
    ['source', 'https://www.skifworld.com/FAQ.php'],
    ['kihon', 'karate-do/kihon'],
    ['kata', 'karate-do/kata'],
    ['kumite', 'karate-do/kumite'],
  ],
  'karate-do/shotokan': [['source', 'https://www.skifworld.com/FAQ.php']],
  'karate-do/kihon': [['officialChannel', links.youtube]],
  'karate-do/kata': [['officialChannel', links.youtube]],
  'karate-do/kumite': [['rules', 'documente/regulamente']],
  'karate-do/dojo-kun': [
    ['source', 'https://www.skifworld.com/Rei-and-Setsu.php'],
  ],
  'karate-do/grade': [
    ['source', 'https://www.skifworld.com/SKIF-Dan-Registration.php'],
    ['grading', 'documente/examinare'],
  ],
  'skif-international': [['world', links.world]],
  'skif-international/istorie': [
    ['founder', links.founder],
    ['world', links.world],
  ],
  'skif-international/kanazawa': [
    ['source', links.founder],
    ['interview', links.interview],
  ],
  'skif-international/conducere': [
    ['nobuaki', 'https://www.skif.jp/director/'],
    ['murakami', 'https://www.skif.jp/chief-master/'],
  ],
  'skif-international/world': [['world', links.world]],
  'skif-international/europa': [
    ['europe', links.europe],
    ['referees', links.referee],
  ],
  contact: [
    ['world', 'https://www.skifworld.com/SKIF-Contact.php'],
    ['events', 'evenimente'],
  ],
};

const images = {
  despre: 'dojo',
  'karate-do': 'kata',
  'karate-do/kihon': 'kihon',
  'karate-do/kata': 'kata',
  'karate-do/kumite': 'kumite',
};

export function sideNav(ctx, group, current) {
  const name = ctx.t[group] ?? ctx.t.organization;
  return (
    '<nav class="side-nav" aria-label="' +
    e(name) +
    '"><ul>' +
    groups[group]
      .map(
        ([label, slug]) =>
          '<li><a href="' +
          ctx.url(slug) +
          '"' +
          (current === slug ? ' aria-current="page"' : '') +
          '>' +
          e(ctx.t[label]) +
          '</a></li>',
      )
      .join('') +
    '</ul></nav>'
  );
}

export function subpage(
  ctx,
  { slug, title, lead, body, group, wide = false, ...rest },
) {
  const description = lead || rest.description || ctx.t.footerText;
  return {
    slug,
    title,
    description,
    ...rest,
    body:
      pageTitle(ctx, title, lead, group ? ctx.t[group] : '') +
      '<div class="wrap subpage' +
      (group && !wide ? ' content-grid' : '') +
      '"><div>' +
      body +
      '</div>' +
      (group && !wide ? sideNav(ctx, group, slug) : '') +
      '</div>',
  };
}

function itemLinks(ctx, slug) {
  const labels = {
    founder: ctx.t.kanazawa,
    interview:
      ctx.lang === 'ro'
        ? 'Interviul publicat de SKIF France'
        : 'Interview published by SKIF France',
    nobuaki: 'Nobuaki Kanazawa',
    murakami: 'Manabu Murakami',
    referees: 'SKIEF Referee Committee',
  };
  return (
    '<div class="event-cta">' +
    (sources[slug] ?? [])
      .map(([label, href]) =>
        textLink(
          labels[label] ?? ctx.t[label],
          href.startsWith('https:') ? href : ctx.url(href),
          href.startsWith('https:') ? 'diagonal' : 'arrow',
        ),
      )
      .join('') +
    '</div>'
  );
}

function dojoPrinciples(lang) {
  const items =
    lang === 'ro'
      ? [
          'Cultivă-ți caracterul.',
          'Poartă-te cu sinceritate.',
          'Muncește cu perseverență.',
          'Respectă-i pe ceilalți.',
          'Stăpânește impulsul de a recurge la violență.',
        ]
      : [
          'Develop your character.',
          'Act with sincerity.',
          'Persevere in your efforts.',
          'Respect others.',
          'Restrain the impulse to resort to violence.',
        ];
  return (
    '<ol>' + items.map((item) => '<li>' + e(item) + '</li>').join('') + '</ol>'
  );
}

function instructorDirectory(ctx) {
  return (
    '<ul class="resource-list">' +
    ctx.content.instructors
      .map(
        (item) =>
          '<li class="resource-item"><h2>' +
          e(item.name) +
          '</h2><p>' +
          e(item.rank) +
          '</p><p>' +
          e(localize(item.bio, ctx.lang)) +
          '</p></li>',
      )
      .join('') +
    '</ul>'
  );
}

export function editorialPages(ctx) {
  const entries = [
    ...groups.about.map((item) => [...item, 'about']),
    ...groups.karate.map((item) => [...item, 'karate']),
    ...groups.international.map((item) => [...item, 'international']),
    ['contact', 'contact'],
    ['privacy', 'confidentialitate'],
  ];
  return entries.map(([label, slug, group]) => {
    const [lead, ...copy] = ctx.content.editorial[slug].map((text) =>
      localize(text, ctx.lang),
    );
    const title = ctx.t[label];
    const image = images[slug];
    const body =
      '<article class="prose">' +
      (image
        ? '<figure class="media-image">' +
          photo(ctx, image) +
          '<figcaption class="media-credit">' +
          textLink(ctx.t.credits, ctx.url('credite')) +
          '</figcaption></figure>'
        : '') +
      copy.map((paragraph) => '<p>' + e(paragraph) + '</p>').join('') +
      (slug === 'karate-do/dojo-kun' ? dojoPrinciples(ctx.lang) : '') +
      (slug === 'despre/instructori' ? instructorDirectory(ctx) : '') +
      itemLinks(ctx, slug) +
      '</article>';
    return subpage(ctx, { slug, title, lead, body, group, image });
  });
}

export function creditPage(ctx) {
  const ro = ctx.lang === 'ro';
  const assets = ctx.content.gallery
    .map(
      (item) =>
        '<li class="resource-item"><h2><a href="' +
        e(item.source) +
        '">' +
        e(item.file) +
        '</a></h2><p>' +
        e(item.author) +
        ' · <a href="' +
        e(item.licenseUrl) +
        '">' +
        e(item.license) +
        '</a></p><p>' +
        (ro
          ? 'Adaptări pentru site: redimensionare, decupaj și conversie WebP.'
          : 'Website adaptations: resizing, cropping and conversion to WebP.') +
        '</p></li>',
    )
    .join('');
  return subpage(ctx, {
    slug: 'credite',
    title: ctx.t.credits,
    lead: ro
      ? 'Sursele fotografiilor, ale hărții și ale fonturilor locale.'
      : 'Sources for the photographs, map and locally hosted fonts.',
    body:
      '<ul class="resource-list">' +
      assets +
      '</ul><div class="prose"><h2>' +
      e(ctx.t.clubMap) +
      '</h2><p>' +
      (ro
        ? 'Contururi simplificate și proiectate pentru afișare pe web.'
        : 'Boundaries simplified and projected for display on the web.') +
      ' <a href="https://www.geoboundaries.org/api/current/gbOpen/ROU/ADM1/">geoBoundaries / World Bank</a> · ' +
      '<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p><h2>' +
      (ro ? 'Fonturi' : 'Typefaces') +
      '</h2><p><a href="/assets/fonts/OFL-Barlow.txt">Barlow Condensed</a> · <a href="/assets/fonts/OFL-Inter.txt">Inter</a></p></div>',
  });
}
