import servicesActivationImg from '../assets/images/division_marketing_activation_1794567085837.jpg';
import { PAGE_HERO_SEO_DESCRIPTIONS, type HeroSeoTextMeta } from './heroSeoMetadata';

export const PAGE_HERO_IMAGES = {
  home: '/assets/aistudio/Branded_Red_and_White_Business_Portrait_afacfb67.png',
  about: '/assets/aistudio/Modern_Exponential_Marketing_Office_Scene_038baeb0.png',
  aboutWhoWeAre: '/assets/aistudio/Exponential_Marketing_Agency_Reception_e3c86373.png',
  team: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_8.47.38_AM_8a2a1659.jpeg',
  services: servicesActivationImg,
  work: '/assets/aistudio/Collaborative_Marketing_Team_Workspace_b6936a6d.png',
  insights: '/assets/aistudio/Thoughtful_Tech_Workspace_with_Branded_Mug_09966d73.png',
  contact: '/assets/aistudio/Smiling_Marketing_Professional_on_a_Call_c1ec1df4.png',
} as const;

export interface HeroMediaMeta extends HeroSeoTextMeta {
  url: string;
}

export const PAGE_HERO_SEO = {
  home: { url: PAGE_HERO_IMAGES.home, ...PAGE_HERO_SEO_DESCRIPTIONS.home },
  about: { url: PAGE_HERO_IMAGES.about, ...PAGE_HERO_SEO_DESCRIPTIONS.about },
  aboutWhoWeAre: { url: PAGE_HERO_IMAGES.aboutWhoWeAre, ...PAGE_HERO_SEO_DESCRIPTIONS.aboutWhoWeAre },
  team: { url: PAGE_HERO_IMAGES.team, ...PAGE_HERO_SEO_DESCRIPTIONS.team },
  services: { url: PAGE_HERO_IMAGES.services, ...PAGE_HERO_SEO_DESCRIPTIONS.services },
  work: { url: PAGE_HERO_IMAGES.work, ...PAGE_HERO_SEO_DESCRIPTIONS.work },
  insights: { url: PAGE_HERO_IMAGES.insights, ...PAGE_HERO_SEO_DESCRIPTIONS.insights },
  contact: { url: PAGE_HERO_IMAGES.contact, ...PAGE_HERO_SEO_DESCRIPTIONS.contact },
} as const satisfies Record<keyof typeof PAGE_HERO_IMAGES, HeroMediaMeta>;

export const EXECUTIVE_DIRECTOR_PORTRAIT =
  '/assets/aistudio/WhatsApp_Image_2026-11-26_at_8.49.31_AM_fbdc108b.jpeg';
