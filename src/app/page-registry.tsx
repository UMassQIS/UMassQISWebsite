import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import type { PageRouteDefinition } from './page-metadata';

export type RouteTitleHandle = {
  title?: string;
};

export type AppRouteObject = RouteObject & {
  handle?: RouteTitleHandle;
};

type PageModule = {
  default: ComponentType;
  route: PageRouteDefinition;
};

type PageEntry = PageRouteDefinition & {
  Component: ComponentType;
};

const pageModules = import.meta.glob('./pages/*Page.tsx', { eager: true }) as Record<string, Partial<PageModule>>;

function getPageEntries() {
  return Object.entries(pageModules).map(([modulePath, moduleExports]) => {
    if (typeof moduleExports.default !== 'function') {
      throw new Error(`Expected ${modulePath} to export a default React component.`);
    }

    if (!moduleExports.route?.path) {
      throw new Error(`Expected ${modulePath} to export route metadata with a path.`);
    }

    return {
      ...moduleExports.route,
      Component: moduleExports.default,
    } satisfies PageEntry;
  });
}

const pageEntries = getPageEntries();

function byNavOrder(left: PageEntry, right: PageEntry) {
  const leftOrder = left.navOrder ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = right.navOrder ?? Number.MAX_SAFE_INTEGER;

  if (leftOrder !== rightOrder) {
    return leftOrder - rightOrder;
  }

  return left.path.localeCompare(right.path);
}

export const routeObjects: AppRouteObject[] = pageEntries.map(({ Component, path, title }) => ({
  path,
  element: <Component />,
  handle: title ? { title } : undefined,
}));

export const navigationItems = pageEntries
  .filter((page) => page.navLabel)
  .sort(byNavOrder)
  .map((page) => ({
    label: page.navLabel!,
    path: page.path,
  }));

export const prerenderRoutes = pageEntries
  .filter((page) => page.prerender)
  .map((page) => page.path);
