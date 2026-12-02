// Placeholder content: shown until Firebase is connected (demo mode) and as the About fallback.
// Covers are generated SVG washes, so no real photos live in this public repo.
import type { AboutContent, Picture, Project } from '../lib/types';

const wash = (a: string, b: string, aspect = 16 / 9): Picture => {
  const w = 1600, h = Math.round(w / aspect);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/></svg>`;
  return { url: `data:image/svg+xml,${encodeURIComponent(svg)}`, aspect };
};

const base = { role: '', credits: '', videoUrl: '', gallery: [] as Picture[], visible: true };

export const demoProjects: Project[] = [
  {
    ...base, id: 'demo-1', slug: 'se-melgaco-falasse', order: 0,
    title: 'Se Melgaço Falasse — Teaser', year: '2026', category: 'Film', role: 'Director',
    description: 'Demo project — the real text, cover and film are added in the back-office.\n\nThe film is embedded from YouTube (a Vimeo link works too).',
    credits: 'Direction — Inês Amorim\nDemo video — Big Buck Bunny, Blender Foundation (CC BY)',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    cover: wash('#5b5145', '#1e1b18'),
    gallery: [wash('#6d6457', '#2a2622'), wash('#8a8174', '#3b352f', 4 / 5), wash('#4a4038', '#a59886', 4 / 5)],
  },
  {
    ...base, id: 'demo-2', slug: 'lisboa', order: 1,
    title: 'Lisboa', year: '2025', category: 'Photography',
    description: 'Demo photo series — a cover, a few lines of text and a gallery of photographs.',
    cover: wash('#b9c6c9', '#d8c59a'),
    gallery: [wash('#9fb2b6', '#e2d3ad', 3 / 2), wash('#c9b48a', '#7e8f93', 2 / 3), wash('#d8cfbd', '#8aa0a5', 3 / 2)],
  },
  {
    ...base, id: 'demo-3', slug: 'retratos', order: 2,
    title: 'Retratos', year: '2025', category: 'Photography',
    description: 'Demo portrait series.',
    cover: wash('#cfc4b6', '#6b5f53'),
    gallery: [wash('#e0d6c8', '#7a6c5e', 4 / 5), wash('#bfb1a1', '#4f453c', 4 / 5)],
  },
];

export const about: AboutContent = {
  bio: 'Inês Amorim is a photographer and film director.\n\nThis text is a placeholder — it is edited in the back-office, under About.',
  portrait: null,
  email: '',
  instagram: '',
  vimeo: '',
  logo: null,
};
