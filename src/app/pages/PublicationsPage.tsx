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
      description="Papers from the arXiv profiles of current and former QIS faculty, listed by first submission date. Coverage includes regular and adjunct appointments at UMass, plus the calendar year before and after each appointment."
    >
      <Publications teaser={false} />
    </ContentPage>
  );
}
