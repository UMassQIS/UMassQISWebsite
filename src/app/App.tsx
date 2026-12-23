import { BrowserRouter } from 'react-router';
import { AppRoutes } from './routes';

// Vite's development server serves every page through this router.
const { pathname, search, hash } = window.location;
if (!pathname.endsWith('/') && !pathname.endsWith('404.html')) {
  const directory = pathname.replace(/(\/index\.html)?$/, '/');
  history.replaceState(null, '', directory + search + hash);
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>;
}
