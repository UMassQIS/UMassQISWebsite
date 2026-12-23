import { useLocation } from 'react-router';
import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativePath } from '../site-paths';

export const route = {
  path: '*',
  title: 'Page Not Found',
} satisfies PageRouteDefinition;

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <ContentPage title="404 · Page not found">
      <section>
        <p>The requested page could not be found.</p>
        <a href={toRelativePath(pathname, '/')}>Return to the QIS homepage</a>
      </section>
    </ContentPage>
  );
}
