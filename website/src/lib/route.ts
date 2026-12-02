// Hash routing — works on any static host (GitHub Pages, Firebase) without server rewrites.
//   #work            the grid of project covers (default)
//   #work/<slug>     one project
//   #about
import { useEffect, useState } from 'react';

export type Route = { tab: 'work'; project?: string } | { tab: 'about' };

export function parse(hash = window.location.hash): Route {
  const [head, sub] = hash.replace(/^#\/?/, '').split('/');
  if (head === 'about') return { tab: 'about' };
  return { tab: 'work', project: sub ? decodeURIComponent(sub) : undefined };
}

export const href = {
  work: '#work',
  project: (slug: string) => `#work/${encodeURIComponent(slug)}`,
  about: '#about',
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse());
  useEffect(() => {
    const onHash = () => { setRoute(parse()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}
