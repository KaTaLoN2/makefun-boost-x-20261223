// Eighth daily Boost X entry for make.fun (opening 23 Dec 2026).
// Reads the post list, sanity-checks it, writes a small report.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const here = process.env.MAKEFUN_BOT_DIR ?? '.';
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stop(why: string): never {
  console.error(`boost-x: ${why}`);
  process.exit(1);
}

let data: { posts?: unknown };
try {
  data = JSON.parse(readFileSync(join(here, 'POSTS.json'), 'utf8'));
} catch {
  stop('POSTS.json unreadable');
}

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  stop('expected one to four posts');
}

const shape = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]{10,})$/;
const ids = new Set<string>(); // status ids already seen
const urls: string[] = [];
let author = '';

for (const raw of data.posts) {
  if (typeof raw !== 'string') stop('a post is not a string');
  const url = raw.trim();
  const m = shape.exec(url);
  if (!m) stop(`bad status url: ${url}`);
  const who = m[1].toLowerCase();
  if (!author) author = who;
  if (who !== author) stop('mixed authors');
  if (ids.has(m[2])) stop('duplicate id');
  ids.add(m[2]);
  urls.push(url);
}

if (author === 'makefunai') stop('pool account cannot enter');

mkdirSync(dest, { recursive: true });
writeFileSync(join(dest, 'POSTS.json'), JSON.stringify({ posts: urls }, null, 2) + '\n');
writeFileSync(
  join(dest, 'report.json'),
  JSON.stringify({ bounty: 'boost-x-daily-20261223-2000', author, total: urls.length, urls }, null, 2) + '\n',
);
console.log(`boost-x: ${urls.length} post(s) from @${author}`);
