import { useLocation } from 'react-router';
import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativePath } from '../site-paths';
import { route as seminars, Seminars } from './SeminarsPage';
import { route as workshops, Workshops } from './WorkshopsPage';

export const route = {
  path: '/events',
  title: 'Events',
  navLabel: 'Events',
  navOrder: 5,
  prerender: true,
} satisfies PageRouteDefinition;

export default function EventsPage() {
  const { pathname } = useLocation();

  return (
    <ContentPage
      title={route.title}
      description="Find seminar schedules and past workshops, schools, and conferences in quantum information science at UMass Amherst and partner institutions."
    >
      <section id="seminars" className="max-w-5xl">
        <h2 className="text-2xl sm:text-3xl">
          <a href={toRelativePath(pathname, seminars.path)}>{seminars.title}</a>
        </h2>
        <hr />
        <Seminars heading="h3" />
      </section>
      <section id="workshops" className="max-w-5xl pt-0">
        <h2 className="text-2xl sm:text-3xl">
          <a href={toRelativePath(pathname, workshops.path)}>{workshops.title}</a>
        </h2>
        <hr />
        <Workshops heading="h3" />
      </section>
    </ContentPage>
  );
}
