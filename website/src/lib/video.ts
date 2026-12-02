// Turns a pasted YouTube or Vimeo link into an embeddable player URL.
// MVP: films live on YouTube/Vimeo, the site only embeds them (no video hosting / bandwidth costs).
export function embedUrl(link: string): string | null {
  const s = link.trim();
  if (!s) return null;
  let u: URL;
  try { u = new URL(s.startsWith('http') ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, '');

  let yt: string | null = null;
  if (host === 'youtu.be') yt = u.pathname.slice(1);
  else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    yt = u.searchParams.get('v') ?? u.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null;
  }
  if (yt && /^[\w-]{6,}$/.test(yt)) return `https://www.youtube-nocookie.com/embed/${yt}?rel=0`;

  if (host.endsWith('vimeo.com')) {
    const m = u.pathname.match(/(?:\/video)?\/(\d+)(?:\/([0-9a-f]+))?/);
    if (m) return `https://player.vimeo.com/video/${m[1]}${m[2] ? `?h=${m[2]}&` : '?'}dnt=1`;
  }
  return null;
}
