import { readFile } from 'node:fs/promises';

const collections = [
  'events',
  'clubs',
  'instructors',
  'stats',
  'gallery',
  'documents',
  'results',
  'news',
  'videos',
  'counties',
  'editorial',
];

// Detect common UTF-8 / Windows-1252 mixups and lost letters in prose.
// Ignore question marks in URLs and allow normal sentence punctuation.
export function checkText(text, source) {
  const damaged =
    /\uFFFD|[ÃÄÈÅ][\u0080-\u00bfƒˆ„…†‡‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]|â€|(?:\p{L}|\s)\?\p{L}|\s\?\s/u;
  const match = damaged.exec(text.replace(/https?:\/\/[^\s"<>]+/g, ''));
  if (!match) return;
  const excerpt = match.input.slice(
    Math.max(0, match.index - 25),
    match.index + 35,
  );
  throw new Error(`Codificare incorectă în ${source}: ${excerpt}`);
}

async function json(path) {
  const file = new URL('../' + path + '.json', import.meta.url);
  const text = new TextDecoder('utf-8', { fatal: true }).decode(
    await readFile(file),
  );
  checkText(text, path + '.json');
  return JSON.parse(text);
}

export async function loadContent(development = false) {
  const values = await Promise.all(
    collections.map((name) => json('data/' + name)),
  );
  const content = Object.fromEntries(
    collections.map((name, index) => [name, values[index]]),
  );
  if (development) {
    for (const [name, records] of Object.entries(
      await json('data/development'),
    )) {
      content[name].push(
        ...records.map((record) => ({ ...record, demo: true })),
      );
    }
  }
  return content;
}

export const loadLocale = (lang) => json('locales/' + lang);
