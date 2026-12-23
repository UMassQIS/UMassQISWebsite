import { ContentPage } from '../components/ContentPage';
import { ResearchGroups } from '../components/ResearchGroups';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/about',
  title: 'About',
  navLabel: 'About',
  navOrder: 1,
  prerender: true,
} satisfies PageRouteDefinition;

export default function AboutPage() {
  return (
    <ContentPage
      title="About QIS"
      description="Work at UMass Amherst spans a wide range of activities, from theory of computation and networking to building the actual quantum hardware."
    >
      <ResearchGroups />
    </ContentPage>
  );
}
