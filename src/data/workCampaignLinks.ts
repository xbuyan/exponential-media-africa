import type { PortfolioCategory } from '../types/cms';

export type CampaignWorkStream =
  | 'Influencer Marketing'
  | 'Social Media Management'
  | 'Content Creation & Marketing';

export interface CampaignWorkLink {
  id: string;
  stream: CampaignWorkStream;
  portfolioCategory: PortfolioCategory;
  title: string;
  brand: string;
  creatorOrChannel: string;
  platform: 'Instagram' | 'TikTok';
  url: string;
  imageUrl: string;
  imageAlt: string;
  imageFit?: 'cover' | 'contain';
  projectSlug: string;
  relatedProjectSlugs?: string[];
}

export const WORK_CAMPAIGN_LINKS: CampaignWorkLink[] = [
  {
    id: 'inf-holy-dave-pepsi',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Holy Dave — Pepsi Kenyan Market Entry',
    brand: 'Pepsi Kenya',
    creatorOrChannel: 'Holy Dave',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DIyJtkcqIsb/?evlk=M2Z0aWhyMjBsbXdu',
    imageUrl: '/assets/profile/work/campaigns/inf-holy-dave-pepsi.jpg',
    imageAlt: 'Holy Dave campaign reel for the Pepsi Kenyan Market Entry collaboration',
    projectSlug: 'pepsi-kenya-market-entry-influencer-campaign',
  },
  {
    id: 'inf-holy-dave-pizza-inn',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Holy Dave — Pizza Inn',
    brand: 'Pizza Inn',
    creatorOrChannel: 'Holy Dave',
    platform: 'Instagram',
    url: 'https://www.instagram.com/p/DCj0W52Kmnk/',
    imageUrl: '/assets/profile/work/campaigns/inf-holy-dave-pizza-inn.jpg',
    imageAlt: 'Holy Dave influencer campaign feature for Pizza Inn Kenya',
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['pizza-inn-galitos-gtc-mall-nakuru-launches'],
  },
  {
    id: 'inf-krisbabby-stop-and-shop',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Krisbabby — Stop & Shop',
    brand: 'Stop & Shop',
    creatorOrChannel: 'Krisbabby',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DBLE-gvIQye/',
    imageUrl: '/assets/profile/work/retail-select-creators.jpg',
    imageAlt: 'Krisbabby promotional retail reel for Stop & Shop Kenya',
    projectSlug: 'marhaba-stop-and-shop-shell-select-retail-campaigns',
  },
  {
    id: 'inf-shawwry-of-food-grill-shack',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Shawwry of Food — Grill Shack',
    brand: 'The Grill Shack',
    creatorOrChannel: 'Shawwry of Food',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DCMYhRBNVXO/',
    imageUrl: '/assets/profile/work/campaigns/inf-shawwry-of-food-grill-shack.jpg',
    imageAlt: 'Shawwry of Food culinary reel showcasing The Grill Shack menu',
    projectSlug: 'grill-shack-lifestyle-food-influencer-campaigns',
  },
  {
    id: 'inf-cera-imani-ocean-basket',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Cera Imani — Ocean Basket',
    brand: 'Ocean Basket',
    creatorOrChannel: 'Cera Imani',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DDhGcIKiFK5/',
    imageUrl: '/assets/profile/work/campaigns/inf-cera-imani-ocean-basket.jpg',
    imageAlt: 'Cera Imani dining experience reel for Ocean Basket Westgate',
    projectSlug: 'ocean-basket-westgate-influencer-engagement',
  },
  {
    id: 'inf-rhoda-mboya-chicken-inn',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Rhoda Mboya — Chicken Inn',
    brand: 'Chicken Inn',
    creatorOrChannel: 'Rhoda Mboya',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DJrPGK6oWHX/',
    imageUrl: '/assets/profile/work/campaigns/inf-rhoda-mboya-chicken-inn.jpg',
    imageAlt: 'Rhoda Mboya influencer campaign reel for Chicken Inn Kenya',
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'inf-nduta-mwega-chicken-inn',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Nduta Mwega — Chicken Inn',
    brand: 'Chicken Inn',
    creatorOrChannel: 'Nduta Mwega',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DJzEFx-ofEK/',
    imageUrl: '/assets/profile/work/campaigns/inf-nduta-mwega-chicken-inn.jpg',
    imageAlt: 'Nduta Mwega creator spotlight for Chicken Inn Kenya',
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'inf-watts-family-ocean-basket',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Watts Family — Ocean Basket',
    brand: 'Ocean Basket',
    creatorOrChannel: 'Watts Family',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DK64GIrsgt-/?gwpx=b2F0OHg0dXpkdmRw',
    imageUrl: '/assets/profile/work/campaigns/inf-watts-family-ocean-basket.jpg',
    imageAlt: 'Watts Family dining showcase reel at Ocean Basket Westgate Mall',
    projectSlug: 'ocean-basket-westgate-influencer-engagement',
  },
  {
    id: 'inf-nadia-albana-ocean-basket',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Nadia Albana — Ocean Basket',
    brand: 'Ocean Basket',
    creatorOrChannel: 'Nadia Albana',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DMFwIn9s3Yg/?cnvx=aXJrYm0zeWJmbjE3',
    imageUrl: '/assets/profile/work/campaigns/inf-nadia-albana-ocean-basket.jpg',
    imageAlt: 'Nadia Albana menu and hospitality reel for Ocean Basket Westgate',
    projectSlug: 'ocean-basket-westgate-influencer-engagement',
  },
  {
    id: 'inf-wapendwa-muziki',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Wapendwa Muziki — Ocean Basket',
    brand: 'Ocean Basket',
    creatorOrChannel: 'Wapendwa Muziki',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DHDPrvOIiY4/?gwpx=YnExenZnNWU4bHRz',
    imageUrl: '/assets/profile/work/campaigns/inf-wapendwa-muziki.jpg',
    imageAlt: 'Wapendwa Muziki seafood dining collaboration reel for Ocean Basket',
    projectSlug: 'ocean-basket-westgate-influencer-engagement',
    relatedProjectSlugs: ['pepsi-kenya-market-entry-influencer-campaign'],
  },
  {
    id: 'inf-nduta-mwega-marhaba',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Nduta Mwega — Marhaba',
    brand: 'Marhaba',
    creatorOrChannel: 'Nduta Mwega',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DBJlP6uocUY/?cnvx=MTVjNHVqcWd5MjNtaQ==',
    imageUrl: '/assets/profile/work/campaigns/inf-nduta-mwega-marhaba.jpg',
    imageAlt: 'Nduta Mwega influencer campaign reel for Marhaba retail',
    projectSlug: 'marhaba-stop-and-shop-shell-select-retail-campaigns',
  },
  {
    id: 'inf-its-malu-shell-select',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: "It's Malu — Shell Select",
    brand: 'Shell Select',
    creatorOrChannel: "It's Malu",
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DBf_lwxNG1N/?bqrl=MWhnZnpoNzZkdDk2NA==',
    imageUrl: '/assets/profile/work/campaigns/inf-its-malu-shell-select.jpg',
    imageAlt: "It's Malu convenience retail promotion reel for Shell Select",
    projectSlug: 'marhaba-stop-and-shop-shell-select-retail-campaigns',
  },
  {
    id: 'inf-zakiah-salim-galitos',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: "Zakiah Salim — Galito's",
    brand: "Galito's",
    creatorOrChannel: 'Zakiah Salim',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DcgUzcCK_Yq/?gwpx=NDdnNWFkMHV0em9v',
    imageUrl: '/assets/profile/work/campaigns/inf-zakiah-salim-galitos.jpg',
    imageAlt: "Zakiah Salim creator spotlight reel for Galito's Kenya",
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'inf-hellen-sein-galitos',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: "Hellen Sein — Galito's",
    brand: "Galito's",
    creatorOrChannel: 'Hellen Sein',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DVFw5olDJiv/?avpt=MTZybGg3bWN1OGtzcA==',
    imageUrl: '/assets/profile/work/campaigns/inf-hellen-sein-galitos.jpg',
    imageAlt: "Hellen Sein influencer campaign reel for Galito's Kenya",
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'inf-shanice-wanjira-creamy-inn',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: 'Shanice Wanjira — Creamy Inn',
    brand: 'Creamy Inn',
    creatorOrChannel: 'Shanice Wanjira',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DQJ4BRBCAvu/?knvt=Z2p3dmR3Zm5weW1l',
    imageUrl: '/assets/profile/work/campaigns/inf-shanice-wanjira-creamy-inn.jpg',
    imageAlt: 'Shanice Wanjira dessert creator reel for Creamy Inn Kenya',
    projectSlug: 'simbisa-qsr-influencer-campaigns',
  },
  {
    id: 'inf-ikoh-roz-bakers-inn',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: "Ikoh Roz — Baker's Inn",
    brand: "Baker's Inn",
    creatorOrChannel: 'Ikoh Roz',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DB3YjZmtTVj/?gwpx=MWcwOTg0cmkwcWFjdA==',
    imageUrl: '/assets/profile/work/campaigns/inf-ikoh-roz-bakers-inn.jpg',
    imageAlt: "Ikoh Roz influencer collaboration reel for Baker's Inn Kenya",
    projectSlug: 'simbisa-qsr-influencer-campaigns',
  },
  {
    id: 'inf-laura-nani-galitos',
    stream: 'Influencer Marketing',
    portfolioCategory: 'Influencer Campaigns',
    title: "Laura Nani — Galito's",
    brand: "Galito's",
    creatorOrChannel: 'Laura Nani',
    platform: 'Instagram',
    url: 'https://www.instagram.com/reel/DUzwzNnjANr/?hvrq=MTlncDJwaGM3cGlreg==',
    imageUrl: '/assets/profile/work/campaigns/inf-laura-nani-galitos.jpg',
    imageAlt: "Laura Nani creator reel for Galito's Kenya",
    projectSlug: 'simbisa-qsr-influencer-campaigns',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'smm-merican-limited-instagram',
    stream: 'Social Media Management',
    portfolioCategory: 'Digital Marketing',
    title: 'Merican Limited — Instagram',
    brand: 'Merican Limited',
    creatorOrChannel: '@merican.limited',
    platform: 'Instagram',
    url: 'https://www.instagram.com/merican.limited?cnvx=MW04ZHBpbHEwanc5NQ==',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_8.51.31_AM_c8a32d2c.jpeg',
    imageAlt: 'Merican Limited managed Instagram channel and brand presence',
    imageFit: 'contain',
    projectSlug: 'qsr-and-merican-social-media-management',
  },
  {
    id: 'smm-pizza-inn-tiktok',
    stream: 'Social Media Management',
    portfolioCategory: 'Digital Marketing',
    title: 'Pizza Inn — TikTok',
    brand: 'Pizza Inn Kenya',
    creatorOrChannel: '@pizzainn_ke',
    platform: 'TikTok',
    url: 'https://www.tiktok.com/@pizzainn_ke?_r=1&_t=ZS-9BjCtwlAnH4',
    imageUrl: '/assets/profile/work/campaigns/smm-pizza-inn-tiktok.jpg',
    imageAlt: 'Pizza Inn Kenya managed TikTok channel and promotional storytelling',
    imageFit: 'contain',
    projectSlug: 'qsr-and-merican-social-media-management',
    relatedProjectSlugs: ['pizza-inn-galitos-gtc-mall-nakuru-launches'],
  },
  {
    id: 'smm-chicken-inn-tiktok',
    stream: 'Social Media Management',
    portfolioCategory: 'Digital Marketing',
    title: 'Chicken Inn — TikTok',
    brand: 'Chicken Inn Kenya',
    creatorOrChannel: '@chickeninn_ke',
    platform: 'TikTok',
    url: 'https://www.tiktok.com/@chickeninn_ke?_r=1&_t=ZS-9BjCwdGtm2G',
    imageUrl: '/assets/profile/work/campaigns/smm-chicken-inn-tiktok.jpg',
    imageAlt: 'Chicken Inn Kenya managed TikTok channel and community engagement',
    imageFit: 'contain',
    projectSlug: 'qsr-and-merican-social-media-management',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'smm-galitos-tiktok',
    stream: 'Social Media Management',
    portfolioCategory: 'Digital Marketing',
    title: "Galito's — TikTok",
    brand: "Galito's Kenya",
    creatorOrChannel: '@galitos_kenya',
    platform: 'TikTok',
    url: 'https://www.tiktok.com/@galitos_kenya?_r=1&_t=ZS-9BjD16RL9Km',
    imageUrl: '/assets/profile/work/campaigns/smm-galitos-tiktok.jpg',
    imageAlt: "Galito's Kenya managed TikTok channel and flame-grilled campaigns",
    imageFit: 'contain',
    projectSlug: 'qsr-and-merican-social-media-management',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'cnt-tiktok-reel-01',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: "Galito's — Fresh Salad Series",
    brand: "Galito's Kenya",
    creatorOrChannel: '@galitos_kenya',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBLTfdH/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-01.jpg',
    imageAlt: "Galito's Kenya commercial salad content reel produced by Exponential Marketing Agency",
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'cnt-tiktok-reel-02',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: "Galito's — 30 Years Flame-Grilled",
    brand: "Galito's Kenya",
    creatorOrChannel: '@galitos_kenya',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBNJfp9/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-02.jpg',
    imageAlt: "Galito's 30th anniversary flame-grilled commercial reel on TikTok",
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['galitos-launch-sauce-sampling-activations'],
  },
  {
    id: 'cnt-tiktok-reel-03',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: 'Chicken Inn — 8-Piecer Festive Feast',
    brand: 'Chicken Inn Kenya',
    creatorOrChannel: '@chickeninn_ke',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBNyUgj/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-03.jpg',
    imageAlt: 'Chicken Inn Kenya Festive Feast short-form video production reel',
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'cnt-tiktok-reel-04',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: 'Chicken Inn — Dishes & Cravings Edit',
    brand: 'Chicken Inn Kenya',
    creatorOrChannel: '@chickeninn_ke',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBN84QJ/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-04.jpg',
    imageAlt: 'Chicken Inn Kenya culinary showcase video reel on TikTok',
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'cnt-tiktok-reel-05',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: 'Chicken Inn — Lifestyle Story Reel',
    brand: 'Chicken Inn Kenya',
    creatorOrChannel: '@chickeninn_ke',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBNUnTJ/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-05.jpg',
    imageAlt: 'Chicken Inn Kenya branded lifestyle video storytelling reel',
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['chicken-inn-retail-events-mall-activations'],
  },
  {
    id: 'cnt-tiktok-reel-06',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: 'Pizza Inn — Terrific Tuesday Offer',
    brand: 'Pizza Inn Kenya',
    creatorOrChannel: '@pizzainn_ke',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBN9r5G/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-06.jpg',
    imageAlt: 'Pizza Inn Kenya Terrific Tuesday promotional motion reel on TikTok',
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['pizza-inn-galitos-gtc-mall-nakuru-launches'],
  },
  {
    id: 'cnt-tiktok-reel-07',
    stream: 'Content Creation & Marketing',
    portfolioCategory: 'Commercial Production',
    title: 'Pizza Inn — Big Bites Promo Edit',
    brand: 'Pizza Inn Kenya',
    creatorOrChannel: '@pizzainn_ke',
    platform: 'TikTok',
    url: 'https://vt.tiktok.com/ZSsBNwU2G/',
    imageUrl: '/assets/profile/work/campaigns/cnt-tiktok-reel-07.jpg',
    imageAlt: 'Pizza Inn Kenya Big Bites comedy & product reel on TikTok',
    projectSlug: 'content-creation-tecno-big5-qsr-production',
    relatedProjectSlugs: ['pizza-inn-galitos-gtc-mall-nakuru-launches'],
  },
];

