import { useLocation } from 'react-router';
import { toRelativeAssetPath } from '../site-paths';

const year = new Date().getFullYear();

export function Footer() {
  const { pathname } = useLocation();
  return (
    <footer className="bg-primary text-white py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center gap-6">
        <a href="https://www.umass.edu/">
          <img width="74" height="74" src={toRelativeAssetPath(pathname, 'images/logo-umass-transparent.svg')}
            alt="UMass Amherst" />
        </a>
        <div>
          <p className="mb-3">© {year} <a href="https://www.umass.edu/">University of Massachusetts Amherst</a></p>
          <nav aria-label="University policies" className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            <a href="https://www.umass.edu/gateway/site-policies">Site policies</a>
            <a href="https://www.umass.edu/it/information-privacy-policy">Privacy</a>
            <a href="https://www.umass.edu/policy/affirmative-action-non-discrimination-and-title-ix-non-discrimination-policy">Non-discrimination notice</a>
            <a href="https://www.umass.edu/accessibility/">Accessibility</a>
            <a href="https://www.umass.edu/policy/acceptable-use-information-technology-resources">Terms of use</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
