import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Play,
} from 'lucide-react';
import deliveryStepStrategyImg from '../assets/images/delivery_step_strategy_1795684756090.jpg';
import deliveryStepCreativeImg from '../assets/images/delivery_step_creative_1795684754476.jpg';
import deliveryStepRolloutImg from '../assets/images/delivery_step_rollout_1795684755889.jpg';
import deliveryStepReportingImg from '../assets/images/delivery_step_reporting_1795684756237.jpg';
import { LandingHero } from '../components/LandingHero';
import { LiveCounter } from '../components/LiveCounter';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { WorldwidePartnersMarquee } from '../components/WorldwidePartnersMarquee';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { PAGE_HERO_SEO } from '../data/pageHeroes';
import { getArticleCardImageUrl } from '../data/cardImages';
import {
  CAMPAIGN_WORK_STREAMS,
  getCampaignLinksByStream,
  WORK_CAMPAIGN_LINKS,
  type CampaignWorkStream,
} from '../data/workCampaignLinks';
import { scrollCarouselElement, useMarqueeAutoScroll } from '../lib/carousel';
import { CORE_SERVICE_ROUTES, getServiceSlug } from '../lib/portfolio';
import { isSafeExternalHttpUrl } from '../lib/validation';

interface HomePageProps {
  onNavigate: (path: string) => void;
  onOpenInquiry: (preselectedService?: string) => void;
}