export const CAMPAIGN_WORK_STREAMS: readonly CampaignWorkStream[] = [
  'Influencer Marketing',
  'Social Media Management',
  'Content Creation & Marketing',
] as const;

export const SERVICE_SLUG_TO_CAMPAIGN_STREAM: Record<string, CampaignWorkStream> = {
  'influencer-marketing': 'Influencer Marketing',
  'social-media-management': 'Social Media Management',
  'content-creation-and-marketing': 'Content Creation & Marketing',
};

export function interleaveCampaignLinks(
  links: readonly CampaignWorkLink[]
): CampaignWorkLink[] {
  const buckets = CAMPAIGN_WORK_STREAMS.map((stream) =>
    links.filter((item) => item.stream === stream)
  ).filter((bucket) => bucket.length > 0);

  if (buckets.length <= 1) return [...links];

  const firstRound = buckets.map((bucket) => bucket[0]);
  const remainingBuckets = buckets.map((bucket) => bucket.slice(1));

  let dominantIdx = 0;
  for (let i = 1; i < remainingBuckets.length; i += 1) {
    if (remainingBuckets[i].length > remainingBuckets[dominantIdx].length) {
      dominantIdx = i;
    }
  }

  const dominantRest = remainingBuckets[dominantIdx];
  const otherBuckets = remainingBuckets.filter((_, idx) => idx !== dominantIdx);
  const alternatingOthers: CampaignWorkLink[] = [];
  const maxOtherLen = Math.max(0, ...otherBuckets.map((b) => b.length));
  for (let i = 0; i < maxOtherLen; i += 1) {
    for (const bucket of otherBuckets) {
      if (i < bucket.length) alternatingOthers.push(bucket[i]);
    }
  }

  const weightedRest = [
    ...dominantRest.map((item, idx) => ({
      item,
      weight: (idx + 0.5) / dominantRest.length,
      priority: 0,
    })),
    ...alternatingOthers.map((item, idx) => ({
      item,
      weight: (idx + 0.5) / alternatingOthers.length,
      priority: 1,
    })),
  ]
    .sort((a, b) => a.weight - b.weight || a.priority - b.priority)
    .map((entry) => entry.item);

  return [...firstRound, ...weightedRest];
}

