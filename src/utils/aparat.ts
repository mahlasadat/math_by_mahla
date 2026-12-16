export interface AparatParsed {
  valid: boolean;
  hash: string | null;
  embedUrl: string | null;
  watchUrl: string | null;
}

export interface VideoUrlParsed {
  valid: boolean;
  provider: 'youtube' | 'aparat' | null;
  id: string | null;
  embedUrl: string | null;
  watchUrl: string | null;
}

export function parseYouTubeUrl(input: string): VideoUrlParsed {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return { valid: false, provider: null, id: null, embedUrl: null, watchUrl: null };
  }

  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      const id = match[1];
      return {
        valid: true,
        provider: 'youtube',
        id,
        embedUrl: `https://www.youtube.com/embed/${id}?rel=0`,
        watchUrl: `https://www.youtube.com/watch?v=${id}`,
      };
    }
  }

  return { valid: false, provider: null, id: null, embedUrl: null, watchUrl: null };
}

export function parseAparatUrl(input: string): AparatParsed {
  const trimmed = (input || '').trim();
  if (!trimmed) {
    return { valid: false, hash: null, embedUrl: null, watchUrl: null };
  }

  // Case 1: Already an embed URL
  const embedMatch = trimmed.match(/aparat\.com\/video\/video\/embed\/videohash\/([a-zA-Z0-9_-]+)/i);
  if (embedMatch && embedMatch[1]) {
    const hash = embedMatch[1];
    return {
      valid: true,
      hash,
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${hash}/vt/frame`,
      watchUrl: `https://www.aparat.com/v/${hash}`,
    };
  }

  // Case 2: Standard watch URL: aparat.com/v/HASH or /v/HASH/...
  const watchMatch = trimmed.match(/aparat\.com\/v\/([a-zA-Z0-9_-]+)/i);
  if (watchMatch && watchMatch[1]) {
    const hash = watchMatch[1];
    return {
      valid: true,
      hash,
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${hash}/vt/frame`,
      watchUrl: `https://www.aparat.com/v/${hash}`,
    };
  }

  // Case 3: Bare alphanumeric hash (4 to 14 chars, non-URL)
  if (/^[a-zA-Z0-9_-]{4,14}$/.test(trimmed)) {
    return {
      valid: true,
      hash: trimmed,
      embedUrl: `https://www.aparat.com/video/video/embed/videohash/${trimmed}/vt/frame`,
      watchUrl: `https://www.aparat.com/v/${trimmed}`,
    };
  }

  return { valid: false, hash: null, embedUrl: null, watchUrl: null };
}

/**
 * Unified video parser supporting both YouTube and Aparat URLs.
 */
export function parseVideoUrl(input: string): VideoUrlParsed {
  const yt = parseYouTubeUrl(input);
  if (yt.valid) return yt;

  const ap = parseAparatUrl(input);
  if (ap.valid && ap.hash) {
    return {
      valid: true,
      provider: 'aparat',
      id: ap.hash,
      embedUrl: ap.embedUrl,
      watchUrl: ap.watchUrl,
    };
  }

  return { valid: false, provider: null, id: null, embedUrl: null, watchUrl: null };
}

export function toPersianDigits(value: string | number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(value).replace(/\d/g, (d) => map[Number(d)]);
}

export function formatPersianDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return isoDate;
  }
}
