import { readFileSync, readdirSync, statSync } from 'node:fs';
import { posix } from 'node:path';
import { parse } from 'parse5';
import faculty from '../data/faculty.json' with { type: 'json' };
import { selectPublications } from './publications.mjs';

const dist = 'dist/';
const site = new URL(process.env.SITE_URL || 'https://www.umass.edu/quantum/');
const papers = JSON.parse(readFileSync('src/generated/publications.json', 'utf8'));
const routes = [
  '', 'about/', 'past-members/', 'publications/', 'curriculum/', 'events/', 'seminars/', 'workshops/',
  '2024-qist-workshop/', '2025-quantumsavory-workshop/', 'hiring/', 'visit/',
];
const redirects = new Map([
  ['work/index.html', 'hiring/'],
  ['events/quantum-networking-workshop/index.html', '2025-quantumsavory-workshop/'],
]);

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}

const attr = (node, key) => node.attrs.find(a => a.name === key)?.value;
const text = node => node.value ?? (node.childNodes ?? []).map(text).join('');

const files = new Set();
for (const path of readdirSync(dist, { recursive: true })) {
  const stat = statSync(dist + path);
  if (!stat.isFile()) continue;
  check(stat.size || path === '.nojekyll', `Empty dist/${path}`);
  files.add(path.replaceAll('\\', '/'));
}
for (const file of [...routes.map(r => r + 'index.html'), ...redirects.keys(), '404.html', 'sitemap.xml', 'robots.txt']) {
  check(files.has(file), `Missing dist/${file}`);
}
check(!files.has('people/index.html'), 'People has been consolidated into About');

function checkPublications(articles) {
  check(selectPublications(papers, faculty).length === papers.length, 'Paper outside faculty appointment years');
  check(papers.length && articles.length === papers.length, `Expected ${papers.length} papers, found ${articles.length}`);
  const byId = new Map(articles.map(article => [attr(article, 'id'), article]));
  for (const { id, doi } of papers) {
    const article = byId.get('arxiv-' + id);
    check(article, `Missing publication ${id}`);
    const nodes = [...elements(article)];
    const links = new Set(nodes.filter(n => n.tagName === 'a').map(n => attr(n, 'href')));
    const details = nodes.find(n => n.tagName === 'details');
    check(links.has(`https://arxiv.org/abs/${id}`), `Missing arXiv link for ${id}`);
    check(!doi || links.has(`https://doi.org/${doi}`), `Missing DOI for ${id}`);
    check(details?.childNodes.some(n => n.tagName === 'p' && text(n).trim()), `Missing abstract for ${id}`);
  }
}

