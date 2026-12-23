import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/seminars',
  title: 'Seminars',
  prerender: true,
} satisfies PageRouteDefinition;

export function Seminars({ heading: Heading = 'h2' }: { heading?: 'h2' | 'h3' }) {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <article>
        <Heading className="mb-3 text-2xl font-bold normal-case">UMass Quantum Information Science Seminar</Heading>
        <p className="mb-3">
          This seminar brings together researchers across departments, primarily
          from the UMass Amherst quantum information science community.
        </p>
        <p>
          <a href="https://umass-qis.nonlocally.org">umass-qis.nonlocally.org</a>{' '}
          (password protected)
        </p>
      </article>
      <article>
        <Heading className="mb-3 text-2xl font-bold normal-case">CQN / UMass Quantum Network Science Seminar</Heading>
        <p className="mb-3">
          Prof. Don Towsley and Nitish Panigrahy organize this joint seminar for
          the <a href="https://cqn-erc.org/">NSF Center for Quantum Networks</a> and
          UMass Amherst.
        </p>
        <p>
          <a href="https://umass-qnet.nonlocally.org">umass-qnet.nonlocally.org</a>{' '}
          (publicly available)
        </p>
      </article>
    </div>
  );
}

export default function SeminarsPage() {
  return (
    <ContentPage title={route.title}>
      <section>
        <Seminars />
      </section>
    </ContentPage>
  );
}
