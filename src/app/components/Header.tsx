import { Menu, X } from 'lucide-react';
import { useLocation } from 'react-router';
import { navigationItems } from '../page-registry';
import { toRelativePath } from '../site-paths';

export function Header({ transparent = false }: { transparent?: boolean }) {
  const { pathname } = useLocation();
  const links = navigationItems.map(({ label, path }) => (
    <a key={path} href={toRelativePath(pathname, path)}
      aria-current={pathname.replace(/\/$/, '') === path ? 'page' : undefined}
      className="block py-3 hover:underline underline-offset-8 aria-[current]:underline"
    >
      {label}
    </a>
  ));

  return (
    <header className={transparent ? 'absolute inset-x-0 top-0 z-40 text-white' : 'border-b text-primary'}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <a href={toRelativePath(pathname, '/')} className="text-xl leading-tight text-inherit font-black sm:text-3xl lg:text-2xl xl:text-3xl">
          Quantum Information Science
        </a>
        <nav aria-label="QIS" className="hidden lg:flex items-center gap-5 xl:gap-8 text-sm xl:text-base">
          {links}
        </nav>
        <details data-menu="" className="menu group relative lg:hidden">
          <summary aria-label="QIS navigation menu">
            <Menu className="group-open:hidden" /><X className="hidden group-open:block" />
          </summary>
          <nav aria-label="QIS mobile">
            <a className="block py-3" href={toRelativePath(pathname, '/')}>Home</a>
            {links}
          </nav>
        </details>
      </div>
    </header>
  );
}
