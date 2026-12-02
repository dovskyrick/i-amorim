import { href, type Route } from '../lib/route';
import type { AboutContent } from '../lib/types';

export const SITE_NAME = 'Inês Amorim';

export default function Header({ route, about }: { route: Route; about: AboutContent }) {
  const logo = about.logo?.url || `${import.meta.env.BASE_URL}logo.png`;
  return (
    <header className="header">
      <nav className="nav">
        <a href={href.about} className={route.tab === 'about' ? 'on' : ''}>About</a>
        <a href={href.work} className={route.tab === 'work' ? 'on' : ''}>Work</a>
      </nav>
      <a href={href.work} className="name">{SITE_NAME}</a>
      <a href={href.work} className="logo" aria-label={`${SITE_NAME} — home`}>
        <img src={logo} alt="" />
      </a>
    </header>
  );
}
