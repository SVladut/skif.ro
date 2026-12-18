import { escape as e, icon, localize } from '../public/js/shared.js';
import { button, eyebrow, links, textLink } from './layout.mjs';
import {
  calendar,
  clubDirectory,
  gallery,
  newsGrid,
  nextEvent,
  photo,
} from './components.mjs';

function heading(label, title, action = '') {
  return (
    '<div class="section-head"><div>' +
    (label ? eyebrow(label) : '') +
    '<h2>' +
    e(title) +
    '</h2></div>' +
    action +
    '</div>'
  );
}

export function home(ctx) {
  const { t, lang, url, content } = ctx;
  const name = lang === 'ro' ? 'ROMÂNIA' : 'ROMANIA';
  const hero = `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-image">${photo(ctx, 'hero', { priority: true })}</div>
    <div class="hero-circle" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <div class="hero-copy">
        ${eyebrow(t.federation)}
        <h1 id="hero-title">SKIF<span>${name}</span></h1>
        <p class="hero-tagline">${e(t.heroLine)}</p>
        <div class="hero-actions">${button(t.discover, url('despre'))}${button(t.findClub, url('cluburi'), 'outline-light', 'diagonal')}</div>
      </div>
      <a class="hero-credit" href="${url('credite')}">${e(t.photoCredit)}</a>
    </div>
  </section>`;
  const about = `<section class="section about-section"><div class="wrap editorial-split">
    <figure class="about-photo media-image">${photo(ctx, 'dojo')}<figcaption>${e(t.photoCredit)}</figcaption></figure>
    <div class="about-copy" data-reveal>${eyebrow(t.aboutLabel)}<h2>${e(t.aboutTitle)}</h2><p>${e(t.aboutText)}</p>
    ${textLink(t.aboutLink, url('despre'))}</div>
  </div></section>`;
  const stats = content.stats.length
    ? '<section class="section stats-section"><div class="wrap">' +
      heading('', t.statsTitle) +
      '<dl class="stats">' +
      content.stats
        .map(
          (item) =>
            '<div><dt>' +
            e(localize(item.label, lang)) +
            '</dt><dd data-count="' +
            e(item.value) +
            '">' +
            e(item.value) +
            '</dd></div>',
        )
        .join('') +
      '</dl></div></section>'
    : '';
  const practice = `<section class="section practice-section"><div class="wrap">
    ${heading(t.karate, t.pillarsTitle, textLink(t.pillarsLink, url('karate-do')))}
    <div class="pillars">${['kihon', 'kata', 'kumite']
      .map(
        (key, index) =>
          '<a class="pillar media-image pillar-' +
          key +
          '" href="' +
          url('karate-do/' + key) +
          '">' +
          photo(ctx, key, { decorative: true }) +
          '<span class="pillar-number">0' +
          (index + 1) +
          '</span><span class="pillar-copy"><strong>' +
          e(t[key]) +
          '</strong><span>' +
          e(t[key + 'Text']) +
          '</span></span><span class="circle-link" aria-hidden="true">' +
          icon('diagonal') +
          '</span></a>',
      )
      .join('')}</div>
  </div></section>`;
  const agenda = `<section class="section agenda-section"><div class="wrap">${heading('', t.agendaTitle)}
    ${calendar(ctx, { compact: true })}</div></section>`;
  const news = content.news.length
    ? `<section class="section news-section"><div class="wrap">${heading('', t.latest, textLink(t.readAll, url('media/stiri')))}
    ${newsGrid(ctx)}</div></section>`
    : '';
  const clubs = `<section class="section club-section" id="cluburi"><div class="wrap">
    ${heading(t.directoryLabel, t.directoryTitle, textLink(t.directoryLink, url('cluburi')))}
    <p class="section-lead">${e(t.directoryText)}</p>${clubDirectory(ctx)}
  </div></section>`;
  const quote =
    lang === 'ro' ? '„' + t.legacyQuote + '”' : '“' + t.legacyQuote + '”';
  const legacy = `<section class="section legacy-section"><div class="wrap legacy-grid">
    <div class="legacy-type" aria-hidden="true"><span>空手道</span><span>1931–2019</span></div>
    <div class="legacy-copy" data-reveal>${eyebrow(t.legacyLabel)}<h2>Hirokazu<br>Kanazawa</h2><p>${e(t.legacyText)}</p>
    <blockquote cite="${links.interview}"><p>${e(quote)}</p><cite><a href="${links.interview}">${e(t.legacyAttribution)}</a></cite></blockquote>
    ${textLink(t.legacyLink, url('skif-international/kanazawa'))}</div>
  </div></section>`;
  const photos = `<section class="section gallery-section"><div class="wrap">
    ${heading('', t.galleryTitle, textLink(t.galleryLink, url('media/galerie-foto')))}
    <p class="section-lead">${e(t.galleryNote)}</p>${gallery(ctx, ['dojo', 'kata', 'practice'])}
  </div></section>`;
  const partners = `<section class="affiliations"><div class="wrap"><h2>${e(t.associations)}</h2>
    <a href="${links.world}">SKIF World ${icon('diagonal', 20)}</a><a href="${links.europe}">SKIF Europe ${icon('diagonal', 20)}</a>
    <a href="https://www.skif.jp/">SKIF Japan ${icon('diagonal', 20)}</a>
  </div></section>`;
  return (
    hero +
    nextEvent(ctx) +
    about +
    stats +
    practice +
    agenda +
    news +
    clubs +
    legacy +
    photos +
    partners
  );
}
