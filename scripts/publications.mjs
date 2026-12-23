import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { XMLParser } from 'fast-xml-parser';
import faculty from '../data/faculty.json' with { type: 'json' };

const snapshot = new URL('../data/publications.json', import.meta.url);
const generated = new URL('../src/generated/publications.json', import.meta.url);
const parser = new XMLParser({
  removeNSPrefix: true,
  ignoreAttributes: false,
  parseTagValue: false,
  isArray: name => ['entry', 'author', 'link'].includes(name),
});

function text(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Missing text in arXiv record');
  return value.trim().replace(/\s+/g, ' ');
}

function validate(paper) {
  // Both modern numeric IDs and older category/number identifiers are valid.
  if (!/^(?:\d{4}\.\d{4,5}|[a-z-]+(?:\.[A-Z]{2})?\/\d{7})$/.test(paper.id)) {
    throw new Error(`Invalid arXiv identifier: ${paper.id}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paper.published) || !Number.isFinite(Date.parse(paper.published))
    || new Date(paper.published).toISOString().slice(0, 10) !== paper.published) {
    throw new Error(`Invalid publication date for ${paper.id}`);
  }
  if (!Array.isArray(paper.authors) || !paper.authors.length) {
    throw new Error(`Missing authors for ${paper.id}`);
  }
  if (!Array.isArray(paper.feedIds) || !paper.feedIds.length) {
    throw new Error(`Missing source feeds for ${paper.id}`);
  }
  text(paper.title);
  text(paper.abstract);
  paper.authors.forEach(text);
  if (paper.journal !== undefined) text(paper.journal);
  if (paper.doi !== undefined && !/^10\.\d{4,9}\/\S+$/.test(paper.doi)) {
    throw new Error(`Invalid DOI for ${paper.id}`);
  }
  return paper;
}

export function parseFeed(xml, author) {
  const { feed } = parser.parse(xml, true);
  if (feed?.id?.replace(/^http:/, 'https:') !== `https://arxiv.org/a/${author}` || !feed.entry?.length) {
    throw new Error(`Expected a nonempty arXiv feed for ${author}`);
  }
  return feed.entry.map(entry => {
    const id = text(entry.id).replace(/^https?:\/\/arxiv\.org\/abs\//, '').replace(/v\d+$/, '');
    const doiLink = entry.link?.find(link => link['@_title'] === 'doi')?.['@_href'];
    const doi = (entry.doi || doiLink)?.replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '');
    return validate({
      id,
      feedIds: [author],
      title: text(entry.title),
      authors: entry.author?.map(author => text(author.name)),
      // Preserve the date shown by arXiv, even when UTC falls on the next day.
      published: text(entry.published).split('T')[0],
      abstract: text(entry.summary),
      ...(entry.journal_ref && { journal: text(entry.journal_ref) }),
      ...(doi && { doi }),
    });
  });
}

// A feed can omit historical entries. Overlay it on the snapshot so neither
// missing papers nor temporary gaps in journal metadata erase the archive.
export function mergePublications(saved, fresh) {
  const papers = new Map();
  for (const paper of [...saved, ...fresh]) {
    validate(paper);
    const previous = papers.get(paper.id);
    const feedIds = [...new Set([...(previous?.feedIds ?? []), ...paper.feedIds])].sort();
    papers.set(paper.id, { ...previous, ...paper, feedIds });
  }
  if (!papers.size) throw new Error('Empty publication archive');
  return [...papers.values()].sort((a, b) =>
    b.published.localeCompare(a.published) || b.id.localeCompare(a.id));
}

function fullName(name) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

// A directory may confirm an active adjunct role without giving its start date.
// Check each term separately so gaps between appointments stay out of scope.
function coversYear({ startYear, confirmedYear, endYear }, year) {
  return year >= (startYear ?? confirmedYear) - 1 && (endYear == null || year <= endYear + 1);
}

// A shared paper can be absent from one coauthor's feed. Keep every source
// ID for initials and name variants, and recognize full names on other feeds.
export function selectPublications(papers, members) {
  return papers.filter(paper => {
    const year = Number(paper.published.slice(0, 4));
    const names = new Set(paper.authors.map(fullName));
    return members.some(member =>
      (paper.feedIds.includes(member.arxivId) || names.has(fullName(member.name)))
      && (coversYear(member, year) || member.adjunctAppointments?.some(term => coversYear(term, year))));
  });
}

async function fetchFeed(author) {
  const response = await fetch(`https://arxiv.org/a/${author}.atom`, {
    headers: { 'User-Agent': 'UMass-QIS-publications/1.0 (+https://www.umass.edu/quantum/)' },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseFeed(await response.text(), author);
}

async function writeJSON(url, papers) {
  const temp = new URL(`${url.href}.${process.pid}.tmp`);
  await mkdir(new URL('.', url), { recursive: true });
  await writeFile(temp, JSON.stringify(papers, null, 2) + '\n');
  await rename(temp, url);
}

async function main() {
  const { values } = parseArgs({ options: {
    offline: { type: 'boolean' },
    'if-missing': { type: 'boolean' },
    strict: { type: 'boolean' },
    'update-snapshot': { type: 'boolean' },
  } });
  const update = values['update-snapshot'];
  const strict = update || values.strict;
  if (strict && values.offline) throw new Error('Strict refresh requires network access');

  if (values['if-missing'] && existsSync(generated)) return;

  const saved = JSON.parse(await readFile(snapshot, 'utf8'));
  const fresh = [];
  if (!values.offline) {
    for (const [index, { arxivId: author }] of faculty.entries()) {
      if (index) await delay(3000);
      try {
        const entries = await fetchFeed(author);
        fresh.push(...entries);
        console.log(`arXiv ${author}: ${entries.length} publications`);
      } catch (error) {
        if (strict) throw new Error(`Failed to refresh ${author}`, { cause: error });
        console.warn(`arXiv ${author}: ${error.message}. Keeping the saved records.`);
      }
    }
  }
  const papers = selectPublications(mergePublications(saved, fresh), faculty);
  if (!papers.length) throw new Error('No publications matched the faculty appointment years');
  await writeJSON(generated, papers);
  if (update) await writeJSON(snapshot, papers);
  console.log(`${papers.length} unique publications (${fresh.length} feed entries, ${saved.length} saved).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