const DELIVERY_FLOW_STAGES = [
  {
    imageUrl: deliveryStepStrategyImg,
    cardShape: 'rounded-tl-[44px] rounded-tr-xl rounded-br-[44px] rounded-bl-xl',
    mediaShape: 'rounded-tl-[28px] rounded-br-[28px] rounded-tr-lg rounded-bl-lg',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tl-[28px] rounded-br-[28px] bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    ringHover: 'group-hover:-rotate-90 group-hover:scale-125',
  },
  {
    imageUrl: deliveryStepCreativeImg,
    cardShape: 'rounded-t-[40px] rounded-b-xl',
    mediaShape: 'rounded-t-[28px] rounded-b-lg',
    accentShape: '-right-5 -bottom-5 w-20 h-20 rounded-full bg-white/12',
    frameHover: 'group-hover:rotate-90',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    imageUrl: deliveryStepRolloutImg,
    cardShape: 'rounded-tl-xl rounded-tr-[44px] rounded-br-xl rounded-bl-[44px]',
    mediaShape: 'rounded-tr-[28px] rounded-bl-[28px] rounded-tl-lg rounded-br-lg',
    accentShape: '-right-3 -bottom-3 w-18 h-18 rounded-2xl rotate-12 bg-white/12',
    frameHover: 'group-hover:-rotate-90',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
  {
    imageUrl: deliveryStepReportingImg,
    cardShape: 'rounded-tl-xl rounded-tr-[40px] rounded-br-[40px] rounded-bl-[36px]',
    mediaShape: 'rounded-tr-[26px] rounded-br-[26px] rounded-bl-[24px] rounded-tl-lg',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-t-full bg-white/12',
    frameHover: 'group-hover:rotate-45',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
] as const;

export function HomePage({ onNavigate, onOpenInquiry }: HomePageProps) {
  const { settings, services, articles, testimonials, clientLogos } =
    useCms();
  const {
    t,
    localizeService,
    localizeArticle,
    localizeImpactMetric,
  } = useLanguage();

  const [activeStream, setActiveStream] = useState<'All' | CampaignWorkStream>('All');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<string | null>(null);
  const [counterReplayKeys, setCounterReplayKeys] = useState<Record<string, number>>({});
  const workTrackRef = useRef<HTMLDivElement>(null);
  const servicesTrackRef = useRef<HTMLDivElement>(null);
  const insightsTrackRef = useRef<HTMLDivElement>(null);

  const replayMetricCounter = (metricId: string) => {
    setCounterReplayKeys((prev) => ({
      ...prev,
      [metricId]: (prev[metricId] || 0) + 1,
    }));
  };

  const visibleRecentLinks = useMemo(() => {
    const safeLinks = WORK_CAMPAIGN_LINKS.filter((item) => isSafeExternalHttpUrl(item.url));
    return getCampaignLinksByStream(activeStream, safeLinks);
  }, [activeStream]);

  const orderedSixServices = useMemo(() => {
    const bySlug = new Map(
      services.map((srv) => [getServiceSlug(srv.title), srv])
    );
    return CORE_SERVICE_ROUTES.map((route) => {
      const matched = bySlug.get(route.slug);
      return {
        slug: route.slug,
        photoUrl: route.photoUrl,
        service: matched || {
          id: `core-${route.slug}`,
          division: 'marketing' as const,
          title: route.title,
          problemSolved: '',
          description: '',
          order: 0,
          status: 'published' as const,
          isDeleted: false,
        },
      };
    });
  }, [services]);

  useMarqueeAutoScroll(workTrackRef, {
    durationSeconds: Math.max(24, visibleRecentLinks.length * 4),
    enabled: visibleRecentLinks.length > 0,
    resetKey: activeStream,
  });

  const handleStreamSelect = (stream: 'All' | CampaignWorkStream) => {
    setActiveStream(stream);
    if (workTrackRef.current) {
      workTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const scrollLinearTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next'
  ) => {
    scrollCarouselElement(ref.current, direction);
  };

  const impactList = [
    settings.impactMetrics.brandsServed,
    settings.impactMetrics.geographicReach,
    settings.impactMetrics.projectsCompleted,
    settings.impactMetrics.campaignsExecuted,
    settings.impactMetrics.yearsExperience,
  ].filter((m) => m && !m.isPlaceholder);

  return (
    <div>
      <SeoHead
        title={t.seo.homeTitle}
        description={t.seo.homeDescription}
        keywords={t.seo.homeKeywords}
        path="/"
        imageUrl={PAGE_HERO_SEO.home.url}
        imageAlt={PAGE_HERO_SEO.home.alt}
        imageWidth={PAGE_HERO_SEO.home.width}
        imageHeight={PAGE_HERO_SEO.home.height}
      />

      <LandingHero
        imageUrl={PAGE_HERO_SEO.home.url}
        imageAlt={PAGE_HERO_SEO.home.alt}
        imageWidth={PAGE_HERO_SEO.home.width}
        imageHeight={PAGE_HERO_SEO.home.height}
        headlineLead={t.home.heroLine1}
        headlineAccent={t.home.heroLine2}
        subtitle={t.home.heroSubtitle}
      >
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={() => onOpenInquiry()}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shadow-sm"
          >
            <span>{t.home.grabCoffeeCta}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <a
            href="https://forms.gle/v5xzr645eZfXjsSv8"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 text-sm font-bold border border-white/80 text-white bg-[#7A090F]/25 hover:bg-white/15 rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shadow-sm"
          >
            <span>{t.home.fufuwaBiziCta}</span>
          </a>
        </div>
      </LandingHero>

      <section id="recent-work" className="bg-[#B81118] text-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <Reveal variant="slide-left">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.home.recentWorkHeading}
              </h2>
            </Reveal>

            <Reveal variant="slide-down" delayMs={70} className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div
                role="group"
                aria-label="Filter recent work by discipline"
                className="flex flex-wrap items-center gap-x-4 gap-y-1"
              >
                {(['All', ...CAMPAIGN_WORK_STREAMS] as const).map((stream) => {
                  const selected = activeStream === stream;
                  return (
                    <button
                      key={stream}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleStreamSelect(stream)}
                      className={`py-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
                        selected
                          ? 'text-white font-bold underline underline-offset-4'
                          : 'text-white/75 hover:text-white font-medium'
                      }`}
                    >
                      {stream === 'All' ? t.work.allStreamsLabel : stream}
                    </button>
                  );
                })}
              </div>
            </Reveal>
          </div>

          {visibleRecentLinks.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm sm:text-base text-white/90 mb-3">
                {t.home.noProjectsUnder}
              </p>
              <button
                type="button"
                onClick={() => handleStreamSelect('All')}
                className="px-4 py-2 text-xs font-bold bg-white text-[#9E0E15] rounded-md"
              >
                {t.home.showAllCategories}
              </button>
            </div>
          ) : (
            <Reveal variant="slide-left" delayMs={90}>
              <div
                key={activeStream}
                ref={workTrackRef}
                className="marquee-track route-enter overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3"
              >
                <div
                  className="flex flex-nowrap items-stretch gap-5 w-max animate-recent-work"
                  style={{
                    animationDuration: `${Math.max(20, visibleRecentLinks.length * 6)}s`,
                  }}
                >
                  {visibleRecentLinks.map((item) => (
                    <article
                      key={item.id}
                      className="relative w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 group flex flex-col rounded-xl p-2 -m-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] hover:-translate-y-1.5 hover:z-20 focus-within:scale-[1.04] focus-within:-translate-y-1.5 focus-within:z-20"
                    >
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-left w-full"
                      >
                        <div
                          className={
                            item.imageFit === 'contain'
                              ? 'relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-white p-4'
                              : 'relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]'
                          }
                        >
                          <OptimizedImage
                            src={item.imageUrl}
                            alt={item.imageAlt}
                            width={560}
                            height={420}
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                            containerClassName="w-full h-full"
                            className={
                              item.imageFit === 'contain'
                                ? 'w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none'
                                : 'w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none'
                            }
                          />
                        </div>
                      </a>

                      <div className="flex items-center gap-1.5">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-left min-w-0"
                        >
                          <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity">
                            {item.title}
                          </h3>
                        </a>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/work/${item.projectSlug}`)}
                          aria-label={`${t.work.viewCaseStudyLabel}: ${item.title}`}
                          title={t.work.viewCaseStudyLabel}
                          className="shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full text-white/85 hover:text-white hover:bg-white/15 transition-colors"
                        >
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}

                  {visibleRecentLinks.length > 3 &&
                    visibleRecentLinks.map((item) => (
                      <div key={`dup-${item.id}`} aria-hidden="true">
                        <article className="relative w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 group flex flex-col rounded-xl p-2 -m-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] hover:-translate-y-1.5 hover:z-20">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={-1}
                            className="block text-left w-full"
                          >
                            <div
                              className={
                                item.imageFit === 'contain'
                                  ? 'relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-white p-4'
                                  : 'relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]'
                              }
                            >
                              <OptimizedImage
                                src={item.imageUrl}
                                alt={item.imageAlt}
                                width={560}
                                height={420}
                                loading="lazy"
                                decoding="async"
                                fetchPriority="low"
                                containerClassName="w-full h-full"
                                className={
                                  item.imageFit === 'contain'
                                    ? 'w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none'
                                    : 'w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none'
                                }
                              />
                            </div>
                          </a>

                          <div className="flex items-center gap-1.5">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              tabIndex={-1}
                              className="text-left min-w-0"
                            >
                              <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity">
                                {item.title}
                              </h3>
                            </a>
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={() => onNavigate(`/work/${item.projectSlug}`)}
                              aria-label={`${t.work.viewCaseStudyLabel}: ${item.title}`}
                              title={t.work.viewCaseStudyLabel}
                              className="shrink-0 inline-flex items-center justify-center w-5 h-5 rounded-full text-white/85 hover:text-white hover:bg-white/15 transition-colors"
                            >
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </article>
                      </div>
                    ))}
                </div>
              </div>
            </Reveal>
          )}

          <Reveal variant="slide-down" delayMs={120} className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/work')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white/90 hover:text-white transition-colors mr-1"
            >
              <span>{t.home.viewFullPortfolio}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollLinearTrack(workTrackRef, 'prev')}
                aria-label={t.home.prevWorkAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollLinearTrack(workTrackRef, 'next')}
                aria-label={t.home.nextWorkAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      <section
        className="bg-white text-[#2A1214] py-16 md:py-22"
        style={{
          backgroundImage:
            'linear-gradient(110deg, rgba(0, 0, 0, 0.10), transparent 52%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal variant="slide-left" className="lg:col-span-5">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118] [text-wrap:balance]">
                {t.home.introHeading}
              </h2>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="lg:col-span-7 space-y-4">
              <p className="text-base sm:text-lg text-[#2A1214] leading-relaxed">
                {t.home.introP1}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#B81118] hover:text-[#ED1B24] transition-colors"
              >
                <span>{t.home.learnMoreCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          {impactList.length > 0 && (
            <div
              id="markets-impact"
              className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 pt-8 border-t border-[#B81118]/12"
            >
              {impactList.map((rawMetric, idx) => {
                const metric = localizeImpactMetric(rawMetric);
                const replayCount = counterReplayKeys[metric.id] || 0;
                return (
                  <Reveal
                    key={metric.id}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 75}
                  >
                    <button
                      type="button"
                      onClick={() => replayMetricCounter(metric.id)}
                      aria-label={`${metric.label}: ${metric.value}`}
                      className="group w-full text-left flex flex-col justify-start rounded-xl p-3 -m-3 transition-all duration-200 hover:bg-[#FAF5F5] cursor-pointer"
                    >
                      <div className="text-xs font-bold text-[#4A2527] mb-1">
                        {metric.label}
                      </div>
                      <div className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#B81118] group-hover:text-[#ED1B24] transition-colors tabular-nums">
                        <LiveCounter
                          value={metric.value}
                          durationMs={3400}
                          repeatDelayMs={3000}
                          easing="linear"
                          replayTrigger={replayCount}
                        />
                      </div>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <Reveal variant="slide-left" className="max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance]">
                {t.home.sixPillarsHeading}
              </h2>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white/90 hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.home.howPracticeConnects}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delayMs={100}>
            <div
              ref={servicesTrackRef}
              className="flex flex-nowrap gap-5 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
            >
              {orderedSixServices.map(({ slug, photoUrl, service }) => {
                const srv = localizeService(service);
                const servicePath = `/services/${slug}`;
                return (
                  <article
                    key={slug}
                    className="w-[235px] sm:w-[260px] lg:w-[275px] shrink-0 snap-start group"
                  >
                    <a
                      href={servicePath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(servicePath);
                      }}
                      className="text-left w-full flex flex-col justify-between h-full transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div>
                        <div className="relative h-32 sm:h-36 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                          <OptimizedImage
                            src={photoUrl}
                            alt={`${srv.title}: ${srv.problemSolved || srv.description}`}
                            width={520}
                            height={340}
                            containerClassName="w-full h-full"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                          />
                        </div>

                        <h3 className="text-base sm:text-lg font-display font-bold text-white tracking-tight mb-1 leading-snug">
                          {srv.title}
                        </h3>
                        {srv.problemSolved && (
                          <p className="text-xs text-white/85 leading-snug line-clamp-2 mb-2.5">
                            {srv.problemSolved}
                          </p>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:opacity-85 transition-opacity">
                        <span>{t.home.readMoreCta}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>
          </Reveal>

          <Reveal variant="slide-down" delayMs={120} className="mt-5 flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => scrollLinearTrack(servicesTrackRef, 'prev')}
              aria-label={t.home.prevPillarsAria}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollLinearTrack(servicesTrackRef, 'next')}
              aria-label={t.home.nextPillarsAria}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>

      <section id="how-we-deliver" className="bg-white text-[#2A1214] py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <Reveal variant="slide-left" className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118] [text-wrap:balance]">
                {t.home.howWeDeliverHeading}
              </h2>
              <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {t.home.howWeDeliverSubtitle}
              </p>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenInquiry()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.nav.letsTalk}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/about')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-[#B81118] hover:text-[#ED1B24] transition-colors whitespace-nowrap"
              >
                <span>{t.home.aboutAgencyCta}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div
            data-testid="delivery-flowchart"
            className="flex flex-col lg:flex-row lg:items-stretch gap-2 lg:gap-1.5"
          >
            {t.home.workflowStages.map((stage, idx) => {
              const flowStyle = DELIVERY_FLOW_STAGES[idx % DELIVERY_FLOW_STAGES.length];
              const isLast = idx === t.home.workflowStages.length - 1;
              const isSelected = activeWorkflowStep === stage.step;
              return (
                <React.Fragment key={stage.step}>
                  <Reveal
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 85}
                    className="flex-1 min-w-0 flex"
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setActiveWorkflowStep((prev) =>
                          prev === stage.step ? null : stage.step
                        )
                      }
                      className={`group relative overflow-hidden w-full h-full text-left flex flex-col justify-between gap-4 p-5 sm:p-6 text-white ${flowStyle.cardShape} bg-gradient-to-br from-[#B81118] via-[#B81118] to-[#8B0B11] hover:from-[#ED1B24] hover:to-[#B81118] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 shadow-sm hover:shadow-[0_18px_36px_rgba(184,17,24,0.28)] cursor-pointer ${
                        isSelected ? '-translate-y-1.5 ring-2 ring-[#ED1B24] ring-offset-2' : ''
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -right-8 -bottom-8 w-32 h-32 rounded-full border-2 border-dashed border-white/20 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${flowStyle.ringHover} ${
                          isSelected ? 'scale-125 rotate-90' : ''
                        }`}
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${flowStyle.accentShape} ${flowStyle.frameHover} ${
                          isSelected ? 'rotate-90 scale-110' : ''
                        }`}
                      />

                      <div className="relative z-10 flex items-center justify-start">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-white/15 border border-white/25 text-xs font-bold tracking-wider text-white tabular-nums transition-transform duration-300 group-hover:scale-105">
                          {stage.step}
                        </span>
                      </div>

                      <div
                        className={`relative z-10 w-full h-36 sm:h-40 bg-white overflow-hidden border border-white/40 shadow-inner ${flowStyle.mediaShape}`}
                      >
                        <img
                          src={flowStyle.imageUrl}
                          alt={`${stage.title} — ${stage.detail}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain object-center mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                            isSelected ? 'scale-105' : ''
                          }`}
                        />
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <h3 className="text-lg font-display font-bold text-white tracking-tight leading-snug">
                          {stage.title}
                        </h3>
                        <p className="text-sm text-white/90 leading-relaxed">
                          {stage.detail}
                        </p>
                      </div>
                    </button>
                  </Reveal>

                  {!isLast && (
                    <>
                      <div
                        aria-hidden="true"
                        data-testid={`flow-arrow-desktop-${idx}`}
                        className="hidden lg:flex items-center justify-center shrink-0 w-12"
                      >
                        <div className="relative flex items-center w-full">
                          <div className="h-0.5 w-full border-t-2 border-dashed border-[#B81118]/55" />
                          <span className="absolute left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#ED1B24] text-white shadow-sm ring-2 ring-white">
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </span>
                        </div>
                      </div>

                      <div
                        aria-hidden="true"
                        data-testid={`flow-arrow-mobile-${idx}`}
                        className="flex lg:hidden items-center justify-center py-1"
                      >
                        <div className="relative flex flex-col items-center h-10">
                          <div className="w-0.5 h-full border-l-2 border-dashed border-[#B81118]/55" />
                          <span className="absolute top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#ED1B24] text-white shadow-sm ring-2 ring-white">
                            <ArrowDown className="w-4 h-4 stroke-[2.5]" />
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {testimonials.length > 0 && (
            <div className="pt-8 border-t border-[#B81118]/12">
              <Reveal variant="slide-left" className="mb-8">
                <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight uppercase text-[#B81118]">
                  {t.home.clientPerspectivesHeading}
                </h3>
              </Reveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {testimonials.map((item, idx) => (
                  <Reveal
                    key={item.id}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 85}
                  >
                    <blockquote className="flex flex-col justify-between gap-4 rounded-xl bg-[#FAF5F5] p-6">
                      <p className="text-base text-[#2A1214] leading-relaxed">
                        &ldquo;{item.quote}&rdquo;
                      </p>
                      <footer className="flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-bold text-[#B81118]">{item.clientName}</div>
                          <div className="text-xs text-[#4A2527]">
                            {item.clientRole} · {item.companyName}
                          </div>
                        </div>
                        {item.videoUrl && isSafeExternalHttpUrl(item.videoUrl) && (
                          <a
                            href={item.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#B81118] text-white hover:bg-[#9E0E15] rounded-md transition-colors"
                          >
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Video</span>
                          </a>
                        )}
                      </footer>
                    </blockquote>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="latest-insights" className="bg-[#B81118] text-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <Reveal variant="slide-left">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.home.latestInsightsHeading}
              </h2>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/insights')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white/90 hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.home.allInsightsCta}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delayMs={100}>
            <div
              ref={insightsTrackRef}
              className="flex flex-nowrap gap-5 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
            >
              {articles.map((rawArticle) => {
                const article = localizeArticle(rawArticle);
                return (
                  <article
                    key={article.id}
                    className="w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 snap-start group"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(`/insights/${article.slug}`)}
                      className="text-left w-full flex flex-col transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div className="relative h-40 sm:h-44 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                        <OptimizedImage
                          src={getArticleCardImageUrl(article)}
                          alt={`${article.title} — ${article.excerpt}`}
                          width={640}
                          height={420}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                        />
                      </div>
                      <div className="text-xs font-medium text-white/80 mb-0.5 truncate">
                        {article.category} · {article.readTime}
                      </div>
                      <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity">
                        {article.title}
                      </h3>
                    </button>
                  </article>
                );
              })}
            </div>
          </Reveal>

          <Reveal variant="slide-down" delayMs={120} className="mt-5 flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => scrollLinearTrack(insightsTrackRef, 'prev')}
              aria-label={t.home.prevInsightsAria}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollLinearTrack(insightsTrackRef, 'next')}
              aria-label={t.home.nextInsightsAria}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <WorldwidePartnersMarquee logos={clientLogos} surface="light" />
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-20 md:py-24 border-b border-white/15">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal variant="slide-down">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance] mb-5">
              {t.home.finalCtaHeading}
            </h2>
          </Reveal>
          <Reveal variant="slide-left" delayMs={80}>
            <p className="text-base sm:text-lg text-white/90 max-w-xl mx-auto leading-relaxed mb-8">
              {t.home.finalCtaBody}
            </p>
          </Reveal>
          <Reveal variant="pop" delayMs={150}>
            <button
              type="button"
              onClick={() => onOpenInquiry()}
              className="inline-flex items-center gap-2.5 px-8 py-4 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
            >
              <span>{t.home.startProjectCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
