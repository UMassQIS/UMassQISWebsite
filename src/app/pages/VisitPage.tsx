import { ContentPage } from '../components/ContentPage';
import type { PageRouteDefinition } from '../page-metadata';

export const route = {
  path: '/visit',
  title: 'Visit',
  navLabel: 'Visit',
  navOrder: 7,
  prerender: true,
} satisfies PageRouteDefinition;

const buildings = [
  { name: 'Computer Science Building', street: '140 Governors Drive' },
  { name: 'Lederle Graduate Research Center Lowrise', street: '740 North Pleasant Street' },
];

function CampusMap({ name, address }: { name: string; address: string }) {
  const query = encodeURIComponent(address);
  return (
    <div>
      <iframe
        className="mb-2 w-full border-0"
        title={`Map to ${name}`}
        src={`https://www.google.com/maps?q=${query}&output=embed`}
        height="350"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a href={`https://www.google.com/maps/search/?api=1&query=${query}`}>
        Open in Google Maps<span className="sr-only"> for {name}</span>
      </a>
    </div>
  );
}

export default function VisitPage() {
  return (
    <ContentPage
      title={route.title}
      description="UMass Amherst is about two hours by car from Boston and three hours from New York City. The closest airport is Bradley International (BDL) near Hartford, Connecticut, about 45 minutes away."
    >
      <section className="max-w-6xl [&_h2]:mb-3 [&_h2]:text-2xl sm:[&_h2]:text-3xl">
        <p>
          <a href="https://www.umass.edu/admissions/campus-directions">Directions to UMass Amherst</a>
        </p>

        <h2>Computer Science</h2>
        <p>
          The Manning College of Information and Computer Sciences (CICS) has two
          buildings. Check with your host to confirm where to meet.
        </p>
        <div className="mb-12 grid gap-8 md:grid-cols-2">
          {buildings.map(({ name, street }) => (
            <article key={name} className="flex flex-col">
              <h3 className="mb-2 grow font-bold">{name}</h3>
              <p className="mb-4">{street}<br />Amherst, MA 01003</p>
              <CampusMap name={name} address={`${street}, Amherst, MA 01003`} />
            </article>
          ))}
        </div>

        <h2>Parking</h2>
        <p className="mb-4">
          The Campus Center Parking Garage is the most accessible option for most
          visitors. Your host may be able to arrange free parking closer to your destination.
        </p>
        <CampusMap name="Campus Center Parking Garage" address="Campus Center Parking Garage, Amherst, MA 01002" />

        <h2 className="mt-12">Lodging</h2>
        <p className="mb-3">We recommend these nearby hotels and inns.</p>
        <ul className="list-disc space-y-2 pl-5">
          <li><a href="https://hotelumass.com/">Hotel UMass</a> (on campus)</li>
          <li><a href="https://www.innonboltwood.com/">Inn on Boltwood</a></li>
          <li><a href="https://www.allenhouse.com/">The Allen House Inn</a></li>
          <li><a href="https://www.blackwalnutinn.com/">The Black Walnut Inn</a></li>
          <li>
            <a href="https://www.marriott.com/en-us/hotels/bdlhd-courtyard-hadley-amherst/overview/">
              Courtyard by Marriott Hadley Amherst
            </a>
          </li>
        </ul>
      </section>
    </ContentPage>
  );
}
