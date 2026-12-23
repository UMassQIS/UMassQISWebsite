import { ContentPage } from '../components/ContentPage';
import { Publications } from '../components/Publications';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/publications',
  title: 'Publications',
  navLabel: 'Publications',
  navOrder: 3,
  prerender: true,
} satisfies PageRouteDefinition;

export default function PublicationsPage() {
  return (
    <ContentPage
      title={route.title}
      description="Papers from the arXiv profiles of current and former QIS faculty, listed by first submission date. Each faculty member’s coverage includes the year before joining UMass and the year after leaving."
    >
      <Publications teaser={false} />
    </ContentPage>
  );
}
