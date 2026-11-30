import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import deliveryStepStrategyImg from '../assets/images/delivery_step_strategy_1795684756090.jpg';
import deliveryStepCreativeImg from '../assets/images/delivery_step_creative_1795684754476.jpg';
import deliveryStepRolloutImg from '../assets/images/delivery_step_rollout_1795684755889.jpg';
import deliveryStepReportingImg from '../assets/images/delivery_step_reporting_1795684756237.jpg';
import stageCartoonAuditImg from '../assets/images/stage_cartoon_audit_1795694330489.jpg';
import stageCartoonCalendarImg from '../assets/images/stage_cartoon_calendar_1795694330475.jpg';
import stageCartoonEditingImg from '../assets/images/stage_cartoon_editing_1795694332402.jpg';
import stageCartoonTargetingImg from '../assets/images/stage_cartoon_targeting_1795694332911.jpg';
import stageCartoonActivationImg from '../assets/images/stage_cartoon_activation_1795694333453.jpg';
import stageCartoonBrandingImg from '../assets/images/stage_cartoon_branding_1795694333700.jpg';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { LandingHero } from '../components/LandingHero';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { getProjectCardImageUrl } from '../data/cardImages';
import { ORDERED_SERVICE_DETAILS, SERVICE_DETAILS } from '../data/serviceDetails';
import { getCampaignLinksForService } from '../data/workCampaignLinks';
import { scrollCarouselElement, useMarqueeAutoScroll } from '../lib/carousel';
import {
  findServiceRouteBySlug,
  getProjectsForService,
  shouldShowServiceSelectedWork,
} from '../lib/portfolio';
import { splitHeroHeadline } from '../lib/headline';
import { isSafeExternalHttpUrl } from '../lib/validation';

interface ServiceDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenInquiry: (preselectedService?: string) => void;
}

