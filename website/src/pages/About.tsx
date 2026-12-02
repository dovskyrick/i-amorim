import CopyText from '../components/CopyText';
import { paragraphs, type AboutContent } from '../lib/types';

const handle = (s?: string) => (s ?? '').trim().replace(/^@/, '');

export default function About({ about }: { about: AboutContent }) {
  const ig = handle(about.instagram), vimeo = handle(about.vimeo);
  return (
    <section className={`about${about.portrait ? '' : ' no-portrait'}`}>
      {about.portrait && <img className="portrait" src={about.portrait.url} alt="Inês Amorim" />}
      <div className="about-text">
        {paragraphs(about.bio).map((t, k) => <p key={k}>{t}</p>)}
        {(about.email || ig || vimeo) && (
          <div className="contact">
            {about.email && <CopyText text={about.email} />}
            {ig && <a href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer">Instagram ↗</a>}
            {vimeo && <a href={`https://vimeo.com/${vimeo}`} target="_blank" rel="noreferrer">Vimeo ↗</a>}
          </div>
        )}
      </div>
    </section>
  );
}
