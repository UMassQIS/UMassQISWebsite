import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLocation } from 'react-router';
import faculty from '../../../data/faculty.json';
import { toRelativeAssetPath, toRelativePath } from '../site-paths';

const currentYear = new Date().getFullYear();

type AdjunctAppointment = {
  department: string;
  startYear?: number;
  confirmedYear?: number;
  endYear: number | null;
};

function renderAdjunct({ department, startYear, confirmedYear, endYear }: AdjunctAppointment) {
  const dates = startYear ? ` · ${startYear}–${endYear ?? 'present'}` : endYear ? ` · through ${endYear}` : '';
  return (
    <div key={department + (startYear ?? confirmedYear)} className="text-sm text-gray-600">
      {dates ? 'Adjunct' : 'Current adjunct'} in {department}{dates}
    </div>
  );
}

export function ResearchGroups({ past = false }: { past?: boolean }) {
  const { pathname } = useLocation();
  const members = faculty.filter(({ endYear }) =>
    past === (endYear !== null && endYear <= currentYear));

  return (
    <section id="research-groups" aria-labelledby="research-title">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="research-title" className="text-3xl md:text-4xl">
          {past ? 'Research at UMass' : 'Research Groups'}
        </h2>
        {past ? (
          <a className="flex items-center gap-2" href={toRelativePath(pathname, '/about#research-groups')}>
            <ArrowLeft size={18} aria-hidden="true" /> Current Research Groups
          </a>
        ) : (
          <a className="flex items-center gap-2" href={toRelativePath(pathname, '/past-members')}>
            Past Members <ArrowRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {members.map(({ id, name, department, group, portrait, startYear, endYear, adjunctAppointments }) => (
          <article key={id} id={id} className="flex flex-col border scroll-mt-6 gap-5 p-5 sm:p-7">
            <h3 className="text-xl leading-snug font-semibold sm:text-2xl">{group.name}</h3>
            <div className="flex items-center gap-4">
              <img
                src={toRelativeAssetPath(pathname, portrait)}
                alt=""
                width={64}
                height={64}
                loading="lazy"
                className="size-16 shrink-0 rounded-full object-cover object-top"
              />
              <div>
                <a href={group.url} className="hover:underline">{name}</a>
                <div className="text-sm text-gray-600">{department} · {startYear}–{past ? endYear : 'present'}</div>
                {adjunctAppointments.map(renderAdjunct)}
              </div>
            </div>
            <p className="mb-0 text-gray-800">{group.description}</p>
            {group.relatedLink && <a href={group.relatedLink.url}>{group.relatedLink.label}</a>}
          </article>
        ))}
      </div>
    </section>
  );
}
