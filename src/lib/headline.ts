export interface HeadlineParts {
  lead: string;
  accent: string;
}

export function splitHeroHeadline(title: string): HeadlineParts {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) {
    return { lead: '', accent: words[0] || '' };
  }
  if (words.length === 2) {
    return { lead: words[0], accent: words[1] };
  }
  if (words.length === 3) {
    if (words[1] === '&') {
      return { lead: words[0], accent: `${words[1]} ${words[2]}` };
    }
    if (
      words[0].toLowerCase() === 'social' &&
      words[1].toLowerCase() === 'media'
    ) {
      return { lead: `${words[0]} ${words[1]}`, accent: words[2] };
    }
    return { lead: words[0], accent: `${words[1]} ${words[2]}` };
  }
  const splitIdx = words.length - 2;
  return {
    lead: words.slice(0, splitIdx).join(' '),
    accent: words.slice(splitIdx).join(' '),
  };
}
