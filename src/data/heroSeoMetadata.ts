export interface HeroSeoTextMeta {
  alt: string;
  width: number;
  height: number;
}

export const PAGE_HERO_SEO_DESCRIPTIONS = {
  home: {
    alt: 'Brand strategist in a tailored red blazer and white Exponential Marketing Agency polo holding a laptop at our Kilimani studio in Nairobi, Kenya',
    width: 1688,
    height: 932,
  },
  about: {
    alt: 'Exponential Marketing Agency lead strategist seated with a laptop and branded ceramic mug inside our Nairobi headquarters on Ngong Road',
    width: 1672,
    height: 941,
  },
  aboutWhoWeAre: {
    alt: 'Managing Director Duncan Aboka holding a client recognition award trophy beside the Exponential Marketing Agency reception desk in Kilimani, Nairobi',
    width: 1672,
    height: 941,
  },
  team: {
    alt: 'Managing Director Duncan Aboka presenting a campaign strategy mindmap to the Exponential Marketing Agency team in our Nairobi conference room',
    width: 1600,
    height: 900,
  },
  services: {
    alt: 'Exponential Marketing Agency brand and activation leads collaborating during an evening showcase overlooking the Nairobi city skyline',
    width: 1200,
    height: 896,
  },
  work: {
    alt: 'Two Exponential Marketing Agency strategists reviewing digital marketing, brand strategy, and campaign impact metrics together on a laptop',
    width: 1672,
    height: 941,
  },
  insights: {
    alt: 'Marketing growth strategist working beside a laptop, Exponential Marketing Agency mug, and East African performance trend charts in Nairobi',
    width: 1536,
    height: 1024,
  },
  contact: {
    alt: 'Exponential Marketing Agency client relations specialist speaking with a brand partner by phone at our Kilimani, Nairobi office desk',
    width: 1672,
    height: 941,
  },
} as const satisfies Record<string, HeroSeoTextMeta>;
