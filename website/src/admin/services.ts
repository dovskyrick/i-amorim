// Write-side Firebase access for the back-office only (keeps auth/storage out of the public bundle).
import {
  getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User,
} from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, setDoc, updateDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { deleteObject, getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import { getApp, getDb } from '../lib/firebase';
import type { AboutContent, Picture, Project } from '../lib/types';

const auth = () => getAuth(getApp()!);
const db = () => getDb()!;
const storage = () => getStorage(getApp()!);

export const watchUser = (cb: (u: User | null) => void) => onAuthStateChanged(auth(), cb);
export const login = (email: string, password: string) => signInWithEmailAndPassword(auth(), email, password);
export const resetPassword = (email: string) => sendPasswordResetEmail(auth(), email);
export const logout = () => signOut(auth());

// Shrinks camera files to a max side length as JPEG before upload, in ≤2× steps with
// high-quality smoothing. Re-encoding also strips EXIF/GPS. Returns the aspect ratio too.
async function compress(file: File, maxSide: number, quality: number): Promise<{ blob: Blob; aspect: number }> {
  const bmp = await createImageBitmap(file);
  const aspect = bmp.width / bmp.height;
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const W = Math.round(bmp.width * scale), H = Math.round(bmp.height * scale);
  let src: CanvasImageSource = bmp, w = bmp.width, h = bmp.height;
  while (w / 2 >= W && h / 2 >= H) {
    w = Math.round(w / 2); h = Math.round(h / 2);
    src = draw(src, w, h);
  }
  const out = draw(src, W, H);
  const blob = await new Promise<Blob>((res, rej) => out.toBlob(b => (b ? res(b) : rej(new Error('compress failed'))), 'image/jpeg', quality));
  return { blob, aspect };
}

function draw(src: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, w, h);
  return c;
}

const stamp = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Photos are her work, so they stay large (2400px long side, high quality).
export async function uploadPicture(file: File, folder: 'projects' | 'site', maxSide = 2400): Promise<Picture> {
  const path = `${folder}/${stamp()}.jpg`;
  const { blob, aspect } = await compress(file, maxSide, 0.9);
  const r = ref(storage(), path);
  await uploadBytes(r, blob, { contentType: 'image/jpeg' });
  return { url: await getDownloadURL(r), path, aspect: Math.round(aspect * 1000) / 1000 };
}

export async function removePicture(p?: Picture | null) {
  if (!p?.path) return;
  try { await deleteObject(ref(storage(), p.path)); } catch (e) { console.warn('image delete skipped', e); }
}

export type ProjectData = Omit<Project, 'id' | 'createdAt'>;
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

export async function createProject(data: ProjectData) {
  await addDoc(collection(db(), 'projects'), { ...clean(data), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
}
export async function updateProject(id: string, data: Partial<ProjectData>) {
  await updateDoc(doc(db(), 'projects', id), { ...clean(data), updatedAt: serverTimestamp() });
}
export async function deleteProject(p: Project) {
  await deleteDoc(doc(db(), 'projects', p.id));
  await Promise.all([p.cover, ...p.gallery].map(removePicture));
}
// Saves the grid order: position in the list = `order`.
export async function saveOrder(ids: string[]) {
  const b = writeBatch(db());
  ids.forEach((id, i) => b.update(doc(db(), 'projects', id), { order: i }));
  await b.commit();
}

export const saveAbout = (about: AboutContent) => setDoc(doc(db(), 'site', 'about'), clean(about));

// Firestore "permission-denied" → explain instead of a vague failure.
export function errMsg(e: unknown, what: string) {
  const code = (e as { code?: string })?.code ?? '';
  if (code.includes('permission-denied') || code.includes('unauthorized'))
    return `${what} failed: this account isn't allowed to edit yet. Its UID (${auth().currentUser?.uid ?? '?'}) must be added to the admin list in website/firestore.rules and website/storage.rules, then the rules published.`;
  return `${what} failed — check your connection and try again.`;
}
