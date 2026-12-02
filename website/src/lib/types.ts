// Firestore `projects/{id}` — one film or photo series. The cover goes on the Work grid;
// clicking it opens the project page (video embed + text + gallery).
export interface Picture {
  url: string;
  path?: string;           // Storage path, so the back-office can delete it
  aspect?: number;         // width / height, avoids layout jumps
}

export interface Project {
  id: string;
  slug: string;            // URL: #work/<slug> (fixed once created)
  title: string;
  year: string;            // free text: "2026", "2024–25"
  category: string;        // "Film", "Photography", "Music video"…
  role: string;            // "Director", "Director of photography"…
  description: string;     // paragraphs separated by blank lines
  credits: string;         // one per line: "Producer — Name"
  videoUrl: string;        // YouTube or Vimeo link ('' = none)
  cover: Picture | null;
  gallery: Picture[];
  visible: boolean;        // false => hidden from the public site (draft)
  order: number;           // ascending = Work grid order
  createdAt?: number;
}

// Firestore `site/about`.
export interface AboutContent {
  bio: string;             // paragraphs separated by blank lines
  portrait: Picture | null;
  email?: string;          // shown as copyable text (no mailto: links)
  instagram?: string;      // handle, no @
  vimeo?: string;          // Vimeo profile name, optional
  logo?: Picture | null;   // header drawing, top-right ('' => /logo.png)
}

export const paragraphs = (s: string) => s.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
export const meta = (p: Project) => [p.category, p.role, p.year].filter(Boolean).join(' · ');
