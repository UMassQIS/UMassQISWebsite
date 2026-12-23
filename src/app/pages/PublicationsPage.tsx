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
    <ContentPage title={route.title} description="Publications by UMass QIS faculty, collected automatically from arXiv and listed by submission date.">
      <Publications teaser={false} />
    </ContentPage>
  );
}
