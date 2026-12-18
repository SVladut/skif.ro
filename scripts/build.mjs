import { cp, mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkText, loadContent, loadLocale } from '../src/data.mjs';
import { layout, site } from '../src/layout.mjs';
import { home } from '../src/home.mjs';
import { pages } from '../src/pages.mjs';
import { day, localize, pathFor, today } from '../public/js/shared.js';

export const root = fileURLToPath(new URL('../', import.meta.url));

function escapeCalendar(value) {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('\n', '\\n')
    .replaceAll(',', '\\,')
    .replaceAll(';', '\\;');
}

function foldCalendar(line) {
  return [...line].reduce(
    (state, character) => {
      const bytes = Buffer.byteLength(character);
      if (state.length + bytes > 75) {
        state.text += '\r\n ';
        state.length = 1;
      }
      state.text += character;
      state.length += bytes;
      return state;
    },
    { text: '', length: 0 },
  ).text;
}

function calendarFile(event, lang, url) {
  const end = day(event.end ?? event.start);
  end.setUTCDate(end.getUTCDate() + 1);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SKIF Romania//Calendar//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + event.id + '@skifromania.ro',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
    'DTSTART;VALUE=DATE:' + event.start.replaceAll('-', ''),
    'DTEND;VALUE=DATE:' + end.toISOString().slice(0, 10).replaceAll('-', ''),
    'SUMMARY:' + escapeCalendar(localize(event.title, lang)),
    'DESCRIPTION:' + escapeCalendar(localize(event.summary, lang)),
    'LOCATION:' +
      escapeCalendar(
        [event.venue, localize(event.city, lang)].filter(Boolean).join(', '),
      ),
    'URL:' + site + url('evenimente/' + event.id),
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldCalendar).join('\r\n') + '\r\n';
}

async function fileNames(directory) {
  const entries = await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) =>
      join(entry.parentPath, entry.name)
        .slice(directory.length + 1)
        .replaceAll('\\', '/'),
    );
}

export async function build({ output = 'dist', development = false } = {}) {
  if (!['dist', '.dev'].includes(output))
    throw new Error('Invalid build directory');
  const target = join(root, output);
  const routes = new Set();
  const publicDir = join(root, 'public');
  const files = new Set(await fileNames(publicDir));
  await mkdir(target, { recursive: true });
  await cp(publicDir, target, { recursive: true });

  async function save(file, content) {
    if (file.endsWith('.html')) checkText(content, file);
    const targetFile = join(target, file);
    await mkdir(join(targetFile, '..'), { recursive: true });
    await writeFile(targetFile, content);
    files.add(file);
  }

  const content = await loadContent(development);
  for (const lang of ['ro', 'en']) {
    const t = await loadLocale(lang);
    const ctx = {
      lang,
      t,
      content,
      development,
      date: today(),
      url: (slug) => pathFor(lang, slug),
    };
    const documents = [
      { slug: '', title: t.about, description: t.aboutText, body: home(ctx) },
      ...pages(ctx),
    ];
    for (const page of documents) {
      const prefix = ctx.url(page.slug).slice(1);
      const file =
        page.slug === '404'
          ? lang === 'en'
            ? 'en/404.html'
            : '404.html'
          : prefix + 'index.html';
      if (routes.has(file)) throw new Error('Duplicate route ' + file);
      routes.add(file);
      await save(file, layout(ctx, page, page.body));
    }
    await save(
      'content/' + lang + '.json',
      JSON.stringify({
        t,
        clubs: content.clubs,
        events: content.events,
        documents: content.documents,
      }),
    );
    for (const event of content.events) {
      await save(
        ctx.url('evenimente/' + event.id).slice(1) + 'eveniment.ics',
        calendarFile(event, lang, ctx.url),
      );
    }
  }
  const sitemap = [...routes]
    .filter((file) => file.endsWith('index.html'))
    .map(
      (file) =>
        '<url><loc>' +
        site +
        '/' +
        file.replace(/index\.html$/, '') +
        '</loc></url>',
    )
    .join('\n');
  await save(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      sitemap +
      '\n</urlset>\n',
  );
  await save(
    'robots.txt',
    development
      ? 'User-agent: *\nDisallow: /\n'
      : 'User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n',
  );
  for (const file of await fileNames(target)) {
    if (!files.has(file)) await unlink(join(target, file));
  }
  return routes.size;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const development = process.argv.includes('--dev');
  const output = development ? '.dev' : 'dist';
  const count = await build({ output, development });
  console.log('Build ready · ' + count + ' pages in ' + output + '/');
}
