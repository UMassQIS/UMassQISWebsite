import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { AppRoutes, getDocumentTitle, prerenderRoutes } from './app/routes';

export { prerenderRoutes };
export { getDocumentTitle };

export function render(url: string) {
  return renderToString(
    <StaticRouter location={url}>
      <AppRoutes />
    </StaticRouter>,
  );
}
