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
      description="Former faculty members of the quantum information science community at UMass Amherst."
    >
      <ResearchGroups past />
    </ContentPage>
  );
}
