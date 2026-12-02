import { href } from '../lib/route';
import type { Project } from '../lib/types';

// The album page: a two-column grid of covers. Hover = dark veil with title + year.
export default function Work({ data, loading }: { data: Project[]; loading: boolean }) {
  if (loading) return <p className="muted center-text">Loading…</p>;
  if (!data.length) return <p className="muted center-text">New work coming soon.</p>;
  return (
    <ul className="grid">
      {data.map(p => (
        <li key={p.id}>
          <a className="tile" href={href.project(p.slug)}>
            {p.cover ? <img src={p.cover.url} alt={p.title} loading="lazy" /> : <span className="tile-empty" />}
            <span className="veil">
              <span className="veil-title">{p.title}</span>
              {p.year && <span className="veil-year">{p.year}</span>}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
