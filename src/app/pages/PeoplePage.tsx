import { useLocation } from 'react-router';
import { ContentPage } from '../components/ContentPage';
import { faculty } from '../faculty';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativeAssetPath, toRelativePath } from '../site-paths';

export const route = {
  path: '/people',
  title: 'People',
  navLabel: 'People',
  navOrder: 2,
  prerender: true,
} satisfies PageRouteDefinition;

export default function PeoplePage() {
  const { pathname } = useLocation();

  return (
    <ContentPage
      title="People"
      description="Meet the faculty working in quantum information science across computer science, engineering and physics at UMass Amherst."
    >
      <section aria-labelledby="faculty-title">
        <h2 id="faculty-title" className="mb-8 text-3xl md:text-4xl">Faculty Directory</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {faculty.map(({ id, name, department, group, url, portrait }) => (
            <article key={id} className="border">
              <img
                src={toRelativeAssetPath(pathname, portrait)}
                alt={name}
                loading="lazy"
                className="aspect-square w-full object-cover object-top"
              />
              <div className="p-6">
                <h3 className="text-xl font-bold">
                  <a href={url} className="hover:underline">{name}</a>
                </h3>
                <p className="mb-4 text-sm text-gray-600">{department}</p>
                <a
                  href={toRelativePath(pathname, '/about#' + id)}
                  className="text-sm font-medium underline underline-offset-4"
                >
                  {group}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </ContentPage>
  );
}
