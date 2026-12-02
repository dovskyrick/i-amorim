import { useEffect, useState } from 'react';
import { fetchAbout } from '../lib/content';
import { about as defaultAbout } from '../data/defaults';
import type { AboutContent, Picture } from '../lib/types';
import { errMsg, removePicture, saveAbout, uploadPicture } from './services';

const handle = (s?: string) => (s ?? '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(instagram|vimeo)\.com\//, '').replace(/\/$/, '');

export default function AboutEditor() {
  const [about, setAbout] = useState<AboutContent>(defaultAbout);
  const [portraitFile, setPortraitFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [orphans, setOrphans] = useState<Picture[]>([]); // removed pictures, deleted from Storage on save
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { fetchAbout().then(a => a && setAbout(a)).catch(() => {}); }, []);
  const set = (patch: Partial<AboutContent>) => setAbout(a => ({ ...a, ...patch }));

  async function save() {
    const email = (about.email ?? '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg('That email address looks wrong.'); return; }
    setBusy(true); setMsg(null);
    try {
      const next: AboutContent = { ...about, email, instagram: handle(about.instagram), vimeo: handle(about.vimeo) };
      if (portraitFile) { const old = about.portrait; next.portrait = await uploadPicture(portraitFile, 'site', 1800); await removePicture(old); }
      if (logoFile) { const old = about.logo; next.logo = await uploadPicture(logoFile, 'site', 600); await removePicture(old); }
      await saveAbout(next);
      await Promise.all(orphans.map(removePicture));
      setAbout(next); setPortraitFile(null); setLogoFile(null); setOrphans([]); setMsg('Saved ✓');
    } catch (e) { console.error(e); setMsg(errMsg(e, 'Save')); }
    finally { setBusy(false); }
  }

  function drop(key: 'portrait' | 'logo') {
    const old = about[key];
    if (old) setOrphans(xs => [...xs, old]);
    set({ [key]: null });
    if (key === 'logo') setLogoFile(null); else setPortraitFile(null);
    setMsg('Click “Save about” to keep this change.');
  }

  const portrait = portraitFile ? URL.createObjectURL(portraitFile) : about.portrait?.url;
  const logo = logoFile ? URL.createObjectURL(logoFile) : about.logo?.url || `${import.meta.env.BASE_URL}logo.png`;

  return (
    <section>
      <div className="row-between">
        <h2>About &amp; contact</h2>
        <button onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save about'}</button>
      </div>
      {msg && <p className="notice">{msg}</p>}
      <div className="card editor-grid">
        <div className="photo-pick">
          {portrait ? <img src={portrait} alt="" /> : <div className="photo-empty">No portrait (optional)</div>}
          <label className="file-btn">{portrait ? 'Change portrait' : 'Add portrait'}
            <input type="file" accept="image/*" hidden onChange={e => setPortraitFile(e.target.files?.[0] ?? null)} />
          </label>
          {about.portrait && !portraitFile && <button type="button" className="ghost" onClick={() => drop('portrait')}>Remove portrait</button>}

          <span className="muted small logo-label">Logo (top-right drawing)</span>
          <img className="logo-preview" src={logo} alt="" />
          <label className="file-btn">Change logo
            <input type="file" accept="image/*" hidden onChange={e => setLogoFile(e.target.files?.[0] ?? null)} />
          </label>
          {about.logo && <button type="button" className="link-btn" onClick={() => drop('logo')}>Use the default drawing</button>}
        </div>
        <div className="fields">
          <label>Bio (leave an empty line between paragraphs)
            <textarea rows={12} value={about.bio} onChange={e => set({ bio: e.target.value })} />
          </label>
          <label>Contact email — shown as copyable text (not a mail link)
            <input type="email" value={about.email ?? ''} placeholder="name@example.com" onChange={e => set({ email: e.target.value })} />
          </label>
          <div className="cols">
            <label>Instagram handle (no @)<input value={about.instagram ?? ''} onChange={e => set({ instagram: e.target.value })} /></label>
            <label>Vimeo profile (optional)<input value={about.vimeo ?? ''} onChange={e => set({ vimeo: e.target.value })} /></label>
          </div>
        </div>
      </div>
    </section>
  );
}
