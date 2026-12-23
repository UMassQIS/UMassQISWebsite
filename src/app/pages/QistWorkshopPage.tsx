import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/2024-qist-workshop',
  title: 'Quantum Information Science and Technology Workshop',
  prerender: true,
} satisfies PageRouteDefinition;

const speakers = [
  ['Chen Wang', 'Department of Physics, UMass Amherst', 'Quantum error correction with superconducting microwave cavities'],
  ['Warit Asavanant', 'University of Tokyo and RIKEN', 'How to build an optical quantum computer'],
  ['Robert Niffenegger', 'Department of Electrical and Computer Engineering, UMass Amherst', 'Qubit operations with visible photonic lasers for portable and scalable quantum systems'],
  ['Mehdi Namazi', 'CEO, Qunnect', 'TBA'],
  ['James Teoh', 'Quantum Circuits, Inc.', 'TBA'],
  ['Stefan Krastanov', 'Manning College of Information and Computer Sciences, UMass Amherst', 'Faster-than-Clifford Simulations of Entanglement Purification Circuits and Their Full-stack Optimization'],
  ['Don Towsley', 'Manning College of Information and Computer Sciences, UMass Amherst', 'TBA'],
  ['Taqi Raza', 'Department of Electrical and Computer Engineering, UMass Amherst', 'Formal Analysis of Quantum Security Protocols'],
  ['Filip Rozpedek', 'Manning College of Information and Computer Sciences, UMass Amherst', 'Quantum repeaters based on concatenated bosonic and discrete variable quantum codes'],
  ['Kan Takase', 'University of Tokyo and RIKEN', 'How to generate logical qubits in optical traveling wave?'],
  ['Akito Kawasaki', 'University of Tokyo', 'Broadband observation of quantum states using optical phase sensitive amplification'],
  ['Kazuma Takahashi', 'University of Tokyo', 'Non-Gaussian States Generation Using a High-Speed Single-Pixel Superconducting Nano-Strip Photon-Number-Resolving Detector'],
  ['Nicolas Quesada', 'École Polytechnique de Montréal', 'Linear cross-entropy certification of quantum computational advantage in Gaussian Boson Sampling'],
  ['Martin Houde', 'École Polytechnique de Montréal', 'Perfect pulsed inline twin-beam squeezers'],
  ['Ryotatsu Yanagimoto', 'Cornell and NTT Research', 'Non-Gaussian quantum physics of mesoscopic nonlinear optics: from phenomenology to function'],
];

export default function QistWorkshopPage() {
  return (
    <ContentPage
      title={route.title}
      description="The QIST workshop brought together researchers working on quantum computation, communication, precision measurements, and sensing applications."
    >
      <section className="max-w-5xl">
        <h2 className="mb-3 text-2xl">Monday, April 29, 2024</h2>
        <p className="mb-2">8:00 AM to 6:00 PM. Talks began at 9:00 AM.</p>
        <p className="mb-2">Marriott Center, Hotel UMass, 1 Campus Center Way, Amherst, MA 01003</p>
        <p>Breakfast, lunch, and dinner were included. Organized by Rajveer Nehra.</p>
        <h2 id="list_of_speakers" className="mb-3 text-2xl">
          <a href="#list_of_speakers">List of speakers</a>
        </h2>
        <ul className="divide-y border-y">
          {speakers.map(([name, affiliation, title]) => (
            <li key={name} className="grid gap-2 py-5 sm:grid-cols-5 sm:gap-8">
              <div className="sm:col-span-2">
                <h3 className="text-lg font-bold">{name}</h3>
                <p className="text-sm text-gray-700">{affiliation}</p>
              </div>
              <p className="sm:col-span-3">{title}</p>
            </li>
          ))}
        </ul>
      </section>
    </ContentPage>
  );
}
