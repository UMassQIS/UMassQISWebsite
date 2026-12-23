import { useLocation } from 'react-router';
import { faculty } from '../faculty';
import { toRelativeAssetPath } from '../site-paths';

export function ResearchGroups() {
  const { pathname } = useLocation();

  return (
    <section id="research-groups" aria-labelledby="research-title">
      <h2 id="research-title" className="mb-8 text-3xl md:text-4xl">Research Groups</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {faculty.map(({ id, name, department, group, url, portrait, description }) => (
          <article key={id} id={id} className="flex flex-col border scroll-mt-6 gap-5 p-5 sm:p-7">
            <h3 className="text-xl leading-snug font-semibold sm:text-2xl">{group}</h3>
            <div className="flex items-center gap-4">
              <img
                src={toRelativeAssetPath(pathname, portrait)}
                alt=""
                width={64}
                height={64}
                loading="lazy"
                className="size-16 shrink-0 rounded-full object-cover object-top"
              />
              <div>
                <a href={url} className="hover:underline">{name}</a>
                <div className="text-sm text-gray-600">{department}</div>
              </div>
            </div>
            <p className="text-gray-800">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
