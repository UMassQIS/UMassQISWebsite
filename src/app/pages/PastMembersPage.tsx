import { ContentPage } from '../components/ContentPage';
import { ResearchGroups } from '../components/ResearchGroups';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/past-members',
  title: 'Past Members',
  prerender: true,
} satisfies PageRouteDefinition;

export default function PastMembersPage() {
  return (
    <ContentPage
      title={route.title}
      description="Researchers who previously led groups at UMass Amherst. Some continue to serve as adjunct faculty."
    >
      <ResearchGroups past />
    </ContentPage>
  );
}