export function getCampaignLinksByStream(
  stream: 'All' | CampaignWorkStream,
  links: readonly CampaignWorkLink[] = WORK_CAMPAIGN_LINKS
): CampaignWorkLink[] {
  if (stream === 'All') return interleaveCampaignLinks(links);
  return links.filter((item) => item.stream === stream);
}

export function getCampaignLinksForService(serviceSlug: string): CampaignWorkLink[] {
  const normalized = serviceSlug.trim().replace(/\/+$/, '').toLowerCase();
  const stream = SERVICE_SLUG_TO_CAMPAIGN_STREAM[normalized];
  if (!stream) return [];
  return WORK_CAMPAIGN_LINKS.filter((item) => item.stream === stream);
}

export function getCampaignLinksForProject(slug: string): CampaignWorkLink[] {
  const normalized = slug.trim().replace(/\/+$/, '');
  return WORK_CAMPAIGN_LINKS.filter(
    (item) =>
      item.projectSlug === normalized ||
      (item.relatedProjectSlugs?.includes(normalized) ?? false)
  );
}

export function filterCampaignLinksByPortfolioCategory(
  category: 'All' | PortfolioCategory
): CampaignWorkLink[] {
  if (category === 'All') return WORK_CAMPAIGN_LINKS;
  return WORK_CAMPAIGN_LINKS.filter((item) => item.portfolioCategory === category);
}
