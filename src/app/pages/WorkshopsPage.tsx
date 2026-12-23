import { useLocation } from 'react-router';
import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';
import { toRelativePath } from '../site-paths';

export const route = {
  path: '/workshops',
  title: 'Workshops, Schools, and Conferences',
  prerender: true,
} satisfies PageRouteDefinition;

export function Workshops({ heading: Heading = 'h2' }: { heading?: 'h2' | 'h3' }) {
  const { pathname } = useLocation();

  return (
    <div className="divide-y [&_article]:py-8 [&_article:first-child]:pt-0 [&_p]:mb-3">
      <article>
        <Heading className="mb-3 text-2xl normal-case">
          <a href={toRelativePath(pathname, '/2025-quantumsavory-workshop')}>
            June 2025: Quantum Networking Workshop: Modeling, Applications, Design
          </a>
        </Heading>
        <p>
          A two-day workshop on the many layers of the quantum networking technology
          stack, aimed at shaping the next year of collaboration between UMass, Yale,
          Argonne National Laboratory, and colleagues within the Center for Quantum Networks.
        </p>
        <p>
          The workshop also brought together the external advisors for the{' '}
          <a href="https://github.com/QuantumSavory/QuantumSavory.jl/">QuantumSavory</a>{' '}
          modeling toolkit for the first time.
        </p>
      </article>
      <article>
        <Heading className="mb-3 text-2xl normal-case">
          <a href="https://qnumerics.org">
            August 2024: Summer School on Numerical Methods in Quantum Information Science
          </a>
        </Heading>
        <p>Boston, August 12–18, 2024. Organized by Stefan Krastanov.</p>
        <p>
          The school covered software engineering practices and high-performance
          modeling techniques for quantum hardware and error correction, including
          state vector master equations, tensor networks, the stabilizer formalism
          and its generalizations. Hackathons gave students a chance to work with
          instructors on their own research projects. The Unitary Fund offered a
          workshop on near-term error mitigation techniques.
        </p>
        <p>
          The class was limited to 30 participants, primarily graduate students and
          professional researchers. A few places and grants for registration and
          travel were available to undergraduates.
        </p>
      </article>
      <article>
        <Heading className="mb-3 text-2xl normal-case">
          <a href={toRelativePath(pathname, '/2024-qist-workshop')}>
            April 2024: Quantum Information Science and Technology Workshop
          </a>
        </Heading>
        <p>
          The QIST workshop brought together researchers working on quantum
          computation, communication, precision measurements, and sensing applications.
        </p>
        <p>Organized by Rajveer Nehra.</p>
      </article>
      <article>
        <Heading className="mb-3 text-2xl normal-case" id="2024umassyale">
          <a href="#2024umassyale">January 2024: UMass/Yale Workshop on Quantum Networks</a>
        </Heading>
        <p>
          A day-long workshop on research in the many layers of the quantum
          networking technology stack.
        </p>
        <p>Organized by Don Towsley and Stefan Krastanov.</p>
      </article>
    </div>
  );
}

export default function WorkshopsPage() {
  return (
    <ContentPage title={route.title}>
      <section className="max-w-5xl">
        <Workshops />
      </section>
    </ContentPage>
  );
}
