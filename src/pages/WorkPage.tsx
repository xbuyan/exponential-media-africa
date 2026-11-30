import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { LandingHero } from '../components/LandingHero';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { PAGE_HERO_SEO } from '../data/pageHeroes';
import { PORTFOLIO_CATEGORIES } from '../data/seedData';
import { getProjectCardImageUrl } from '../data/cardImages';
import {
  CAMPAIGN_WORK_STREAMS,
  getCampaignLinksByStream,
  WORK_CAMPAIGN_LINKS,
  type CampaignWorkStream,
} from '../data/workCampaignLinks';
import { scrollCarouselElement, useMarqueeAutoScroll } from '../lib/carousel';
import { CORE_SIX_SERVICES, filterProjectsByCategory, getServiceSlug } from '../lib/portfolio';
import { splitHeroHeadline } from '../lib/headline';
import { isSafeExternalHttpUrl } from '../lib/validation';
import type { PortfolioCategory } from '../types/cms';

interface WorkPageProps {
  onNavigate: (path: string) => void;
  onOpenInquiry: () => void;
}

export function WorkPage({ onNavigate, onOpenInquiry }: WorkPageProps) {
  const { projects } = useCms();
  const { t, localizeCategory, localizeProject, localizeServiceBySlug } = useLanguage();
  const [selectedStream, setSelectedStream] = useState<'All' | CampaignWorkStream>('All');
  const [selectedCategory, setSelectedCategory] = useState<'All' | PortfolioCategory>('All');
  const liveWorkTrackRef = useRef<HTMLDivElement>(null);
  const caseStudiesTrackRef = useRef<HTMLDivElement>(null);

  const visibleCampaignLinks = useMemo(() => {
    const safeLinks = WORK_CAMPAIGN_LINKS.filter((item) => isSafeExternalHttpUrl(item.url));
    return getCampaignLinksByStream(selectedStream, safeLinks);
  }, [selectedStream]);

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(projects, selectedCategory),
    [projects, selectedCategory]
  );

  useMarqueeAutoScroll(liveWorkTrackRef, {
    durationSeconds: Math.max(24, visibleCampaignLinks.length * 4),
    enabled: visibleCampaignLinks.length > 0,
    resetKey: selectedStream,
  });

  const scrollLinearTrack = (
    ref: React.RefObject<HTMLDivElement | null>,
    direction: 'prev' | 'next'
  ) => {
    scrollCarouselElement(ref.current, direction);
  };

  const handleStreamSelect = (stream: 'All' | CampaignWorkStream) => {
    setSelectedStream(stream);
    if (liveWorkTrackRef.current) {
      liveWorkTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleCategoryChange = (cat: 'All' | PortfolioCategory) => {
    setSelectedCategory(cat);
    if (caseStudiesTrackRef.current) {
      caseStudiesTrackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const { lead: titleLead, accent: titleAccent } = splitHeroHeadline(t.work.heroTitle);

  return (
    <div>
      <SeoHead
        title={t.seo.workTitle}
        description={t.seo.workDescription}
        path="/work"
        imageUrl={PAGE_HERO_SEO.work.url}
        imageAlt={PAGE_HERO_SEO.work.alt}
        imageWidth={PAGE_HERO_SEO.work.width}
        imageHeight={PAGE_HERO_SEO.work.height}
        schemaType="CollectionPage"
        breadcrumbName={t.nav.work}
      />

      <LandingHero
        imageUrl={PAGE_HERO_SEO.work.url}
        imageAlt={PAGE_HERO_SEO.work.alt}
        imageWidth={PAGE_HERO_SEO.work.width}
        imageHeight={PAGE_HERO_SEO.work.height}
        headlineLead={titleLead}
        headlineAccent={titleAccent}
        subtitle={t.work.heroSubtitle}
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

      <section className="bg-[#B81118] text-white py-14 md:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div id="live-campaign-links">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
              <Reveal variant="slide-left" className="max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                  {t.work.featuredHeading}
                </h2>
              </Reveal>

              <Reveal
                variant="slide-down"
                delayMs={70}
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
              >
                <div
                  role="group"
                  aria-label="Filter live work links by service stream"
                  className="flex flex-wrap items-center gap-x-4 gap-y-1"
                >
                  {(['All', ...CAMPAIGN_WORK_STREAMS] as const).map((stream) => {
                    const active = selectedStream === stream;
                    return (
                      <button
                        key={stream}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleStreamSelect(stream)}
                        className={`py-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
                          active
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

            <Reveal variant="slide-left" delayMs={90}>
              <div
                key={selectedStream}
                ref={liveWorkTrackRef}
                className="marquee-track route-enter overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3"
              >
                <div
                  className="flex flex-nowrap items-stretch gap-5 w-max animate-recent-work"
                  style={{
                    animationDuration: `${Math.max(20, visibleCampaignLinks.length * 6)}s`,
                  }}
                >
                  {visibleCampaignLinks.map((item) => (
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

                  {visibleCampaignLinks.length > 3 &&
                    visibleCampaignLinks.map((item) => (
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

            <Reveal variant="slide-down" delayMs={120} className="mt-5 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => scrollLinearTrack(liveWorkTrackRef, 'prev')}
                aria-label={t.home.prevWorkAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollLinearTrack(liveWorkTrackRef, 'next')}
                aria-label={t.home.nextWorkAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>

          <div
            id="case-studies-archive"
            className="mt-14 pt-12 border-t border-white/15"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
              <Reveal variant="slide-left">
                <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                  {selectedCategory === 'All'
                    ? t.work.caseStudiesHeading
                    : `${localizeCategory(selectedCategory)} ${t.work.categoryHeadingSuffix}`}
                </h2>
              </Reveal>

              <Reveal
                variant="slide-down"
                delayMs={75}
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
              >
                <div
                  role="group"
                  aria-label="Filter projects by category"
                  className="flex flex-wrap items-center gap-x-4 gap-y-1"
                >
                  {(['All', ...PORTFOLIO_CATEGORIES] as const).map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleCategoryChange(cat)}
                        className={`py-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
                          active
                            ? 'text-white font-bold underline underline-offset-4'
                            : 'text-white/75 hover:text-white font-medium'
                        }`}
                      >
                        {localizeCategory(cat)}
                      </button>
                    );
                  })}
                </div>
              </Reveal>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-base text-white/90 mb-4">{t.work.noProjects}</p>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('All')}
                  className="px-4 py-2 text-sm font-bold bg-white text-[#9E0E15] rounded-md"
                >
                  {t.work.viewAllWork}
                </button>
              </div>
            ) : (
              <Reveal variant="slide-left" delayMs={90}>
                <div
                  key={selectedCategory}
                  ref={caseStudiesTrackRef}
                  className="route-enter flex flex-nowrap gap-5 overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
                >
                  {filteredProjects.map((rawProject) => {
                    const project = localizeProject(rawProject);
                    return (
                      <article
                        key={project.id}
                        className="w-[245px] sm:w-[275px] lg:w-[295px] shrink-0 snap-start group"
                      >
                        <button
                          type="button"
                          onClick={() => onNavigate(`/work/${project.slug}`)}
                          className="text-left w-full flex flex-col transition-transform duration-300 hover:-translate-y-1"
                        >
                          <div className="relative h-44 sm:h-48 w-full overflow-hidden rounded-lg mb-3 bg-[#9E0E15]">
                            <OptimizedImage
                              src={getProjectCardImageUrl(project)}
                              alt={`${project.title} for ${project.clientName} — ${project.summary}`}
                              width={640}
                              height={420}
                              containerClassName="w-full h-full"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                            />
                          </div>
                          <h3 className="text-base font-display font-bold text-white leading-snug line-clamp-2 group-hover:opacity-85 transition-opacity">
                            {project.title}
                          </h3>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </Reveal>
            )}

            <Reveal variant="slide-down" delayMs={120} className="mt-5 flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => scrollLinearTrack(caseStudiesTrackRef, 'prev')}
                aria-label={t.work.prevCaseStudiesAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollLinearTrack(caseStudiesTrackRef, 'next')}
                aria-label={t.work.nextCaseStudiesAria}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/30 text-white hover:bg-white hover:text-[#9E0E15] transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-14 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Reveal variant="slide-left" className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
              {t.work.exploreByCoreHeading}
            </h2>
            <p className="text-sm sm:text-base text-[#4A2527] leading-relaxed">
              {t.work.exploreByCoreBody}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {CORE_SIX_SERVICES.map((service, idx) => {
              const slug = getServiceSlug(service);
              return (
                <Reveal
                  key={service}
                  variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                  delayMs={idx * 55}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(`/services/${slug}`)}
                    className="text-left group flex items-center justify-between gap-3 rounded-lg bg-[#FAF5F5] hover:bg-[#F5EBEB] px-4 py-3 text-xs sm:text-sm font-semibold text-[#B81118] transition-colors w-full"
                  >
                    <span>{localizeServiceBySlug(slug, service)}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-14 md:py-18 border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Reveal variant="slide-left">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white mb-2">
              {t.work.ctaHeading}
            </h2>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
              {t.work.ctaBody}
            </p>
          </Reveal>
          <Reveal variant="slide-down" delayMs={80}>
            <button
              type="button"
              onClick={onOpenInquiry}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              <span>{t.work.startBrief}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
