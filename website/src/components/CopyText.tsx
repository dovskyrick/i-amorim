import { useState } from 'react';

// Text you can click to copy (no mailto: links — same as nhecus / dovsky).
export default function CopyText({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch { /* select manually */ }
  }
  return (
    <button type="button" className="copy" onClick={copy} title="Click to copy">
      {text}<span className="copy-hint">{done ? 'copied' : 'copy'}</span>
    </button>
  );
}
