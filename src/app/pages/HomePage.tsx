import { ArrowRight } from 'lucide-react';
import { useLocation } from 'react-router';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Publications } from '../components/Publications';
import { Sponsors } from '../components/Sponsors';
import { Footer } from '../components/Footer';
import { UMassHeader } from '../components/UMassHeader';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativePath } from '../site-paths';

export const route = {
  path: '/',
  prerender: true,
} satisfies PageRouteDefinition;

export default function HomePage() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <UMassHeader />
      <div className="relative">
        <Header transparent />
        <Hero>
          <h1>Quantum Information Science at UMass Amherst</h1>
          <p>
            Our researchers in computer science, engineering and physics work on
            quantum information science, from the theory of computation and
            networking to the design and construction of quantum hardware.
          </p>
          <div className="flex flex-col gap-3 min-[26rem]:flex-row sm:gap-4">
            <a className="hero-link" href={toRelativePath(pathname, '/about#research-groups')}>
              Explore Research <ArrowRight aria-hidden="true" />
            </a>
            <a className="hero-link" href={toRelativePath(pathname, '/publications')}>
              View Publications <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </Hero>
      </div>
      <main>
        <Publications />
        <Sponsors />
      </main>
      <Footer />
    </div>
  );
}
