import React, { useState } from 'react';
import {
  ArrowRight,
  Globe2,
  Layers,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { CountryFlag } from '../components/CountryFlag';
import { LandingHero } from '../components/LandingHero';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { WorldwidePartnersMarquee } from '../components/WorldwidePartnersMarquee';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { EXECUTIVE_DIRECTOR_PORTRAIT, PAGE_HERO_SEO } from '../data/pageHeroes';
import { CORE_VALUES, TERRITORY_MARKETS } from '../data/seedData';
import { CORE_SIX_SERVICES, getServiceSlug } from '../lib/portfolio';
import { splitHeroHeadline } from '../lib/headline';

const MARKET_SHAPES = [
  {
    cardShape: 'rounded-tl-[44px] rounded-tr-xl rounded-br-[44px] rounded-bl-xl',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tl-[28px] rounded-br-[28px] bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    ringHover: 'group-hover:-rotate-90 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-t-[40px] rounded-b-xl',
    accentShape: '-right-5 -bottom-5 w-20 h-20 rounded-full bg-white/12',
    frameHover: 'group-hover:rotate-90',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-xl rounded-tr-[44px] rounded-br-xl rounded-bl-[44px]',
    accentShape: '-right-3 -bottom-3 w-18 h-18 rounded-2xl rotate-12 bg-white/12',
    frameHover: 'group-hover:-rotate-90',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-[36px] rounded-tr-[36px] rounded-br-[44px] rounded-bl-xl',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tr-[30px] rounded-bl-[30px] bg-white/12',
    frameHover: 'group-hover:rotate-180',
    ringHover: 'group-hover:-rotate-180 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-xl rounded-tr-[40px] rounded-br-[40px] rounded-bl-[36px]',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-t-full bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
] as const;

const WHY_SHAPES = [
  {
    Icon: Layers,
    cardShape: 'rounded-tl-[44px] rounded-tr-xl rounded-br-[44px] rounded-bl-xl',
    badgeShape: 'rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tl-[30px] rounded-br-[30px] bg-white/12',
    frameHover: 'group-hover:rotate-90',
    iconHover: 'group-hover:-rotate-90 group-hover:scale-110',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    Icon: Globe2,
    cardShape: 'rounded-t-[40px] rounded-b-xl',
    badgeShape: 'rounded-full',
    accentShape: '-right-5 -bottom-5 w-20 h-20 rounded-full bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    iconHover: 'group-hover:-rotate-45 group-hover:scale-110',
    ringHover: 'group-hover:-rotate-90 group-hover:scale-125',
  },
  {
    Icon: Users,
    cardShape: 'rounded-tl-xl rounded-tr-[44px] rounded-br-xl rounded-bl-[44px]',
    badgeShape: 'rounded-tr-2xl rounded-bl-2xl rounded-tl-sm rounded-br-sm',
    accentShape: '-right-3 -bottom-3 w-18 h-18 rounded-2xl rotate-12 bg-white/12',
    frameHover: 'group-hover:-rotate-90',
    iconHover: 'group-hover:rotate-12 group-hover:scale-110',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
  {
    Icon: TrendingUp,
    cardShape: 'rounded-tl-xl rounded-tr-[40px] rounded-br-[40px] rounded-bl-[36px]',
    badgeShape: 'rounded-xl',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-t-full bg-white/12',
    frameHover: 'group-hover:rotate-45',
    iconHover: 'group-hover:-rotate-12 group-hover:scale-110',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
] as const;

interface AboutPageProps {
  onNavigate: (path: string) => void;
  onOpenInquiry: () => void;
}

interface LeadershipSlot {
  id: string;
  name: string;
  role: string;
  division: string;
  bio: string;
  photoUrl?: string;
}

const DEFAULT_LEADERSHIP_SLOTS: LeadershipSlot[] = [
  {
    id: 'exec-duncan-aboka',
    name: 'Duncan Aboka',
    role: 'Managing Director',
    division: 'Executive Leadership',
    bio: 'Leads agency strategy and client partnerships, aligning teams and resources to deliver projects from brief through execution.',
    photoUrl: EXECUTIVE_DIRECTOR_PORTRAIT,
  },
  {
    id: 'sam-osewe',
    name: 'Sam Osewe',
    role: 'Regional Director Operations',
    division: 'Operations',
    bio: 'Oversees regional operations, coordinating people, resources, and timelines to keep client projects moving smoothly.',
    photoUrl: '/assets/profile/team/sam-osewe.jpg',
  },
  {
    id: 'ann-glory-wambui',
    name: 'Ann Glory Wambui',
    role: 'Account Manager',
    division: 'Client Services',
    bio: 'Manages client communication and account priorities, keeping briefs and deliverables aligned with project goals.',
    photoUrl: '/assets/profile/team/ann-glory-wambui.jpg',
  },
  {
    id: 'sharon-odeko',
    name: 'Sharon Odeko',
    role: 'Business Operations Lead',
    division: 'Operations',
    bio: 'Leads business operations and internal coordination, helping teams stay organized and resourced throughout client projects.',
    photoUrl: '/assets/profile/team/sharon-odeko.jpg',
  },
];

export function AboutPage({ onNavigate, onOpenInquiry }: AboutPageProps) {
  const { teamMembers, clientLogos } = useCms();
  const { t, localizeValue, localizeMarket, localizeTeamSlot, localizeServiceBySlug } = useLanguage();
  const [activeValueId, setActiveValueId] = useState(CORE_VALUES[0].id);
  const [activeMarketCountry, setActiveMarketCountry] = useState<string | null>(null);
  const [activeReasonTitle, setActiveReasonTitle] = useState<string | null>(null);

  const rawSelectedValue = CORE_VALUES.find((v) => v.id === activeValueId) || CORE_VALUES[0];
  const selectedValue = localizeValue(rawSelectedValue);

  const teamSlots: LeadershipSlot[] = DEFAULT_LEADERSHIP_SLOTS.map((slot) => {
    const cmsMember = teamMembers.find(
      (member) =>
        member.id === slot.id ||
        member.name.trim().toLowerCase() === slot.name.toLowerCase()
    );

    return localizeTeamSlot({
      ...slot,
      photoUrl: slot.photoUrl || cmsMember?.photoUrl,
    });
  });

  const { lead: heroLead, accent: heroAccent } = splitHeroHeadline(t.about.heroTitle);

  return (
    <div>
      <SeoHead
        title={t.seo.aboutTitle}
        description={t.seo.aboutDescription}
        path="/about"
        imageUrl={PAGE_HERO_SEO.about.url}
        imageAlt={PAGE_HERO_SEO.about.alt}
        imageWidth={PAGE_HERO_SEO.about.width}
        imageHeight={PAGE_HERO_SEO.about.height}
        schemaType="AboutPage"
        breadcrumbName={t.nav.about}
      />

      <LandingHero
        imageUrl={PAGE_HERO_SEO.about.url}
        imageAlt={PAGE_HERO_SEO.about.alt}
        imageWidth={PAGE_HERO_SEO.about.width}
        imageHeight={PAGE_HERO_SEO.about.height}
        headlineLead={heroLead}
        headlineAccent={heroAccent}
        subtitle={t.about.heroSubtitle}
      >
        <button
          type="button"
          onClick={onOpenInquiry}
          className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shadow-sm"
        >
          <span>{t.about.startProject}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </LandingHero>

      <section className="bg-[#B81118] text-white py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <Reveal variant="slide-left" className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
              {t.about.whoWeAre}
            </h2>
            <p className="text-base sm:text-lg text-white/95 leading-relaxed">
              {t.about.whoWeAreP1}
            </p>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed">
              {t.about.whoWeAreP2}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-colors"
              >
                <span>{t.about.exploreSixServices}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-white/80 transition-colors"
              >
                <span>{t.nav.letsTalk}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>

          <Reveal variant="slide-down" delayMs={90} className="lg:col-span-6">
            <figure className="space-y-3">
              <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/25 bg-[#1A0809] shadow-[0_20px_50px_rgba(0,0,0,0.22)]">
                <OptimizedImage
                  src={PAGE_HERO_SEO.aboutWhoWeAre.url}
                  alt={PAGE_HERO_SEO.aboutWhoWeAre.alt}
                  width={PAGE_HERO_SEO.aboutWhoWeAre.width}
                  height={PAGE_HERO_SEO.aboutWhoWeAre.height}
                  containerClassName="w-full h-full bg-[#1A0809]"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <figcaption className="text-xs sm:text-sm text-white/85 leading-relaxed">
                {t.about.whoWeAreCaption}
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14">
            <Reveal variant="slide-left" className="space-y-3 rounded-2xl bg-[#FAF5F5] p-8 border border-[#B81118]/10">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.about.ourVision}
              </h2>
              <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {t.about.visionBody}
              </p>
            </Reveal>
            <Reveal variant="slide-down" delayMs={90} className="space-y-3 rounded-2xl bg-[#FAF5F5] p-8 border border-[#B81118]/10">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.about.ourMission}
              </h2>
              <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {t.about.missionBody}
              </p>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delayMs={120} className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-colors"
            >
              <span>{t.about.exploreWorkCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B81118] hover:text-[#ED1B24] transition-colors"
            >
              <span>{t.nav.letsTalk}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <Reveal variant="slide-left" className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance]">
                {t.about.coreValues}
              </h2>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                {t.about.coreValuesIntro}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-colors"
                >
                  <span>{t.about.startProject}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            <Reveal variant="slide-down" delayMs={90} className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap gap-3" role="tablist" aria-label={t.about.coreValues}>
                {CORE_VALUES.map((rawVal) => {
                  const val = localizeValue(rawVal);
                  const active = val.id === selectedValue.id;
                  return (
                    <button
                      key={val.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveValueId(val.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-sm transition-colors ${
                        active
                          ? 'bg-white text-[#9E0E15] font-bold'
                          : 'bg-[#9E0E15]/70 text-white/85 hover:text-white hover:bg-[#9E0E15] font-medium'
                      }`}
                    >
                      <span className="font-bold">{rawVal.letter}</span>
                      <span>·</span>
                      <span>{val.title}</span>
                    </button>
                  );
                })}
              </div>

              <div
                key={selectedValue.id}
                className="route-enter rounded-2xl bg-[#9E0E15]/60 border border-white/15 p-6 sm:p-8 space-y-2"
              >
                <h3 className="text-2xl sm:text-3xl font-display font-bold text-white">
                  {selectedValue.title}
                </h3>
                <p className="text-base sm:text-lg font-medium text-white leading-relaxed">
                  {selectedValue.summary}
                </p>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {selectedValue.detail}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <Reveal variant="slide-left">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.about.ourMarkets}
              </h2>
            </Reveal>
            <Reveal variant="slide-down" delayMs={80}>
              <button
                type="button"
                onClick={onOpenInquiry}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.about.discussMarketCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {TERRITORY_MARKETS.map((rawMarket, idx) => {
              const market = localizeMarket(rawMarket);
              const shape = MARKET_SHAPES[idx % MARKET_SHAPES.length];
              const isSelected = activeMarketCountry === rawMarket.country;
              return (
                <Reveal
                  key={rawMarket.country}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                  delayMs={idx * 70}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActiveMarketCountry((prev) =>
                        prev === rawMarket.country ? null : rawMarket.country
                      )
                    }
                    className={`group relative overflow-hidden w-full text-left flex flex-col justify-start gap-4 p-6 h-full text-white ${shape.cardShape} bg-gradient-to-br from-[#B81118] via-[#B81118] to-[#8B0B11] hover:from-[#ED1B24] hover:to-[#B81118] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 shadow-sm hover:shadow-[0_18px_36px_rgba(184,17,24,0.28)] cursor-pointer ${
                      isSelected ? '-translate-y-1.5 ring-2 ring-[#ED1B24] ring-offset-2' : ''
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-7 -bottom-7 w-28 h-28 rounded-full border-2 border-dashed border-white/20 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.ringHover} ${
                        isSelected ? 'scale-125 rotate-90' : ''
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.accentShape} ${shape.frameHover} ${
                        isSelected ? 'rotate-90 scale-110' : ''
                      }`}
                    />

                    <div className="relative z-10 flex items-center gap-3">
                      <div
                        className={`relative shrink-0 inline-flex items-center justify-center rounded-md overflow-hidden border border-white/30 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                          isSelected ? 'scale-105 ring-2 ring-white/50' : ''
                        }`}
                      >
                        <CountryFlag country={rawMarket.country} className="w-12 h-8 block" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-display font-bold text-white leading-tight">
                          {market.country}
                        </h3>
                        <div className="text-xs font-bold text-white/90 leading-snug mt-0.5">
                          {market.role}
                        </div>
                      </div>
                    </div>

                    <p className="relative z-10 text-sm text-white/85 leading-relaxed">
                      {market.notes}
                    </p>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section id="team" className="bg-[#B81118] text-white py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <Reveal variant="slide-left" className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.about.ourTeam}
              </h2>
              <p className="text-base sm:text-lg text-white/95 leading-relaxed">
                {t.about.ourTeamIntro}
              </p>
            </Reveal>
            <Reveal variant="slide-down" delayMs={80} className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/team')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.about.meetTeamCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamSlots.map((member, idx) => (
              <Reveal
                key={member.id}
                variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                delayMs={idx * 75}
              >
                <article className="flex flex-col transition-transform duration-300 hover:-translate-y-1">
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg mb-4 bg-[#9E0E15] border border-white/20 flex flex-col items-center justify-center">
                    {member.photoUrl ? (
                      <OptimizedImage
                        src={member.photoUrl}
                        alt={`${member.name} — ${member.role}`}
                        width={600}
                        height={800}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-3 text-white/90 px-6 text-center">
                        <User className="w-12 h-12 stroke-[1.25]" aria-hidden="true" />
                        <span className="text-xs font-semibold tracking-wide uppercase">
                          {member.division}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white/85 mb-0.5">{member.role}</div>
                  <h3 className="text-xl font-display font-bold text-white mb-1">
                    {member.name}
                  </h3>
                  <p className="text-sm text-white/90 leading-relaxed line-clamp-3">{member.bio}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] pt-16 pb-10 md:pt-20 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <Reveal variant="slide-left" className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.about.whyChooseUs}
              </h2>
              <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {t.about.whyChooseUsIntro}
              </p>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.about.exploreSixServices}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {t.about.whyReasons.map((reason, idx) => {
              const shape = WHY_SHAPES[idx % WHY_SHAPES.length];
              const Icon = shape.Icon;
              const isSelected = activeReasonTitle === reason.title;
              return (
                <Reveal
                  key={reason.title}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                  delayMs={idx * 75}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActiveReasonTitle((prev) =>
                        prev === reason.title ? null : reason.title
                      )
                    }
                    className={`group relative overflow-hidden w-full text-left flex flex-col justify-between gap-5 p-6 h-full text-white ${shape.cardShape} bg-gradient-to-br from-[#B81118] via-[#B81118] to-[#8B0B11] hover:from-[#ED1B24] hover:to-[#B81118] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 shadow-sm hover:shadow-[0_18px_36px_rgba(184,17,24,0.28)] cursor-pointer ${
                      isSelected ? '-translate-y-1.5 ring-2 ring-[#ED1B24] ring-offset-2' : ''
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -right-8 -bottom-8 w-32 h-32 rounded-full border-2 border-dashed border-white/20 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.ringHover} ${
                        isSelected ? 'scale-125 rotate-90' : ''
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.accentShape} ${shape.frameHover} ${
                        isSelected ? 'rotate-90 scale-110' : ''
                      }`}
                    />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <div
                        className={`inline-flex items-center justify-center w-12 h-12 ${shape.badgeShape} bg-white/15 border border-white/25 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.frameHover} ${
                          isSelected ? 'rotate-90 bg-white/25' : ''
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.iconHover}`}
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-xs font-bold tracking-wider text-white/75 group-hover:text-white transition-colors tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2">
                      <h3 className="text-lg font-display font-bold text-white leading-snug">
                        {reason.title}
                      </h3>
                      <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                        {reason.detail}
                      </p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>

          <Reveal variant="slide-left" delayMs={100} className="pt-1 flex flex-wrap gap-x-6 gap-y-2">
            {CORE_SIX_SERVICES.map((srv) => {
              const slug = getServiceSlug(srv);
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onNavigate(`/services/${slug}`)}
                  className="text-xs sm:text-sm font-semibold text-[#B81118] hover:text-[#ED1B24] transition-colors"
                >
                  {localizeServiceBySlug(slug, srv)}
                </button>
              );
            })}
          </Reveal>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WorldwidePartnersMarquee logos={clientLogos} surface="red" />
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Reveal variant="slide-left">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118] mb-2">
              {t.about.partnerHeading}
            </h2>
            <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
              {t.about.partnerBody}
            </p>
          </Reveal>
          <Reveal variant="slide-down" delayMs={80}>
            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <span>{t.about.startProject}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
