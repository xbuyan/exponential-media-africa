import { sanitizePlainText } from './validation.ts';

export const SITE_NAME = 'Exponential Marketing Agency';

export function formatSeoTitle(pageTitle: string, brandSuffix = SITE_NAME): string {
  const clean = sanitizePlainText(pageTitle).replace(/\s+/g, ' ').trim();
  if (!clean) return brandSuffix;
  if (clean.toLowerCase().includes('exponential')) {
    return clean.length <= 72 ? clean : `${clean.slice(0, 69).trimEnd()}…`;
  }
  const combined = `${clean} — ${brandSuffix}`;
  if (combined.length <= 68) return combined;
  const shortCombined = `${clean} — EMA`;
  if (shortCombined.length <= 68) return shortCombined;
  const maxPrefix = Math.max(20, 68 - 6);
  return `${clean.slice(0, maxPrefix).trimEnd()}… — EMA`;
}

export function formatSeoDescription(rawDescription: string, fallback = ''): string {
  const clean = sanitizePlainText(rawDescription || fallback)
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return fallback;
  if (clean.length <= 160) return clean;
  const sliced = clean.slice(0, 157);
  const lastSpace = sliced.lastIndexOf(' ');
  const clipped = lastSpace > 100 ? sliced.slice(0, lastSpace) : sliced;
  return `${clipped.replace(/[,:;.\s-]+$/, '')}.`;
}

export interface FaqJsonLdItem {
  question: string;
  answer: string;
}

export interface BuildFaqPageJsonLdInput {
  name: string;
  description: string;
  url: string;
  inLanguage: string;
  siteUrl: string;
  siteName?: string;
  image?: Record<string, unknown>;
  items: FaqJsonLdItem[];
}

export function buildFaqPageJsonLd({
  name,
  description,
  url,
  inLanguage,
  siteUrl,
  siteName = SITE_NAME,
  image,
  items,
}: BuildFaqPageJsonLdInput) {
  const sanitizedItems = items
    .map((item) => ({
      question: sanitizePlainText(item.question).replace(/\s+/g, ' ').trim(),
      answer: sanitizePlainText(item.answer).replace(/\s+/g, ' ').trim(),
    }))
    .filter((item) => item.question.length > 0 && item.answer.length > 0);

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    name: sanitizePlainText(name).replace(/\s+/g, ' ').trim(),
    description: sanitizePlainText(description).replace(/\s+/g, ' ').trim(),
    url,
    inLanguage,
    ...(image ? { image, primaryImageOfPage: image } : {}),
    isPartOf: {
      '@type': 'WebSite',
      name: siteName,
      url: siteUrl,
    },
    mainEntity: sanitizedItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
