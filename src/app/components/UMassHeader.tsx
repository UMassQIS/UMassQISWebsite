import { ChevronDown, Search } from 'lucide-react';
import { useLocation } from 'react-router';
import { toRelativeAssetPath } from '../site-paths';

const links = [
  ['Visit', 'https://www.umass.edu/admissions/undergraduate-admissions/visit'],
  ['Apply', 'https://www.umass.edu/admissions'],
  ['Give', 'https://www.umass.edu/give'],
  ['Search', 'https://www.umass.edu/search'],
].map(([label, href]) => (
  <a key={label} href={href} className="flex items-center gap-1 py-3 hover:underline underline-offset-4">
    {label === 'Search' && <Search size={15} aria-hidden="true" />}{label}
  </a>
));

export function UMassHeader() {
  const { pathname } = useLocation();
  return (
    <div className="relative z-50 bg-primary text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="https://www.umass.edu/">
          <picture>
            <source media="(min-width: 640px)" srcSet={toRelativeAssetPath(pathname, 'images/UMassAmherst_longform-reversed.svg')} />
            <img src={toRelativeAssetPath(pathname, 'images/UMassAmherst_shortform-reversed.svg')}
              alt="University of Massachusetts Amherst" className="h-5 sm:h-6" />
          </picture>
        </a>
        <nav aria-label="UMass" className="hidden md:flex gap-6 py-1 text-sm">{links}</nav>
        <details data-menu="" className="menu group relative md:hidden">
          <summary aria-label="UMass global links menu" className="text-sm font-semibold">
            UMass <ChevronDown size={16} className="group-open:rotate-180" />
          </summary>
          <nav aria-label="UMass mobile">{links}</nav>
        </details>
      </div>
    </div>
  );
}
