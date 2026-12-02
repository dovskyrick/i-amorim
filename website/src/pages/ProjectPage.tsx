import { href } from '../lib/route';
import { embedUrl } from '../lib/video';
import { meta, paragraphs, type Project } from '../lib/types';

export default function ProjectPage({ slug, data, loading }: { slug: string; data: Project[]; loading: boolean }) {
  if (loading) return <p className="muted center-text">Loading…</p>;
  const i = data.findIndex(p => p.slug === slug || p.id === slug);
  const p = data[i];
  if (!p) return <p className="center-text">This project isn't here. <a href={href.work}>Back to work</a></p>;

  const video = embedUrl(p.videoUrl);
  const prev = data[i - 1], next = data[i + 1];

  return (
    <article className="project">
      <header className="project-head">
        <h1>{p.title}</h1>
        {meta(p) && <p className="project-meta">{meta(p)}</p>}
      </header>

      {video && (
        <div className="video">
          <iframe src={video} title={p.title} loading="lazy" allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" />
        </div>
      )}
      {!video && p.cover && !p.gallery.length && <img className="project-img" src={p.cover.url} alt={p.title} />}

      {(p.description || p.credits) && (
        <div className="project-text">
          {paragraphs(p.description).map((t, k) => <p key={k}>{t}</p>)}
          {p.credits && (
            <dl className="credits">
              {p.credits.split('\n').map(l => l.trim()).filter(Boolean).map((l, k) => {
                const [role, ...rest] = l.split(/\s+[—–-]\s+|:\s+/);
                return rest.length
                  ? <div key={k}><dt>{role}</dt><dd>{rest.join(' — ')}</dd></div>
                  : <div key={k}><dd>{l}</dd></div>;
              })}
            </dl>
          )}
        </div>
      )}

      {p.gallery.length > 0 && (
        <div className="gallery">
          {p.gallery.map((g, k) => (
            <img key={k} src={g.url} alt="" loading="lazy" className={(g.aspect ?? 1.5) < 1 ? 'tall' : ''}
              style={g.aspect ? { aspectRatio: String(g.aspect) } : undefined} />
          ))}
        </div>
      )}

      <nav className="pager">
        {prev ? <a href={href.project(prev.slug)}>← {prev.title}</a> : <span />}
        <a href={href.work}>All work</a>
        {next ? <a href={href.project(next.slug)}>{next.title} →</a> : <span />}
      </nav>
    </article>
  );
}
