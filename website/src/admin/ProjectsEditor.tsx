import { useEffect, useState, type FormEvent } from 'react';
import { fetchProjects } from '../lib/content';
import { embedUrl } from '../lib/video';
import { meta, type Picture, type Project } from '../lib/types';
import { createProject, deleteProject, errMsg, removePicture, saveOrder, updateProject, uploadPicture, type ProjectData } from './services';

// URL-friendly id from the title. Fixed once saved (it's in links).
const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'project';

type Draft = Omit<Project, 'id' | 'createdAt' | 'order'> & { id?: string; order?: number };
const empty = (): Draft => ({
  slug: '', title: '', year: String(new Date().getFullYear()), category: 'Film', role: 'Director',
  description: '', credits: '', videoUrl: '', cover: null, gallery: [], visible: true,
});

export default function ProjectsEditor() {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [newPics, setNewPics] = useState<File[]>([]);
  const [dropped, setDropped] = useState<Picture[]>([]); // removed from the gallery, deleted on save
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const reload = () => fetchProjects().then(setItems).finally(() => setLoading(false));
  useEffect(() => { reload(); }, []);

  function open(p?: Project) {
    setDraft(p ? { ...p } : empty());
    setCoverFile(null); setNewPics([]); setDropped([]); setMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const set = (patch: Partial<Draft>) => setDraft(d => (d ? { ...d, ...patch } : d));
  const moveGallery = (i: number, d: -1 | 1) => draft && set({ gallery: swap(draft.gallery, i, i + d) });
  const dropGallery = (i: number) => { if (!draft) return; setDropped(x => [...x, draft.gallery[i]]); set({ gallery: draft.gallery.filter((_, j) => j !== i) }); };

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!draft.cover && !coverFile) { setMsg('Please choose a cover image — it is what shows on the Work page.'); return; }
    if (draft.videoUrl.trim() && !embedUrl(draft.videoUrl)) { setMsg('That video link isn\'t a YouTube or Vimeo link I can play.'); return; }
    setBusy(true); setMsg(null);
    try {
      let cover = draft.cover;
      if (coverFile) { const old = cover; cover = await uploadPicture(coverFile, 'projects', 2000); if (old) await removePicture(old); }
      const added: Picture[] = [];
      for (const f of newPics) added.push(await uploadPicture(f, 'projects'));
      await Promise.all(dropped.map(removePicture));

      const taken = new Set(items.filter(p => p.id !== draft.id).map(p => p.slug));
      let slug = draft.slug || slugify(draft.title), n = 2;
      if (!draft.id) { const base = slug; while (taken.has(slug)) slug = `${base}-${n++}`; }

      const data: ProjectData = {
        slug, title: draft.title.trim(), year: draft.year.trim(), category: draft.category.trim(), role: draft.role.trim(),
        description: draft.description.trim(), credits: draft.credits.trim(), videoUrl: draft.videoUrl.trim(),
        cover, gallery: [...draft.gallery, ...added], visible: draft.visible,
        order: draft.order ?? (items.length ? Math.min(...items.map(p => p.order)) - 1 : 0), // new = first
      };
      if (draft.id) await updateProject(draft.id, data);
      else await createProject(data);
      setDraft(null);
      await reload();
      setMsg('Saved ✓');
    } catch (err) { console.error(err); setMsg(errMsg(err, 'Save')); }
    finally { setBusy(false); }
  }

  async function move(i: number, d: -1 | 1) {
    const next = swap(items, i, i + d);
    if (next === items) return;
    setItems(next);
    try { await saveOrder(next.map(p => p.id)); }
    catch (err) { console.error(err); setMsg(errMsg(err, 'Reorder')); reload(); }
  }

  async function toggleVisible(p: Project) {
    setItems(xs => xs.map(x => (x.id === p.id ? { ...x, visible: !p.visible } : x)));
    try { await updateProject(p.id, { visible: !p.visible }); }
    catch (err) { console.error(err); setMsg(errMsg(err, 'Update')); reload(); }
  }

  async function remove(p: Project) {
    if (!confirm(`Delete "${p.title}" and all its photos? This can't be undone.`)) return;
    setBusy(true);
    try { await deleteProject(p); await reload(); setMsg('Deleted.'); }
    catch (err) { console.error(err); setMsg(errMsg(err, 'Delete')); }
    finally { setBusy(false); }
  }

  const coverPreview = coverFile ? URL.createObjectURL(coverFile) : draft?.cover?.url;
  const video = draft ? embedUrl(draft.videoUrl) : null;

  return (
    <section>
      <div className="row-between">
        <h2>Work</h2>
        <button onClick={() => open()} disabled={busy}>+ Add project</button>
      </div>
      <p className="muted">Each project is one cover on the Work page; clicking it opens its own page with the film, text and photos. Order here = order on the site.</p>
      {msg && <p className="notice">{msg}</p>}

      {draft && (
        <form className="card editor" onSubmit={save}>
          <h3>{draft.id ? 'Edit project' : 'New project'}</h3>
          <div className="editor-grid">
            <div className="photo-pick">
              {coverPreview ? <img src={coverPreview} alt="" /> : <div className="photo-empty">No cover</div>}
              <label className="file-btn">
                {coverPreview ? 'Change cover' : 'Choose cover'}
                <input type="file" accept="image/*" hidden onChange={e => setCoverFile(e.target.files?.[0] ?? null)} />
              </label>
              <span className="muted small">Shown cropped to 16:9 on the Work page.</span>
            </div>
            <div className="fields">
              <label>Title<input value={draft.title} onChange={e => set({ title: e.target.value })} required /></label>
              <div className="cols three">
                <label>Category<input list="categories" value={draft.category} onChange={e => set({ category: e.target.value })} /></label>
                <label>Your role<input list="roles" value={draft.role} onChange={e => set({ role: e.target.value })} /></label>
                <label>Year<input value={draft.year} onChange={e => set({ year: e.target.value })} placeholder="2026" /></label>
              </div>
              <datalist id="categories"><option value="Film" /><option value="Short film" /><option value="Documentary" /><option value="Music video" /><option value="Photography" /></datalist>
              <datalist id="roles"><option value="Director" /><option value="Director & editor" /><option value="Director of photography" /><option value="Photographer" /></datalist>
              <label>Video link — YouTube or Vimeo (optional)
                <input value={draft.videoUrl} onChange={e => set({ videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" />
              </label>
              {draft.videoUrl.trim() && (video
                ? <div className="video-preview"><iframe src={video} title="preview" allowFullScreen /></div>
                : <span className="error small">Not a YouTube / Vimeo link I recognise.</span>)}
              <label>Text (leave an empty line between paragraphs)<textarea rows={5} value={draft.description} onChange={e => set({ description: e.target.value })} /></label>
              <label>Credits (one per line, e.g. “Producer — Name”)<textarea rows={4} value={draft.credits} onChange={e => set({ credits: e.target.value })} /></label>
              <label className="check"><input type="checkbox" checked={draft.visible} onChange={e => set({ visible: e.target.checked })} /> Show on the site (untick to keep it as a draft)</label>
            </div>
          </div>

          <h4>Photos on the project page</h4>
          <ul className="thumbs">
            {draft.gallery.map((g, i) => (
              <li key={g.url}>
                <img src={g.url} alt="" />
                <span className="arrows">
                  <button type="button" className="ghost" onClick={() => moveGallery(i, -1)} disabled={i === 0} aria-label="Move left">←</button>
                  <button type="button" className="ghost" onClick={() => moveGallery(i, 1)} disabled={i === draft.gallery.length - 1} aria-label="Move right">→</button>
                  <button type="button" className="danger" onClick={() => dropGallery(i)} aria-label="Remove">✕</button>
                </span>
              </li>
            ))}
            {newPics.map((f, i) => (
              <li key={`new-${i}`} className="pending">
                <img src={URL.createObjectURL(f)} alt="" />
                <span className="arrows"><span className="muted small">new</span>
                  <button type="button" className="danger" onClick={() => setNewPics(xs => xs.filter((_, j) => j !== i))} aria-label="Remove">✕</button>
                </span>
              </li>
            ))}
          </ul>
          <label className="file-btn inline">+ Add photos
            <input type="file" accept="image/*" multiple hidden onChange={e => { const fs = Array.from(e.target.files ?? []); setNewPics(xs => [...xs, ...fs]); e.target.value = ''; }} />
          </label>

          <div className="row-end">
            <button type="button" className="ghost" onClick={() => setDraft(null)} disabled={busy}>Cancel</button>
            <button type="submit" disabled={busy}>{busy ? 'Saving… (uploading photos)' : 'Save'}</button>
          </div>
        </form>
      )}

      {loading ? <p className="muted">Loading…</p> : (
        <ul className="item-list">
          {items.length === 0 && <li className="muted empty-li">No projects yet — add the first one.</li>}
          {items.map((p, i) => (
            <li key={p.id} className={p.visible ? '' : 'hidden-item'}>
              {p.cover ? <img src={p.cover.url} alt="" /> : <span className="no-img" />}
              <div className="item-text">
                <strong>{p.title}{!p.visible && <span className="tag">draft</span>}</strong>
                <span className="muted">{[meta(p), p.videoUrl ? 'video' : '', p.gallery.length ? `${p.gallery.length} photos` : ''].filter(Boolean).join(' · ')}</span>
              </div>
              <span className="arrows">
                <button className="ghost" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Move up">↑</button>
                <button className="ghost" onClick={() => move(i, 1)} disabled={busy || i === items.length - 1} aria-label="Move down">↓</button>
              </span>
              <button className="ghost" onClick={() => toggleVisible(p)} disabled={busy}>{p.visible ? 'Hide' : 'Show'}</button>
              <button className="ghost" onClick={() => open(p)} disabled={busy}>Edit</button>
              <button className="danger" onClick={() => remove(p)} disabled={busy}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function swap<T>(xs: T[], i: number, j: number): T[] {
  if (j < 0 || j >= xs.length) return xs;
  const c = [...xs]; [c[i], c[j]] = [c[j], c[i]]; return c;
}
