import { useEffect } from 'react';
import { matchRoutes, useLocation, useRoutes } from 'react-router';
import { routeObjects } from './page-registry';

export { prerenderRoutes } from './page-registry';

const siteTitle = 'Quantum Information Science at UMass Amherst';

export function getDocumentTitle(pathname: string) {
  const match = matchRoutes(routeObjects, pathname)?.at(-1);
  const title = match?.route.handle?.title;
  return title ? `${title} | ${siteTitle}` : siteTitle;
}

export function AppRoutes() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getDocumentTitle(pathname);
  }, [pathname]);

  return useRoutes(routeObjects);
}
