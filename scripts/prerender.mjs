import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { getDocumentTitle, prerenderRoutes, render } from '../dist-ssr/entry-server.js';

const site = new URL(process.env.SITE_URL || 'https://www.umass.edu/quantum/');
if (!site.pathname.endsWith('/')) throw new Error('SITE_URL must end with /');
const template = await readFile('dist/index.html', 'utf8');
const description = 'Quantum information science research, teaching and events in computer science, engineering and physics at UMass Amherst.';
const image = new URL('images/logo-umass.png', site).href;

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function head(route) {
  const title = escape(getDocumentTitle(route));
  // A host can serve this file for a missing URL at any depth.
  if (route === '/404.html') {
    return `<base href="${escape(site.pathname)}"><title>${title}</title><meta name="robots" content="noindex">`;
  }
  const url = escape(pageURL(route));
  return `<title>${title}</title>
    <link rel="canonical" href="${url}">
    <meta name="description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${escape(image)}">
    <meta name="twitter:card" content="summary">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${escape(image)}">`;
}

function pageURL(route) {
  return new URL(route === '/' ? '' : route.slice(1) + '/', site).href;
}

async function writePage(route, html) {
  const output = route === '/404.html' ? '404.html' : join(route.slice(1), 'index.html');
  const file = join('dist', output);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
  console.log('Rendered', file);
}

async function prerender() {
  if (!prerenderRoutes.includes('/') || new Set(prerenderRoutes).size !== prerenderRoutes.length) {
    throw new Error('Missing homepage or duplicate routes');
  }
  for (const route of [...prerenderRoutes, '/404.html']) {
    if (route !== '/404.html' && route !== '/' && !/^(\/[a-z0-9_-]+)+$/.test(route)) {
      throw new Error('Invalid static route ' + route);
    }
    const depth = route === '/404.html' ? 0 : route.split('/').filter(Boolean).length;
    const prefix = depth ? '../'.repeat(depth) : './';
    // Rewrite only Vite's asset URLs, never paths or text inside the page.
    const html = template
      .replaceAll('="./', '="' + prefix)
      .replace(/<title>.*?<\/title>/, () => head(route))
      .replace('<div id="root"></div>', () => `<div id="root">${render(route)}</div>`);
    await writePage(route, html);
  }
  // The original Franklin paths are canonical. Retain links from the concept.
  for (const [path, destination] of [
    ['/work', '../hiring/'],
    ['/events/quantum-networking-workshop', '../../2025-quantumsavory-workshop/'],
  ]) {
    await writePage(path, `<!doctype html><html lang="en"><head><meta charset="utf-8">
      <title>Page moved</title><meta name="robots" content="noindex">
      <meta http-equiv="refresh" content="0;url=${destination}"></head>
      <body><a href="${destination}">Continue to the new page</a></body></html>`);
  }

  const urls = prerenderRoutes.map(route => `  <url><loc>${escape(pageURL(route))}</loc></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>\n`);
  await writeFile('dist/robots.txt', `User-agent: *\nDisallow:\nSitemap: ${new URL('sitemap.xml', site)}\n`);
}

await prerender();
await rm('dist-ssr', { recursive: true });
