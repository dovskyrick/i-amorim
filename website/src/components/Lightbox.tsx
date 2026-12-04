import { useEffect } from 'react';
import type { Picture } from '../lib/types';

// Minimal full-screen viewer for the project gallery: click outside / Esc closes, arrows step.
export default function Lightbox({ pics, index, onIndex, onClose }: {
  pics: Picture[]; index: number; onIndex: (i: number) => void; onClose: () => void;
}) {
  const n = pics.length;
  const go = (d: number) => onIndex((index + d + n) % n);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  });

  return (
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <img src={pics[index].url} alt="" onClick={e => e.stopPropagation()} />
      <button className="lb-close" onClick={onClose} aria-label="Close">×</button>
      {n > 1 && <>
        <button className="lb-arrow lb-prev" onClick={e => { e.stopPropagation(); go(-1); }} aria-label="Previous">‹</button>
        <button className="lb-arrow lb-next" onClick={e => { e.stopPropagation(); go(1); }} aria-label="Next">›</button>
        <span className="lb-count">{index + 1} / {n}</span>
      </>}
    </div>
  );
}
