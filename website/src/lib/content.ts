// Read-side data for the public site (and the back-office's initial loads).
// Firestore `projects` + `site/about`, falling back to src/data/defaults.ts.
// No Firebase config => demo content.
import { useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { getDb } from './firebase';
import type { AboutContent, Picture, Project } from './types';
import { about as defaultAbout, demoProjects } from '../data/defaults';

const ms = (v: unknown) => (v && typeof (v as { toMillis?: () => number }).toMillis === 'function'
  ? (v as { toMillis: () => number }).toMillis() : 0);
const pic = (v: unknown): Picture | null => (v && typeof (v as Picture).url === 'string' ? (v as Picture) : null);

export const byOrder = (a: Project, b: Project) => a.order - b.order || (b.createdAt ?? 0) - (a.createdAt ?? 0);

export async function fetchProjects(): Promise<Project[]> {
  const db = getDb();
  if (!db) return demoProjects;
  const snap = await getDocs(collection(db, 'projects'));
  return snap.docs
    .map(d => {
      const x = d.data();
      return {
        id: d.id,
        slug: x.slug || d.id,
        title: x.title ?? '',
        year: String(x.year ?? ''),
        category: x.category ?? '',
        role: x.role ?? '',
        description: x.description ?? '',
        credits: x.credits ?? '',
        videoUrl: x.videoUrl ?? '',
        cover: pic(x.cover),
        gallery: Array.isArray(x.gallery) ? x.gallery.map(pic).filter((p: Picture | null): p is Picture => !!p) : [],
        visible: x.visible !== false,
        order: Number(x.order) || 0,
        createdAt: ms(x.createdAt),
      } satisfies Project;
    })
    .sort(byOrder);
}

export async function fetchAbout(): Promise<AboutContent | null> {
  const db = getDb();
  if (!db) return null;
  const snap = await getDoc(doc(db, 'site', 'about'));
  return snap.exists() ? ({ ...defaultAbout, ...snap.data() } as AboutContent) : null;
}

// Firestore retries forever when the database doesn't exist or is unreachable,
// so the public site gives up after a few seconds and shows the demo content instead.
const TIMEOUT_MS = 8000;
const withTimeout = <T,>(p: Promise<T>) => Promise.race([
  p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error('firestore timeout')), TIMEOUT_MS)),
]);

let projectsPromise: Promise<Project[]> | null = null;
export function useProjects() {
  const live = Boolean(getDb());
  const [data, setData] = useState<Project[]>(live ? [] : demoProjects);
  const [loading, setLoading] = useState(live);
  const [demo, setDemo] = useState(!live);
  useEffect(() => {
    if (!live) return;
    let alive = true;
    (projectsPromise ??= withTimeout(fetchProjects()))
      .then(p => { if (alive) setData(p.filter(x => x.visible)); })
      .catch(err => {
        console.warn('[projects] showing demo projects:', err);
        projectsPromise = null;
        if (alive) { setData(demoProjects); setDemo(true); }
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [live]);
  return { data, loading, demo };
}

let aboutPromise: Promise<AboutContent | null> | null = null;
export function useAbout() {
  const [data, setData] = useState<AboutContent>(defaultAbout);
  useEffect(() => {
    let alive = true;
    (aboutPromise ??= withTimeout(fetchAbout()).catch(() => { aboutPromise = null; return null; }))
      .then(a => { if (alive && a) setData(a); });
    return () => { alive = false; };
  }, []);
  return data;
}