const STRATEGIC_VALUE_SHAPES = [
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
    Icon: Target,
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

const PROCESS_FLOW_STAGES = [
  {
    cardShape: 'rounded-tl-[44px] rounded-tr-xl rounded-br-[44px] rounded-bl-xl',
    mediaShape: 'rounded-tl-[28px] rounded-br-[28px] rounded-tr-lg rounded-bl-lg',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tl-[28px] rounded-br-[28px] bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    ringHover: 'group-hover:-rotate-90 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-t-[40px] rounded-b-xl',
    mediaShape: 'rounded-t-[28px] rounded-b-lg',
    accentShape: '-right-5 -bottom-5 w-20 h-20 rounded-full bg-white/12',
    frameHover: 'group-hover:rotate-90',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-xl rounded-tr-[44px] rounded-br-xl rounded-bl-[44px]',
    mediaShape: 'rounded-tr-[28px] rounded-bl-[28px] rounded-tl-lg rounded-br-lg',
    accentShape: '-right-3 -bottom-3 w-18 h-18 rounded-2xl rotate-12 bg-white/12',
    frameHover: 'group-hover:-rotate-90',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-xl rounded-tr-[40px] rounded-br-[40px] rounded-bl-[36px]',
    mediaShape: 'rounded-tr-[26px] rounded-br-[26px] rounded-bl-[24px] rounded-tl-lg',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-t-full bg-white/12',
    frameHover: 'group-hover:rotate-45',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    cardShape: 'rounded-tl-[36px] rounded-tr-[36px] rounded-br-[44px] rounded-bl-xl',
    mediaShape: 'rounded-tl-[24px] rounded-tr-[24px] rounded-br-[28px] rounded-bl-lg',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tr-[30px] rounded-bl-[30px] bg-white/12',
    frameHover: 'group-hover:rotate-180',
    ringHover: 'group-hover:-rotate-180 group-hover:scale-125',
  },
] as const;

const DEFAULT_STAGE_CARTOONS: readonly [string, string, string, string, string] = [
  deliveryStepStrategyImg,
  stageCartoonCalendarImg,
  deliveryStepCreativeImg,
  deliveryStepRolloutImg,
  deliveryStepReportingImg,
];

const SERVICE_STAGE_CARTOONS: Record<string, readonly [string, string, string, string, string]> = {
  'social-media-management': [
    stageCartoonAuditImg,
    stageCartoonCalendarImg,
    deliveryStepCreativeImg,
    deliveryStepRolloutImg,
    deliveryStepReportingImg,
  ],
  'content-creation-and-marketing': [
    deliveryStepStrategyImg,
    stageCartoonCalendarImg,
    deliveryStepCreativeImg,
    stageCartoonEditingImg,
    deliveryStepRolloutImg,
  ],
  'influencer-marketing': [
    deliveryStepStrategyImg,
    stageCartoonAuditImg,
    stageCartoonCalendarImg,
    deliveryStepRolloutImg,
    deliveryStepReportingImg,
  ],
  'media-buying': [
    stageCartoonAuditImg,
    stageCartoonTargetingImg,
    deliveryStepRolloutImg,
    stageCartoonEditingImg,
    deliveryStepReportingImg,
  ],
  'brand-activation': [
    deliveryStepStrategyImg,
    stageCartoonBrandingImg,
    stageCartoonActivationImg,
    deliveryStepRolloutImg,
    deliveryStepReportingImg,
  ],
  'visual-design': [
    stageCartoonAuditImg,
    stageCartoonBrandingImg,
    deliveryStepCreativeImg,
    stageCartoonActivationImg,
    deliveryStepReportingImg,
  ],
};

export function ServiceDetailPage({
  slug,
  onNavigate,
  onOpenInquiry,
}: ServiceDetailPageProps) {
  const { projects } = useCms();
  const { t, localizeServiceDetail, localizeProject } = useLanguage();
  const normalizedSlug = slug.trim().replace(/\/+$/, '').toLowerCase();
  const rawService = SERVICE_DETAILS[normalizedSlug];
  const service = rawService ? localizeServiceDetail(rawService) : undefined;
  const showSelectedWork = shouldShowServiceSelectedWork(normalizedSlug);

  const [activeValueTitle, setActiveValueTitle] = useState<string | null>(null);
  const [activeProcessStage, setActiveProcessStage] = useState<string | null>(null);

  useEffect(() => {
    setActiveValueTitle(null);
    setActiveProcessStage(null);
  }, [normalizedSlug]);

  const workTrackRef = useRef<HTMLDivElement>(null);
  const otherServicesTrackRef = useRef<HTMLDivElement>(null);

  const serviceCampaignLinks = useMemo(
    () =>
      showSelectedWork
        ? getCampaignLinksForService(normalizedSlug).filter((item) =>
            isSafeExternalHttpUrl(item.url)
          )
        : [],
    [normalizedSlug, showSelectedWork]
  );

  const previousWorks = useMemo(
    () => (rawService && showSelectedWork ? getProjectsForService(projects, rawService.slug, 6) : []),
    [projects, rawService, showSelectedWork]
  );

  useMarqueeAutoScroll(workTrackRef, {
    durationSeconds:
      serviceCampaignLinks.length > 0
        ? Math.max(20, serviceCampaignLinks.length * 4)
        : Math.max(20, previousWorks.length * 6),
    enabled: serviceCampaignLinks.length > 0 || previousWorks.length > 3,
    resetKey: `${normalizedSlug}-${serviceCampaignLinks.length}-${previousWorks.length}`,
  });

  const scrollLinearTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next'
  ) => {
    scrollCarouselElement(ref.current, direction);
  };

  if (!service || !rawService) {
    return (
      <div className="bg-[#B81118] text-white min-h-[70vh] flex items-center">
        <div className="max-w-4xl mx-auto px-4 py-28 text-center space-y-6">
          <SeoHead
            title={`${t.serviceDetail.notFoundTitle} — Exponential Marketing Agency`}
            description={t.serviceDetail.notFoundBody}
            path={`/services/${slug}`}
            noIndex
          />
          <h1 className="text-3xl font-display font-bold">{t.serviceDetail.notFoundTitle}</h1>
          <p className="text-base sm:text-lg text-white/90 max-w-md mx-auto leading-relaxed">
            {t.serviceDetail.notFoundBody}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/services')}
            className="px-6 py-3 text-sm font-bold bg-white text-[#9E0E15] hover:bg-white/90 rounded-md transition-colors"
          >
            {t.serviceDetail.viewServices}
          </button>
        </div>
      </div>
    );
  }

  const otherServices = ORDERED_SERVICE_DETAILS.filter((s) => s.slug !== service.slug).map(
    localizeServiceDetail
  );

  return (
    <div>
      <SeoHead
        title={`${service.title} — Exponential Marketing Agency`}
        description={`${service.tagline} ${service.heroSummary}`}
        path={`/services/${service.slug}`}
        imageUrl={service.heroImageUrl}
        imageAlt={service.heroImageAlt}
        imageWidth={1672}
        imageHeight={941}
        schemaType="Service"
        parentBreadcrumb={{ name: t.nav.services, path: '/services' }}
        breadcrumbName={service.title}
      />

      {service.heroImageUrl.startsWith('/assets/') ? (
        (() => {
          const { lead, accent } = splitHeroHeadline(service.title);
          return (
            <LandingHero
              imageUrl={service.heroImageUrl}
              imageAlt={service.heroImageAlt}
              imageWidth={1672}
              imageHeight={941}
              headlineLead={lead}
              headlineAccent={accent}
              subtitle={service.heroSummary}
            >
              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenInquiry(rawService.title)}
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shadow-sm"
                >
                  <span>{t.serviceDetail.requestProposal}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                {showSelectedWork && (
                  <a
                    href="#service-previous-work"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 text-sm font-bold border border-white/80 text-white bg-[#7A090F]/25 hover:bg-white/15 rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <span>{t.serviceDetail.explorePreviousWork}</span>
                  </a>
                )}
              </div>
            </LandingHero>
          );
        })()
      ) : (
        <section className="relative min-h-[min(560px,calc(100svh-4.5rem))] flex items-end bg-[#9E0E15] text-white overflow-hidden border-b border-white/15">
          <HeroBackdrop
            imageUrl={service.heroImageUrl}
            alt={service.heroImageAlt}
          />
          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16 lg:pb-20">
            <h1 className="hero-slide-left text-[2.5rem] sm:text-5xl lg:text-[4.5rem] font-display font-bold tracking-[-0.04em] leading-[0.98] text-white max-w-4xl [text-wrap:balance] mb-5">
              {service.title}
            </h1>
            <p className="hero-slide-left-delay-1 text-base sm:text-lg text-white/95 max-w-2xl leading-relaxed mb-7">
              {service.heroSummary}
            </p>

            <div className="hero-slide-down-delay-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenInquiry(rawService.title)}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>{t.serviceDetail.requestProposal}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {showSelectedWork && (
                <a
                  href="#service-previous-work"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold border border-white/75 text-white hover:bg-white/15 rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>{t.serviceDetail.explorePreviousWork}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {showSelectedWork && (
      <section id="service-previous-work" className="bg-[#B81118] text-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <Reveal variant="slide-left" className="max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance]">
                {t.serviceDetail.selectedWorkPrefix} {service.title}.
              </h2>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/work')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white/90 hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.serviceDetail.viewFullPortfolio}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <Reveal variant="slide-left" delayMs={100}>
            {serviceCampaignLinks.length > 0 ? (
              <div
                key={`service-links-${normalizedSlug}`}
                ref={workTrackRef}
                className="marquee-track route-enter overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3"
              >
                <div
                  className="flex flex-nowrap items-stretch gap-5 w-max animate-recent-work"
                  style={{
                    animationDuration: `${Math.max(20, serviceCampaignLinks.length * 6)}s`,
                  }}
                >
                  {serviceCampaignLinks.map((item) => (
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

                  {serviceCampaignLinks.length > 3 &&
                    serviceCampaignLinks.map((item) => (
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
            ) : (
              <div
                ref={workTrackRef}
                className="marquee-track overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3"
              >
                <div
                  className={`flex flex-nowrap items-stretch gap-5 w-max ${
                    previousWorks.length > 3 ? 'animate-recent-work' : ''
                  }`}
                  style={
                    previousWorks.length > 3
                      ? { animationDuration: `${Math.max(20, previousWorks.length * 6)}s` }
                      : undefined
                  }
                >
                  {previousWorks.map((rawProject) => {
                    const project = localizeProject(rawProject);
                    return (
                      <article
                        key={project.id}
                        className="relative w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 group flex flex-col rounded-xl p-2 -m-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] hover:-translate-y-1.5 hover:z-20 focus-within:scale-[1.04] focus-within:-translate-y-1.5 focus-within:z-20"
                      >
                        <button
                          type="button"
                          onClick={() => onNavigate(`/work/${project.slug}`)}
                          className="text-left w-full flex flex-col"
                        >
                          <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                            <OptimizedImage
                              src={getProjectCardImageUrl(project)}
                              alt={`${project.title} for ${project.clientName} — ${project.summary}`}
                              width={640}
                              height={420}
                              loading="lazy"
                              decoding="async"
                              fetchPriority="low"
                              containerClassName="w-full h-full"
                              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                            />
                          </div>
                          <div className="flex items-center gap-1.5 w-full">
                            <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity min-w-0">
                              {project.title}
                            </h3>
                            <ArrowRight
                              className="w-3.5 h-3.5 shrink-0 text-white/85 group-hover:text-white transition-colors"
                              aria-hidden="true"
                            />
                          </div>
                        </button>
                      </article>
                    );
                  })}

                  {previousWorks.length > 3 &&
                    previousWorks.map((rawProject) => {
                      const project = localizeProject(rawProject);
                      return (
                        <div key={`dup-${project.id}`} aria-hidden="true">
                          <article className="relative w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 group flex flex-col rounded-xl p-2 -m-2 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.04] hover:-translate-y-1.5 hover:z-20">
                            <button
                              type="button"
                              tabIndex={-1}
                              onClick={() => onNavigate(`/work/${project.slug}`)}
                              className="text-left w-full flex flex-col"
                            >
                              <div className="relative h-48 sm:h-52 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                                <OptimizedImage
                                  src={getProjectCardImageUrl(project)}
                                  alt={`${project.title} for ${project.clientName} — ${project.summary}`}
                                  width={640}
                                  height={420}
                                  loading="lazy"
                                  decoding="async"
                                  fetchPriority="low"
                                  containerClassName="w-full h-full"
                                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none"
                                />
                              </div>
                              <div className="flex items-center gap-1.5 w-full">
                                <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity min-w-0">
                                  {project.title}
                                </h3>
                                <ArrowRight
                                  className="w-3.5 h-3.5 shrink-0 text-white/85 group-hover:text-white transition-colors"
                                  aria-hidden="true"
                                />
                              </div>
                            </button>
                          </article>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </Reveal>

          <Reveal variant="slide-down" delayMs={120} className="mt-5 flex items-center justify-end gap-1.5">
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
          </Reveal>
        </div>
      </section>
      )}

      <section className="bg-white text-[#2A1214] py-16 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <Reveal variant="slide-left" className="lg:col-span-5 space-y-3">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118] [text-wrap:balance]">
                {t.serviceDetail.strategicImpact}
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#4A2527]">
                {service.tagline}
              </p>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="lg:col-span-7 space-y-4">
              {service.extendedOverview.slice(0, 2).map((paragraph, idx) => (
                <p key={idx} className="text-base sm:text-lg text-[#2A1214] leading-relaxed">
                  {paragraph}
                </p>
              ))}
              <button
                type="button"
                onClick={() => onOpenInquiry(rawService.title)}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#B81118] hover:text-[#ED1B24] transition-colors"
              >
                <span>{t.serviceDetail.requestProposal}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div
            data-testid="service-strategic-value-shapes"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7 pt-8 border-t border-[#B81118]/12"
          >
            {service.strategicValue.map((item, idx) => {
              const shape = STRATEGIC_VALUE_SHAPES[idx % STRATEGIC_VALUE_SHAPES.length];
              const Icon = shape.Icon;
              const isSelected = activeValueTitle === item.title;
              return (
                <Reveal
                  key={item.title}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                  delayMs={idx * 70}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setActiveValueTitle((prev) => (prev === item.title ? null : item.title))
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
                      <h3 className="text-base sm:text-lg font-display font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-white/90 leading-relaxed">{item.detail}</p>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <Reveal variant="slide-left" className="max-w-3xl">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance]">
                {service.title} {t.serviceDetail.deliverablesSuffix}
              </h2>
            </Reveal>
            <Reveal variant="slide-down" delayMs={80}>
              <button
                type="button"
                onClick={() => onOpenInquiry(rawService.title)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <span>{t.serviceDetail.kickOffBrief}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {service.deliverablesScope.map((item, idx) => (
              <Reveal
                key={item}
                variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                delayMs={idx * 45}
              >
                <li className="flex items-start gap-2.5 rounded-xl bg-[#9E0E15]/60 border border-white/15 px-4 py-3.5 h-full text-sm sm:text-base font-semibold text-white leading-snug">
                  <Check className="w-4 h-4 text-white shrink-0 mt-1" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              </Reveal>
            ))}
          </ul>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 border-t border-white/15">
            <Reveal variant="slide-left" className="lg:col-span-6 space-y-3">
              <h3 className="text-lg font-display font-bold uppercase tracking-tight text-white">
                {t.serviceDetail.bestSuitedFor}
              </h3>
              <ul className="space-y-2.5">
                {service.idealFor.map((useCase) => (
                  <li key={useCase} className="flex items-start gap-2.5 text-sm sm:text-base text-white/95 leading-relaxed">
                    <Check className="w-4 h-4 text-white shrink-0 mt-1" aria-hidden="true" />
                    <span>{useCase}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="lg:col-span-6 space-y-3">
              <h3 className="text-lg font-display font-bold uppercase tracking-tight text-white">
                {t.serviceDetail.metricsTracked}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {service.metricsTracked.map((metric) => (
                  <li
                    key={metric}
                    className="flex items-start gap-2 rounded-lg bg-[#9E0E15]/55 border border-white/15 px-3.5 py-2.5 text-sm font-semibold text-white leading-snug"
                  >
                    <Check className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{metric}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-18 md:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <Reveal variant="slide-left" className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118] [text-wrap:balance]">
                {t.serviceDetail.processHeading}
              </h2>
              <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {t.home.howWeDeliverSubtitle}
              </p>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenInquiry(rawService.title)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-[#ED1B24] hover:bg-[#B81118] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <span>{t.serviceDetail.kickOffBrief}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenInquiry()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-[#B81118] hover:text-[#ED1B24] transition-colors whitespace-nowrap"
              >
                <span>{t.nav.letsTalk}</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div
            data-testid="service-process-flowchart"
            className="flex flex-col xl:flex-row xl:items-stretch gap-2 xl:gap-1"
          >
            {service.processStages.map((step, idx) => {
              const flowStyle = PROCESS_FLOW_STAGES[idx % PROCESS_FLOW_STAGES.length];
              const stageCartoons = SERVICE_STAGE_CARTOONS[service.slug] || DEFAULT_STAGE_CARTOONS;
              const stageImageUrl = stageCartoons[idx % stageCartoons.length];
              const isLast = idx === service.processStages.length - 1;
              const stepNum = String(idx + 1).padStart(2, '0');
              const isSelected = activeProcessStage === step.stage;

              return (
                <React.Fragment key={step.stage}>
                  <Reveal
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 75}
                    className="flex-1 min-w-0 flex"
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setActiveProcessStage((prev) =>
                          prev === step.stage ? null : step.stage
                        )
                      }
                      className={`group relative overflow-hidden w-full h-full text-left flex flex-col justify-between gap-3.5 p-4 sm:p-5 text-white ${flowStyle.cardShape} bg-gradient-to-br from-[#B81118] via-[#B81118] to-[#8B0B11] hover:from-[#ED1B24] hover:to-[#B81118] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 shadow-sm hover:shadow-[0_18px_36px_rgba(184,17,24,0.28)] cursor-pointer ${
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
                          {stepNum}
                        </span>
                      </div>

                      <div
                        className={`relative z-10 w-full h-32 sm:h-36 bg-white overflow-hidden border border-white/40 shadow-inner ${flowStyle.mediaShape}`}
                      >
                        <img
                          src={stageImageUrl}
                          alt={`${service.title} stage ${stepNum}: ${step.title} — ${step.summary}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain object-center mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                            isSelected ? 'scale-105' : ''
                          }`}
                        />
                      </div>

                      <div className="relative z-10 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <h3 className="text-base font-display font-bold text-white tracking-tight leading-snug">
                            {step.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                            {step.summary}
                          </p>
                        </div>

                        <ul className="space-y-1.5 pt-2.5 mt-2 border-t border-white/20">
                          {step.outputs.map((output) => (
                            <li
                              key={output}
                              className="flex items-start gap-1.5 text-xs font-semibold text-white/95"
                            >
                              <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white" aria-hidden="true" />
                              <span>{output}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  </Reveal>

                  {!isLast && (
                    <>
                      <div
                        aria-hidden="true"
                        data-testid={`service-flow-arrow-desktop-${idx}`}
                        className="hidden xl:flex items-center justify-center shrink-0 w-9"
                      >
                        <div className="relative flex items-center w-full">
                          <div className="h-0.5 w-full border-t-2 border-dashed border-[#B81118]/55" />
                          <span className="absolute left-1/2 -translate-x-1/2 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#ED1B24] text-white shadow-sm ring-2 ring-white">
                            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                          </span>
                        </div>
                      </div>

                      <div
                        aria-hidden="true"
                        data-testid={`service-flow-arrow-mobile-${idx}`}
                        className="flex xl:hidden items-center justify-center py-1"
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
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-14 md:py-20 border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <Reveal variant="slide-left" className="max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance]">
                  {t.serviceDetail.otherServicesHeading}
                </h2>
              </Reveal>
            </div>

            <Reveal variant="slide-left" delayMs={100}>
              <div
                ref={otherServicesTrackRef}
                className="flex flex-nowrap gap-5 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
              >
                {otherServices.map((other) => {
                  const thumbUrl = findServiceRouteBySlug(other.slug)?.photoUrl || other.heroImageUrl;
                  const otherPath = `/services/${other.slug}`;
                  return (
                    <article
                      key={other.slug}
                      className="w-[235px] sm:w-[260px] lg:w-[275px] shrink-0 snap-start group"
                    >
                      <a
                        href={otherPath}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(otherPath);
                        }}
                        className="text-left w-full flex flex-col justify-between h-full transition-transform duration-300 hover:-translate-y-1"
                      >
                        <div>
                          <div className="relative h-32 sm:h-36 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                            <OptimizedImage
                              src={thumbUrl}
                              alt={`${other.title} — ${other.tagline}`}
                              width={520}
                              height={340}
                              containerClassName="w-full h-full"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                            />
                          </div>
                          <h3 className="text-base sm:text-lg font-display font-bold text-white tracking-tight mb-1 leading-snug">
                            {other.title}
                          </h3>
                          <p className="text-xs text-white/85 leading-snug line-clamp-2 mb-2.5">
                            {other.tagline}
                          </p>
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
                onClick={() => scrollLinearTrack(otherServicesTrackRef, 'prev')}
                aria-label={t.home.prevPillarsAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollLinearTrack(otherServicesTrackRef, 'next')}
                aria-label={t.home.nextPillarsAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pt-10 border-t border-white/15">
            <Reveal variant="slide-left" className="space-y-1.5">
              <h3 className="text-2xl sm:text-3xl font-display font-bold uppercase text-white">
                {t.serviceDetail.readyPrefix} {service.title}{t.serviceDetail.readySuffix}
              </h3>
              <p className="text-base text-white/90 max-w-xl leading-relaxed">
                {t.serviceDetail.readyBody}
              </p>
            </Reveal>
            <Reveal variant="slide-down" delayMs={80}>
              <button
                type="button"
                onClick={() => onOpenInquiry(rawService.title)}
                className="px-6 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
              >
                {t.serviceDetail.startBriefPrefix}
              </button>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
