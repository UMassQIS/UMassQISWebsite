import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { mergePublications, parseFeed } from '../scripts/publications.mjs';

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
    id: '2501.12345', title: 'Photons & networks', authors: ['Author One', 'Author Two'],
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
