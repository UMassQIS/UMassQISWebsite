import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { mergePublications, parseFeed, selectPublications } from '../scripts/publications.mjs';
import faculty from '../data/faculty.json' with { type: 'json' };

const atom = `<feed xmlns="http://www.w3.org/2005/Atom" xmlns:arxiv="http://arxiv.org/schemas/atom">
  <id>http://arxiv.org/a/test_a_1</id>
  <entry>
    <id>http://arxiv.org/abs/2501.12345v2</id>
    <published>2025-01-08T22:00:00-05:00</published>
    <updated>2026-01-01T00:00:00Z</updated>
    <title>Photons &amp;
      networks</title>
    <author><name>Author One</name></author>
    <author><name>Author Two</name></author>
    <summary>Short abstract.</summary>
    <arxiv:journal_ref>Journal 42</arxiv:journal_ref>
    <link title="doi" href="http://dx.doi.org/10.1234/test"/>
  </entry>
</feed>`;

test('parses the original publication date, names, versionless ID and DOI link', () => {
  assert.deepEqual(parseFeed(atom, 'test_a_1'), [{
    id: '2501.12345', feedIds: ['test_a_1'], title: 'Photons & networks', authors: ['Author One', 'Author Two'],
    published: '2025-01-08', abstract: 'Short abstract.', journal: 'Journal 42', doi: '10.1234/test',
  }]);
});

test('a DOI can exist without a journal reference and a paper can have a single author', () => {
  const xml = atom.replace(/<arxiv:journal_ref>.*<\/arxiv:journal_ref>/, '<arxiv:doi>10.1234/paper</arxiv:doi>')
    .replace('<author><name>Author Two</name></author>', '')
    .replace(/<link .*\/>/, '');
  const [item] = parseFeed(xml, 'test_a_1');
  assert.deepEqual(item.authors, ['Author One']);
  assert.equal(item.doi, '10.1234/paper');
  assert.equal(item.journal, undefined);
});

test('rejects wrong feeds, invalid records, and malformed XML before merging', () => {
  assert.throws(() => parseFeed(atom, 'unknown'), /Expected a nonempty arXiv feed/);
  for (const xml of [
    '<feed><id>http://arxiv.org/a/test_a_1</id></feed>',
    atom.replace('</entry>', ''),
    atom.replace('2501.12345v2', 'missing'),
    atom.replace('2025-01-08', '2025-02-30'),
    atom.replace('Short abstract.', ''),
    atom.replace('10.1234/test', 'broken'),
  ]) assert.throws(() => parseFeed(xml, 'test_a_1'));
});

test('deduplicates revisions and coauthors, preserving archive entries when feeds are incomplete', () => {
  const [paper] = parseFeed(atom, 'test_a_1');
  const [updated] = parseFeed(atom.replace('v2', 'v3').replace('Short', 'Updated').replace(/<link .*\/>/, ''), 'test_a_1');
  const older = { ...paper, id: 'quant-ph/0301001', published: '2003-01-08' };
  const saved = [paper, older];
  assert.deepEqual(mergePublications(saved, []), saved);
  assert.deepEqual(mergePublications(saved, [updated, updated]), [
    { ...paper, abstract: 'Updated abstract.' }, older,
  ]);
  assert.throws(() => mergePublications([], []), /Empty publication archive/);
});

test('the offline snapshot is valid, deduplicated, and newest first', async () => {
  const saved = JSON.parse(await readFile(new URL('../data/publications.json', import.meta.url), 'utf8'));
  assert.deepEqual(mergePublications(saved, []), saved);
});

test('faculty IDs and author feeds are unique and appointments have valid years', () => {
  for (const key of ['id', 'arxivId']) {
    assert.equal(new Set(faculty.map(person => person[key])).size, faculty.length);
  }
  for (const person of faculty) {
    assert.match(person.id, /^[a-z0-9-]+$/);
    assert.match(person.arxivId, /^[a-z0-9_]+$/);
    assert.ok(Number.isInteger(person.startYear) && person.startYear >= 1800);
    assert.ok(person.endYear === null || (Number.isInteger(person.endYear) && person.endYear >= person.startYear));
    assert.ok(Array.isArray(person.adjunctAppointments));
    for (const term of person.adjunctAppointments) {
      assert.ok(term.department);
      assert.notEqual('startYear' in term, 'confirmedYear' in term);
      const firstYear = term.startYear ?? term.confirmedYear;
      assert.ok(Number.isInteger(firstYear) && firstYear >= 1800);
      assert.ok(term.endYear === null || (Number.isInteger(term.endYear) && term.endYear >= firstYear));
    }
    assert.ok(person.name && person.department && person.portrait && person.group.name && person.group.description);
    assert.match(person.group.url, /^https:\/\//);
  }
});

test('adjunct appointments extend coverage on either side without filling gaps or repeating papers', () => {
  const [paper] = parseFeed(atom, 'test_a_1');
  const member = {
    name: 'Author One', arxivId: 'test_a_1', startYear: 2017, endYear: 2020,
    adjunctAppointments: [
      { startYear: 2015, endYear: 2017 },
      { confirmedYear: 2024, endYear: null },
    ],
  };
  const years = [2013, 2014, 2016, 2017, 2021, 2022, 2023, 2025, 2030];
  const papers = years.map(year => ({ ...paper, id: String(year), published: `${year}-01-01` }));
  const result = selectPublications(papers, [member]);
  assert.deepEqual(result.map(p => Number(p.id)), [2014, 2016, 2017, 2021, 2023, 2025, 2030]);
});

test('first posting year determines eligibility, including the full year on each side', () => {
  const [paper] = parseFeed(atom, 'test_a_1');
  const member = { name: 'A. One', arxivId: 'test_a_1', startYear: 2022, endYear: 2024 };
  const dates = ['2020-12-31', '2021-01-01', '2023-04-15', '2025-12-31', '2026-01-01'];
  const papers = dates.map(published => ({ ...paper, published }));
  assert.deepEqual(selectPublications(papers, [member]), papers.slice(1, 4));
  assert.deepEqual(selectPublications(papers, [{ ...member, endYear: null }]), papers.slice(1));
  // The Atom sample was updated in 2026, but originally posted in 2025.
  assert.deepEqual(selectPublications([paper], [member]), [paper]);
});

test('deduplication preserves the eligible coauthor even when their feed is only in the snapshot', () => {
  const first = parseFeed(atom, 'test_a_1');
  const second = parseFeed(atom.replace('test_a_1', 'test_b_1').replace('v2', 'v4'), 'test_b_1');
  const members = [
    { name: 'A. One', arxivId: 'test_a_1', startYear: 2018, endYear: 2022 },
    { name: 'B. Two', arxivId: 'test_b_1', startYear: 2026, endYear: null },
  ];
  assert.deepEqual(selectPublications(first, members), []);
  for (const [saved, fresh] of [[first, second], [second, first]]) {
    const result = selectPublications(mergePublications(saved, fresh), members);
    assert.equal(result.length, 1);
    assert.deepEqual(result[0].feedIds, ['test_a_1', 'test_b_1']);
  }
});

test('a full-name coauthor can qualify a paper even if just the other author lists it', () => {
  const [paper] = parseFeed(atom, 'test_a_1');
  const member = { name: 'Author Two', arxivId: 'test_b_1', startYear: 2025, endYear: null };
  assert.deepEqual(selectPublications([paper], [member]), [paper]);
  assert.deepEqual(selectPublications([paper], [{ ...member, name: 'Other Two' }]), []);
});
