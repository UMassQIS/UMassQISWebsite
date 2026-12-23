import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/curriculum',
  title: 'Curriculum',
  navLabel: 'Curriculum',
  navOrder: 4,
  prerender: true,
} satisfies PageRouteDefinition;

export default function CurriculumPage() {
  return (
    <ContentPage
      title={route.title}
      description="UMass Amherst offers undergraduate and graduate courses in quantum information science, from quantum optics and hardware to computation, communication, and networking."
    >
      <section className="max-w-5xl [&_article]:border-t [&_article]:py-7 [&_h3]:mb-3 [&_h3]:font-bold [&_p]:mb-3">
        <h2 className="mb-3 text-2xl sm:text-3xl">Courses</h2>
        <p>
          Course numbers in the 100–400 range roughly correspond to the four years
          of undergraduate study. Master’s courses in the 500 range also attract
          undergraduates and PhD students. Master’s students and exceptional
          undergraduates may also attend doctoral courses numbered 600 and above.
        </p>
        <article>
          <h3>
            <a href="https://lab.krastanov.org/undergrad-qis/">
              COMPSCI 490Q Quantum Information Science
            </a>
          </h3>
          <p>
            A broad introduction to quantum information science and quantum computation,
            with an emphasis on information theory. Topics include the axiomatic approach
            to quantum information theory, basic quantum communication primitives,
            foundational quantum algorithms, and an introduction to error correction.
          </p>
          <p>Developed by Stefan Krastanov.</p>
        </article>
        <article>
          <h3>
            <a href="https://www.umass.edu/engineering/academics/ms-electrical-computer-engineering/graduate-courses-ece#:~:text=550%20Introduction%20to%20Quantum%20Computing">
              ECE 550/650 Introduction to Quantum Computing
            </a>
          </h3>
          <p>Quantum Optics → Qubits → Quantum Algorithms</p>
          <p>
            This introduction to quantum computing starts with quantum optics and the
            Mach–Zehnder interferometer. We survey qubit technologies such as trapped
            ions, photonics, and transmons, along with sources of decoherence for each.
            In weekly Python labs, students simulate single-qubit operations such as
            Rabi and Ramsey pulse sequences and two-qubit operations for Bell state
            generation. They use these interactions to construct quantum circuits.
            Finally, students simulate Grover’s and Shor’s algorithms with Python
            libraries such as Qiskit and QuTiP and run them on real quantum computers
            via the cloud.
          </p>
          <p>Developed by Robert Niffenegger.</p>
        </article>
        <article>
          <h3>
            <a href="https://lab.krastanov.org/grad-qis/">
              COMPSCI 642 Quantum Information Systems
            </a>
          </h3>
          <p>A graduate-level version of 490Q, previously numbered 690Q and 590Q.</p>
          <p>Initially developed by Don Towsley, now redesigned and led by Stefan Krastanov.</p>
        </article>
        <article>
          <h3>
            <a href="https://people.cs.umass.edu/~frozpedek/compsci_590ab_690bb/">
              COMPSCI 590AB: Quantum Cryptography and Communication
            </a>
          </h3>
          <p>A broad survey of quantum communication topics.</p>
          <p>Developed by Filip Rozpedek.</p>
        </article>
        <article>
          <h3>PHY 537: Quantum Computation: Physical Perspective</h3>
          <p>
            An introduction to the fundamental concepts and techniques relevant
            for physical implementations of quantum computing. This course focuses
            on continuous quantum dynamics of few-qubit systems, using concrete
            examples of superconducting qubits as a main thread.
          </p>
          <p>Developed by Chen Wang.</p>
        </article>

        <h2 className="mb-3 text-2xl sm:text-3xl">Occasional seminar courses</h2>
        <article>
          <h3>Spring 2023 · COMPSCI 692U: Quantum Error Correcting Codes</h3>
          <p>
            Transmitting quantum information over long distances enables tasks
            that go beyond what the classical internet alone can achieve. Examples
            include blind quantum computing, clock synchronization, and distributed
            quantum computing.
          </p>
          <p>
            One family of such tasks is quantum cryptography. Its best-known example,
            quantum key distribution, uses the laws of quantum physics to distribute
            shared keys with information-theoretic security.
          </p>
          <p>
            In the first part of the course, we study quantum cryptographic protocols,
            including how quantum mechanics can enable distribution of shared secret
            keys even with untrusted devices. We also explore protocols beyond
            quantum key distribution.
          </p>
          <p>
            In the second part, we study the challenges of transmitting quantum
            information over long distances and how different types of quantum
            repeaters address them. We finish by investigating the fundamental limits
            of quantum communication over practical noisy channels and use this
            framework to assess quantum repeater performance.
          </p>
          <p>Led by Stefan Krastanov and Don Towsley.</p>
        </article>
        <article>
          <h3>Spring 2024 · COMPSCI 692Z: Seminar – Topics in Quantum Networks</h3>
          <p>
            This seminar surveys the state of the art in quantum networks. Topics
            include one-way and two-way architectures, terrestrial and satellite
            networks, quantum repeater and switch design, and techniques for
            overcoming noise such as entanglement distillation and quantum error
            correction. We also cover resource allocation, including routing,
            path selection, and scheduling.
          </p>
          <p>
            Other topics include distributed quantum computing, performance modeling
            and analysis of quantum networks with an emphasis on capacity and the
            quality of quantum states delivered to end users, and network measurement
            including quantum network tomography.
          </p>
          <p>
            All students taking the seminar for credit present papers and participate
            in classroom discussion. Students taking the seminar for three credits
            also propose and complete a project.
          </p>
          <p>Led by Kenneth Goodenough, Filip Rozpedek, and Don Towsley.</p>
        </article>
      </section>
    </ContentPage>
  );
}