// Collect every ID before resolving links, including cross-page fragments.
const ids = new Map();
const references = [];
for (const file of files) {
  if (file.endsWith('.css')) {
    for (const match of readFileSync(dist + file, 'utf8').matchAll(/url\(\s*["']?([^"'\s)]+)/g)) {
      references.push([file, match[1], new URL(file, site)]);
    }
  }
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(dist + file, 'utf8');
  check(!/\b(?:lorem ipsum|placeholder summary|example\.(?:org|com|net))\b/i.test(html), `${file}: placeholder content`);
  const nodes = [...elements(parse(html))];
  const tags = name => nodes.filter(n => n.tagName === name);
  const meta = new Map(tags('meta').map(n => [attr(n, 'property') ?? attr(n, 'name'), attr(n, 'content')]));
  const basePath = tags('base').map(n => attr(n, 'href'))[0];
  if (file === '404.html') check(basePath === site.pathname, '404.html: missing site base');
  const base = new URL(basePath ?? file, site);
  const redirect = redirects.get(file);
  if (redirect) {
    const refresh = tags('meta').find(n => attr(n, 'http-equiv')?.toLowerCase() === 'refresh');
    const target = refresh && attr(refresh, 'content')?.match(/^0\s*;\s*url=(.+)$/i)?.[1];
    const expected = new URL(redirect, site).href;
    check(target && new URL(target, base).href === expected, `${file}: incorrect redirect`);
    check(tags('a').some(a => new URL(attr(a, 'href'), base).href === expected), `${file}: missing redirect link`);
  } else {
    for (const name of ['title', 'h1', 'main']) {
      const matches = tags(name);
      check(matches.length === 1 && text(matches[0]).trim(), `${file}: expected one populated <${name}>`);
    }
    if (file !== '404.html') {
      for (const key of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) {
        check(meta.get(key)?.trim(), `${file}: missing ${key}`);
      }
      check(meta.get('og:url') === new URL(file.replace(/index\.html$/, ''), site).href, `${file}: incorrect og:url`);
      references.push([file, meta.get('og:image'), base]);
    }
  }
  if (file === 'publications/index.html') checkPublications(tags('article'));
  const pastURL = new URL('past-members/', site).href;
  const linksToPast = n => n.tagName === 'a' && new URL(attr(n, 'href'), base).href === pastURL;
  for (const nav of tags('nav')) {
    check(![...elements(nav)].some(linksToPast), `${file}: Past Members belongs outside navigation`);
  }
  if (file === 'about/index.html') check(tags('a').some(linksToPast), 'About must link to Past Members');
  if (file === 'about/index.html' || file === 'past-members/index.html') {
    const past = file === 'past-members/index.html';
    const articles = tags('article');
    for (const { id, name, startYear, endYear, adjunctAppointments } of faculty) {
      const former = endYear !== null && endYear <= new Date().getFullYear();
      const card = articles.find(n => attr(n, 'id') === id);
      check(Boolean(card) === (former === past), `${file}: incorrect membership for ${name}`);
      if (card) {
        const years = `${startYear}–${former ? endYear : 'present'}`;
        check(text(card).includes(name) && text(card).includes(years), `${file}: missing ${name} or ${years}`);
        for (const term of adjunctAppointments) {
          const role = `adjunct in ${term.department}`;
          const dates = term.startYear ? `${term.startYear}–${term.endYear ?? 'present'}` : '';
          check(text(card).toLowerCase().includes(role.toLowerCase()) && text(card).includes(dates),
            `${file}: missing ${role} ${dates} for ${name}`);
        }
      }
    }
  }
  const anchors = new Set();
  ids.set(file, anchors);
  for (const node of nodes) {
    const id = attr(node, 'id');
    if (id !== undefined) {
      check(id && !anchors.has(id), `${file}: duplicate or empty id "${id}"`);
      anchors.add(id);
    }
    if (node.tagName === 'img') check(attr(node, 'src') && attr(node, 'alt') !== undefined, `${file}: incomplete image`);
    for (const { name, value } of node.attrs) {
      if (name === 'src' || name === 'href') references.push([file, value, base]);
      if (name === 'srcset') {
        for (const image of value.split(',')) references.push([file, image.trim().split(/\s+/)[0], base]);
      }
    }
  }
}

for (const [file, value, base] of references) {
  check(value.trim() && value !== '#', `${file}: empty target`);
  const url = new URL(value, base);
  // Fully qualified campus-wide links like https://www.umass.edu/give are external.
  if (url.origin !== site.origin || (/^https?:/i.test(value) && !url.pathname.startsWith(site.pathname))) continue;
  check(url.pathname.startsWith(site.pathname), `${file}: ${value} leaves ${site.pathname}`);
  const path = decodeURIComponent(url.pathname.slice(site.pathname.length));
  const target = files.has(path) ? path : posix.join(path, 'index.html');
  check(files.has(target), `${file}: broken link or asset "${value}"`);
  if (url.hash && ids.has(target)) {
    check(ids.get(target).has(decodeURIComponent(url.hash.slice(1))), `${file}: missing anchor in "${value}"`);
  }
}

console.log(`Verified ${files.size} files, ${ids.size} HTML documents and ${papers.length} publications.`);
