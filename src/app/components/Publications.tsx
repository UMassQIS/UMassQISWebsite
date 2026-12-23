import katex from 'katex';
import { ArrowRight, FileText } from 'lucide-react';
import { useLocation } from 'react-router';
import papers from '../../generated/publications.json';
import { toRelativePath } from '../site-paths';

type Paper = {
  id: string;
  title: string;
  authors: string[];
  journal?: string;
  doi?: string;
  published: string;
  abstract: string;
};

const byYear = new Map<string, Paper[]>();
for (const paper of papers) {
  const year = paper.published.slice(0, 4);
  if (!byYear.has(year)) byYear.set(year, []);
  byYear.get(year)!.push(paper);
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
});

// Only KaTeX's untrusted-mode MathML reaches the HTML sink. Feed text is
// escaped by React, including fallback text for unsupported expressions.
function mathText(text: string) {
  return text.split(/\$([^$]+)\$/g).map((part, i) => {
    if (i % 2 === 0) return part;
    try {
      const markup = katex.renderToString(part, {
        output: 'mathml', trust: false, strict: 'ignore', maxSize: 10,
      });
      return <span key={i} dangerouslySetInnerHTML={{ __html: markup }} />;
    } catch {
      return part;
    }
  });
}

function Publication({ paper }: { paper: Paper }) {
  const { id, title, published, authors, journal, doi, abstract } = paper;
  return (
    <article id={'arxiv-' + id} className="flex gap-5 border-b py-6 last:border-0">
      <FileText aria-hidden="true" className="mt-1 hidden shrink-0 text-primary sm:block" />
      <div className="min-w-0 grow">
        <div className="flex flex-col-reverse justify-between gap-2 sm:flex-row sm:gap-6">
          <h3 className="text-lg leading-snug sm:text-xl">
            <a href={'https://arxiv.org/abs/' + id}>{mathText(title)}</a>
          </h3>
          <time dateTime={published} className="mt-1 shrink-0 text-sm font-medium text-gray-600">
            {dateFormat.format(new Date(published))}
          </time>
        </div>
        <p className="mt-2 mb-1 text-gray-800">{authors.join(', ')}</p>
        <p className="mb-2 text-sm text-gray-600">
          {doi ? <a className="font-normal underline" href={'https://doi.org/' + doi}>{journal ?? 'DOI ' + doi}</a> : (journal ?? 'Preprint')}
        </p>
        <details className="py-0">
          <summary className="w-fit text-sm font-semibold text-primary hover:underline">Abstract</summary>
          <p className="mt-3 max-w-4xl text-gray-800">{mathText(abstract)}</p>
        </details>
      </div>
    </article>
  );
}

export function Publications({ teaser = true }: { teaser?: boolean }) {
  const { pathname } = useLocation();
  if (teaser) {
    return (
      <section aria-labelledby="recent-publications">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
          <h2 id="recent-publications" className="text-3xl md:text-4xl">Recent Publications</h2>
          <a className="flex items-center gap-2" href={toRelativePath(pathname, '/publications')}>
            View All Publications <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
        {papers.slice(0, 5).map(paper => <Publication key={paper.id} paper={paper} />)}
      </section>
    );
  }

  return (
    <section id="publications">
      <nav aria-label="Publication years" className="flex flex-wrap gap-4 text-primary">
        {[...byYear.keys()].map(year => <a key={year} href={'#year-' + year}>{year}</a>)}
      </nav>
      {[...byYear].map(([year, entries]) => (
        <section key={year} id={'year-' + year}>
          <div className="mt-8 flex items-center justify-between border-b-2 border-primary pb-2">
            <h2 className="text-3xl">{year}</h2>
            <a href="#publications" className="text-sm">Back to years ↑</a>
          </div>
          {entries.map(paper => <Publication key={paper.id} paper={paper} />)}
        </section>
      ))}
    </section>
  );
}
