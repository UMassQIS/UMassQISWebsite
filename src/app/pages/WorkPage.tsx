import { useLocation } from 'react-router';
import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativePath } from '../site-paths';

export const route = {
  path: '/hiring',
  title: 'Hiring',
  navLabel: 'Hiring',
  navOrder: 6,
  prerender: true,
} satisfies PageRouteDefinition;

export default function WorkPage() {
  const { pathname } = useLocation();

  return (
    <ContentPage title={route.title} description="We are hiring!">
      <section className="max-w-5xl [&_h2]:mb-3 [&_h2]:text-2xl">
        <h2>Graduate study</h2>
        <p>
          Apply each fall through the{' '}
          <a href="https://www.umass.edu/graduate/apply">UMass graduate school application portal</a>.
          Indicate which faculty members you would like to work with.
        </p>
        <h2>Postdoctoral positions</h2>
        <p>
          Contact <a href={toRelativePath(pathname, '/about#research-groups')}>faculty members</a> directly
          to ask about openings.
        </p>
        <h2>Undergraduate research</h2>
        <p>
          We offer independent study, research experiences, and summer of code programs
          aimed primarily at undergraduates.
        </p>
      </section>
    </ContentPage>
  );
}
