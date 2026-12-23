import { useLocation } from 'react-router';
import { toRelativeAssetPath } from '../site-paths';

const sponsors = [
  { name: 'Center for Quantum Networks', logo: 'cqn-logo-white.png', url: 'https://cqn-erc.org/' },
  { name: 'Co-design Center for Quantum Advantage', logo: 'c2qa-logo-blue.png', url: 'https://www.bnl.gov/quantumcenter/' },
  { name: 'National Science Foundation', logo: 'nsf-logo.png', url: 'https://www.nsf.gov/' },
  { name: 'DEVCOM Army Research Laboratory', logo: 'devcom-arl-logo.png', url: 'https://arl.devcom.army.mil/' },
  { name: 'DARPA', logo: 'darpa-logo.png', url: 'https://www.darpa.mil/' },
  { name: 'US Department of Energy', logo: 'doe-logo.png', url: 'https://www.energy.gov/' },
];

export function Sponsors() {
  const { pathname } = useLocation();

  return (
    <section aria-labelledby="sponsors-title" className="border-t">
      <h2 id="sponsors-title" className="mb-8 text-3xl md:text-4xl">Sponsors and Partners</h2>
      <div className="grid grid-cols-2 items-center gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {sponsors.map(({ name, logo, url }) => (
          <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="block p-1">
            <img
              src={toRelativeAssetPath(pathname, 'images/' + logo)}
              alt={name}
              className="h-20 w-full object-contain sm:h-24"
              loading="lazy"
            />
          </a>
        ))}
      </div>
    </section>
  );
}
