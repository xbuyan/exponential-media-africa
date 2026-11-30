import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  Compass,
  Layers,
  MapPin,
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
import stageCartoonActivationImg from '../assets/images/stage_cartoon_activation_1795694333453.jpg';
import stageCartoonBrandingImg from '../assets/images/stage_cartoon_branding_1795694333700.jpg';
import { HeroBackdrop } from '../components/HeroBackdrop';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { SplitHeadline } from '../components/SplitHeadline';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { getFallbackDetailForProject, PROJECT_DETAILS } from '../data/projectDetails';
import { DIVISIONS, PROJECT_SUPPLEMENTAL_MEDIA } from '../data/seedData';
import { getCampaignLinksForProject } from '../data/workCampaignLinks';
import { findProjectBySlug, getRelatedProjects } from '../lib/portfolio';
import { isSafeExternalHttpUrl } from '../lib/validation';

interface CaseStudyPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  onOpenInquiry: (preselectedService?: string) => void;
}

const EXECUTION_FLOW_STAGES = [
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
] as const;

const DEFAULT_PHASE_CARTOONS: readonly [string, string, string, string] = [
  deliveryStepStrategyImg,
  deliveryStepCreativeImg,
  deliveryStepRolloutImg,
  deliveryStepReportingImg,
];

const CATEGORY_PHASE_CARTOONS: Record<string, readonly [string, string, string, string]> = {
  'Digital Marketing': [
    stageCartoonAuditImg,
    stageCartoonCalendarImg,
    deliveryStepCreativeImg,
    deliveryStepReportingImg,
  ],
  'Commercial Production': [
    deliveryStepStrategyImg,
    deliveryStepCreativeImg,
    stageCartoonEditingImg,
    deliveryStepRolloutImg,
  ],
  'Influencer Campaigns': [
    deliveryStepStrategyImg,
    stageCartoonAuditImg,
    deliveryStepRolloutImg,
    deliveryStepReportingImg,
  ],
  'Brand Activations': [
    deliveryStepStrategyImg,
    stageCartoonBrandingImg,
    stageCartoonActivationImg,
    deliveryStepReportingImg,
  ],
  Events: [
    deliveryStepStrategyImg,
    stageCartoonBrandingImg,
    stageCartoonActivationImg,
    deliveryStepReportingImg,
  ],
  Branding: [
    stageCartoonAuditImg,
    stageCartoonBrandingImg,
    deliveryStepCreativeImg,
    stageCartoonActivationImg,
  ],
};

const DELIVERABLE_SHAPES = [
  {
    Icon: Compass,
    cardShape: 'rounded-tl-[44px] rounded-tr-xl rounded-br-[44px] rounded-bl-xl',
    badgeShape: 'rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tl-[28px] rounded-br-[28px] bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    iconHover: 'group-hover:-rotate-45 group-hover:scale-110',
    ringHover: 'group-hover:-rotate-90 group-hover:scale-125',
  },
  {
    Icon: Layers,
    cardShape: 'rounded-t-[40px] rounded-b-xl',
    badgeShape: 'rounded-full',
    accentShape: '-right-5 -bottom-5 w-20 h-20 rounded-full bg-white/12',
    frameHover: 'group-hover:rotate-90',
    iconHover: 'group-hover:rotate-12 group-hover:scale-110',
    ringHover: 'group-hover:rotate-180 group-hover:scale-125',
  },
  {
    Icon: TrendingUp,
    cardShape: 'rounded-tl-xl rounded-tr-[44px] rounded-br-xl rounded-bl-[44px]',
    badgeShape: 'rounded-tr-2xl rounded-bl-2xl rounded-tl-sm rounded-br-sm',
    accentShape: '-right-3 -bottom-3 w-18 h-18 rounded-2xl rotate-12 bg-white/12',
    frameHover: 'group-hover:-rotate-90',
    iconHover: 'group-hover:rotate-45 group-hover:scale-110',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
  {
    Icon: Award,
    cardShape: 'rounded-tl-[36px] rounded-tr-[36px] rounded-br-[44px] rounded-bl-xl',
    badgeShape: 'rounded-xl',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-tr-[30px] rounded-bl-[30px] bg-white/12',
    frameHover: 'group-hover:rotate-180',
    iconHover: 'group-hover:-rotate-12 group-hover:scale-110',
    ringHover: 'group-hover:-rotate-180 group-hover:scale-125',
  },
  {
    Icon: Check,
    cardShape: 'rounded-tl-xl rounded-tr-[40px] rounded-br-[40px] rounded-bl-[36px]',
    badgeShape: 'rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-sm',
    accentShape: '-right-4 -bottom-4 w-20 h-20 rounded-t-full bg-white/12',
    frameHover: 'group-hover:rotate-[135deg]',
    iconHover: 'group-hover:-rotate-12 group-hover:scale-110',
    ringHover: 'group-hover:rotate-90 group-hover:scale-125',
  },
] as const;

export function CaseStudyPage({ slug, onNavigate, onOpenInquiry }: CaseStudyPageProps) {
  const { projects } = useCms();
  const { t, localizeProject, localizeDivision, localizeServiceTitle } = useLanguage();
  const [activePhase, setActivePhase] = useState<string | null>(null);
  const [activeDeliverable, setActiveDeliverable] = useState<string | null>(null);

  useEffect(() => {
    setActivePhase(null);
    setActiveDeliverable(null);
  }, [slug]);

  const rawProject = findProjectBySlug(projects, slug);
  const project = rawProject ? localizeProject(rawProject) : undefined;

  if (!project || !rawProject) {
    return (
      <div className="bg-[#B81118] text-white min-h-[70vh] flex items-center">
        <div className="max-w-4xl mx-auto px-4 py-28 text-center">
          <SeoHead
            title={`${t.caseStudy.notFoundTitle} — Exponential Marketing Agency`}
            description={t.caseStudy.notFoundBody}
            path={`/work/${slug}`}
            noIndex
          />
          <h1 className="text-3xl font-display font-bold mb-4">{t.caseStudy.notFoundTitle}</h1>
          <p className="text-base sm:text-lg text-white/90 mb-8 leading-relaxed">
            {t.caseStudy.notFoundBody}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/work')}
            className="px-5 py-2.5 text-sm font-bold bg-white text-[#9E0E15] hover:bg-white/90 rounded-md"
          >
            {t.caseStudy.backToWork}
          </button>
        </div>
      </div>
    );
  }

  const rawDivision = DIVISIONS.find((d) => d.id === project.division);
  const division = rawDivision ? localizeDivision(rawDivision) : undefined;
  const supplemental = PROJECT_SUPPLEMENTAL_MEDIA[project.slug];
  const detail = PROJECT_DETAILS[project.slug] || getFallbackDetailForProject(rawProject);
  const campaignLinks = getCampaignLinksForProject(rawProject.slug).filter((item) =>
    isSafeExternalHttpUrl(item.url)
  );
  const relatedProjects = getRelatedProjects(projects, project.slug, 3).map(localizeProject);

  return (
    <div>
      <SeoHead
        title={`${project.title} (${project.clientName}) — Exponential`}
        description={project.summary}
        path={`/work/${project.slug}`}
        imageUrl={project.imageUrl}
        imageAlt={`${project.title} campaign visual for ${project.clientName}`}
        parentBreadcrumb={{ name: t.nav.work, path: '/work' }}
        breadcrumbName={project.title}
      />

      <section className="relative min-h-[min(600px,calc(100svh-4.5rem))] flex items-end bg-[#9E0E15] text-white overflow-hidden border-b border-white/15">
        <HeroBackdrop
          imageUrl={project.imageUrl}
          alt={`${project.title} campaign photography for ${project.clientName} in ${detail.market || 'Kenya'}`}
        />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-12 sm:pb-16 lg:pb-20">
          <button
            type="button"
            onClick={() => onNavigate('/work')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.caseStudy.backToWork}</span>
          </button>

          <div className="hero-pop flex flex-wrap items-center gap-2.5 text-sm tracking-wide text-white/90 mb-5">
            <span className="text-white font-bold uppercase">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{division?.name}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-white">{project.clientName}</span>
            {detail.market && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-white">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  {detail.market}
                </span>
              </>
            )}
          </div>

          <h1 className="hero-slide-left text-[2.65rem] sm:text-6xl lg:text-[5.25rem] font-display font-bold tracking-[-0.04em] leading-[0.98] [text-wrap:balance] max-w-5xl mb-6">
            <SplitHeadline text={project.title} />
          </h1>
          <p className="hero-pop text-base sm:text-lg text-white/95 leading-relaxed max-w-3xl">
            {project.summary}
          </p>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <Reveal variant="slide-down" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="text-xs uppercase tracking-wider text-white/80 font-bold mb-1">
                {t.caseStudy.clientLabel}
              </div>
              <div className="text-base sm:text-lg font-bold text-white">{project.clientName}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white/80 font-bold mb-1">
                {t.caseStudy.sectorLabel}
              </div>
              <div className="text-base sm:text-lg font-bold text-white">{detail.sector}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white/80 font-bold mb-1">
                {t.caseStudy.timelineLabel}
              </div>
              <div className="text-base sm:text-lg font-bold text-white">{detail.timeline}</div>
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white/80 font-bold mb-1">
                {t.caseStudy.servicesUsedLabel}
              </div>
              <div className="text-base sm:text-lg font-bold text-white">
                {detail.servicesUsed.map(localizeServiceTitle).join(' · ')}
              </div>
            </div>
          </Reveal>

          <figure className="relative overflow-hidden rounded-xl border border-white/25 bg-white shadow-[0_20px_50px_rgba(0,0,0,0.22)] aspect-[4/3] sm:aspect-[16/9]">
            <OptimizedImage
              src={project.imageUrl}
              alt={`${project.title} featured campaign deliverable for ${project.clientName} — ${project.summary}`}
              width={1400}
              height={800}
              priority
              containerClassName="w-full h-full bg-white"
              className={
                rawProject.category === 'Branding'
                  ? 'w-full h-full object-contain bg-white'
                  : 'w-full h-full object-cover object-center'
              }
            />
          </figure>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <Reveal variant="slide-left" className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.caseStudy.overviewHeading}
              </h2>
              <div className="space-y-4 text-base sm:text-lg text-white/95 leading-relaxed">
                {detail.executiveOverview.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </Reveal>

            <Reveal variant="slide-down" delayMs={90} className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.caseStudy.objectivesHeading}
              </h2>
              <ul className="space-y-3 pt-1">
                {detail.strategicObjectives.map((objective, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-base sm:text-lg text-white/95 leading-relaxed">
                    <span className="text-sm font-bold text-white/85 pt-1 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <Reveal variant="slide-left" className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.caseStudy.challengeHeading}
              </h2>
              <div className="space-y-4 text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {detail.challengeDetailed.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>

            <Reveal variant="slide-down" delayMs={90} className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.caseStudy.strategyHeading}
              </h2>
              <div className="space-y-4 text-base sm:text-lg text-[#4A2527] leading-relaxed">
                {detail.strategyDetailed.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="space-y-8">
            <Reveal variant="slide-left">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.caseStudy.phasesHeading}
              </h2>
            </Reveal>

            <div
              data-testid="case-study-execution-flowchart"
              className="flex flex-col lg:flex-row lg:items-stretch gap-2 lg:gap-1.5"
            >
              {detail.executionPhases.map((phase, idx) => {
                const flowStyle = EXECUTION_FLOW_STAGES[idx % EXECUTION_FLOW_STAGES.length];
                const phaseCartoons =
                  CATEGORY_PHASE_CARTOONS[rawProject.category] || DEFAULT_PHASE_CARTOONS;
                const phaseImageUrl = phaseCartoons[idx % phaseCartoons.length];
                const isLast = idx === detail.executionPhases.length - 1;
                const stepNum = String(idx + 1).padStart(2, '0');
                const isSelected = activePhase === phase.phase;

                return (
                  <React.Fragment key={phase.phase}>
                    <Reveal
                      variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                      delayMs={idx * 85}
                      className="flex-1 min-w-0 flex"
                    >
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setActivePhase((prev) =>
                            prev === phase.phase ? null : phase.phase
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
                            {stepNum}
                          </span>
                        </div>

                        <div
                          className={`relative z-10 w-full h-36 sm:h-40 bg-white overflow-hidden border border-white/40 shadow-inner ${flowStyle.mediaShape}`}
                        >
                          <img
                            src={phaseImageUrl}
                            alt={`${project.clientName} ${phase.title}: ${phase.detail}`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-contain object-center mix-blend-multiply transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                              isSelected ? 'scale-105' : ''
                            }`}
                          />
                        </div>

                        <div className="relative z-10 space-y-1.5 flex-1">
                          <h3 className="text-lg font-display font-bold text-white tracking-tight leading-snug">
                            {phase.title}
                          </h3>
                          <p className="text-sm text-white/90 leading-relaxed">
                            {phase.detail}
                          </p>
                        </div>
                      </button>
                    </Reveal>

                    {!isLast && (
                      <>
                        <div
                          aria-hidden="true"
                          data-testid={`case-study-flow-arrow-desktop-${idx}`}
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
                          data-testid={`case-study-flow-arrow-mobile-${idx}`}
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
          </div>

          <div className="space-y-8">
            <Reveal variant="slide-left">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
                {t.caseStudy.deliverablesHeading}
              </h2>
            </Reveal>

            <div
              data-testid="case-study-deliverables-shapes"
              className={`grid grid-cols-1 sm:grid-cols-2 gap-6 ${
                detail.deliverableDetails.length === 3
                  ? 'lg:grid-cols-3'
                  : detail.deliverableDetails.length === 5
                    ? 'lg:grid-cols-5'
                    : 'lg:grid-cols-4'
              }`}
            >
              {detail.deliverableDetails.map((item, idx) => {
                const shape = DELIVERABLE_SHAPES[idx % DELIVERABLE_SHAPES.length];
                const Icon = shape.Icon;
                const isSelected = activeDeliverable === item.name;
                return (
                  <Reveal
                    key={item.name}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 70}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setActiveDeliverable((prev) =>
                          prev === item.name ? null : item.name
                        )
                      }
                      className={`group relative overflow-hidden w-full text-left flex flex-col justify-between gap-4 p-6 h-full text-white ${shape.cardShape} bg-gradient-to-br from-[#B81118] via-[#B81118] to-[#8B0B11] hover:from-[#ED1B24] hover:to-[#B81118] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 shadow-sm hover:shadow-[0_18px_36px_rgba(184,17,24,0.28)] cursor-pointer ${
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

                      <div className="relative z-10 flex items-center justify-start gap-3">
                        <div
                          className={`relative inline-flex items-center justify-center w-12 h-12 ${shape.badgeShape} bg-white/15 border border-white/25 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.frameHover} ${
                            isSelected ? 'rotate-90 bg-white/25' : ''
                          }`}
                        >
                          <Icon
                            className={`w-5 h-5 text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${shape.iconHover}`}
                            aria-hidden="true"
                          />
                        </div>
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <h3 className="text-lg font-display font-bold text-white leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-sm text-white/85 leading-relaxed">{item.detail}</p>
                      </div>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-16 md:py-24 border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <Reveal variant="slide-left" className="lg:col-span-4 space-y-4">
              <h3 className="text-base font-bold uppercase tracking-wider text-white">
                {t.caseStudy.specsHeading}
              </h3>
              <dl className="space-y-4">
                {detail.specifications.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs text-white/80 mb-0.5">{spec.label}</dt>
                    <dd className="text-base sm:text-lg font-semibold text-white">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal variant="slide-down" delayMs={80} className="lg:col-span-4 space-y-4">
              <h3 className="text-base font-bold uppercase tracking-wider text-white">
                {t.caseStudy.outcomesHeading}
              </h3>
              <ul className="space-y-3">
                {detail.documentedOutcomes.map((outcome, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-base sm:text-lg text-white/95 leading-relaxed">
                    <Check className="w-4 h-4 text-white shrink-0 mt-1.5" aria-hidden="true" />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>

              {supplemental?.creators && supplemental.creators.length > 0 && (
                <div className="pt-4 space-y-2">
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>{t.caseStudy.featuredCreatorsHeading}</span>
                  </h4>
                  <ul className="space-y-1.5">
                    {supplemental.creators.map((creator) => (
                      <li key={creator} className="text-base sm:text-lg text-white/90">
                        {creator}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Reveal>

            <Reveal variant="slide-down" delayMs={140} className="lg:col-span-4 space-y-4">
              <h3 className="text-xl font-display font-bold uppercase text-white">
                {t.caseStudy.commissionHeading}
              </h3>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                {t.caseStudy.commissionBodyPrefix}{' '}
                {localizeServiceTitle(detail.servicesUsed[0] || rawProject.category)}.
              </p>
              <button
                type="button"
                onClick={() => onOpenInquiry(detail.servicesUsed[0] || project.deliverables[0])}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-colors"
              >
                <span>{t.caseStudy.startSimilarProject}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </Reveal>
          </div>

          {campaignLinks.length > 0 && (
            <div className="space-y-8 pt-2">
              <Reveal variant="slide-left" className="max-w-2xl space-y-2">
                <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                  {t.caseStudy.liveLinksHeading}
                </h2>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  {t.caseStudy.liveLinksSubtitle}
                </p>
              </Reveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {campaignLinks.map((link, idx) => (
                  <Reveal
                    key={link.id}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={(idx % 6) * 55}
                  >
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col rounded-lg bg-[#9E0E15] border border-white/20 overflow-hidden transition-transform duration-300 hover:-translate-y-1"
                    >
                      <div
                        className={
                          link.imageFit === 'contain'
                            ? 'aspect-[16/10] w-full overflow-hidden bg-white p-4'
                            : 'aspect-[16/10] w-full overflow-hidden bg-[#820A10]'
                        }
                      >
                        <OptimizedImage
                          src={link.imageUrl}
                          alt={link.imageAlt}
                          width={640}
                          height={400}
                          containerClassName="w-full h-full"
                          className={
                            link.imageFit === 'contain'
                              ? 'w-full h-full object-contain transition-transform duration-500 group-hover:scale-105'
                              : 'w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105'
                          }
                        />
                      </div>
                      <div className="p-5">
                        <h3 className="text-lg font-display font-bold text-white leading-snug group-hover:text-white/85 transition-colors">
                          {link.title}
                        </h3>
                      </div>
                    </a>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {supplemental && supplemental.gallery.length > 0 && (
            <div className="space-y-8">
              <Reveal variant="slide-left">
                <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                  {t.caseStudy.galleryHeading}
                </h2>
              </Reveal>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {supplemental.gallery.map((photo, idx) => (
                  <Reveal
                    key={photo.imageUrl}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 70}
                  >
                    <figure className="flex flex-col space-y-3">
                      <div className="aspect-[16/10] w-full overflow-hidden">
                        <OptimizedImage
                          src={photo.imageUrl}
                          alt={photo.caption}
                          width={800}
                          height={500}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <figcaption className="text-sm sm:text-base text-white/90 leading-relaxed">
                        {photo.caption}
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {relatedProjects.length > 0 && (
            <div className="space-y-8 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <Reveal variant="slide-left">
                  <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                    {t.caseStudy.relatedHeading}
                  </h2>
                </Reveal>
                <button
                  type="button"
                  onClick={() => onNavigate('/work')}
                  className="inline-flex items-center gap-2 text-base font-bold text-white hover:text-white/80 transition-colors"
                >
                  <span>{t.caseStudy.allPortfolioProjects}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {relatedProjects.map((rel, idx) => (
                  <Reveal
                    key={rel.id}
                    variant={idx % 2 === 0 ? 'slide-left' : 'slide-down'}
                    delayMs={idx * 70}
                  >
                    <article className="group transition-transform duration-300 hover:-translate-y-1">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/work/${rel.slug}`)}
                        className="text-left w-full flex flex-col"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden mb-4">
                          <OptimizedImage
                            src={rel.imageUrl}
                            alt={`${rel.title} for ${rel.clientName} — ${rel.summary}`}
                            width={720}
                            height={450}
                            containerClassName="w-full h-full"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="text-sm font-bold text-white/85 mb-1">
                          {rel.category} · {rel.clientName}
                        </div>
                        <h3 className="text-xl font-display font-bold text-white group-hover:text-white/85 transition-colors mb-2">
                          {rel.title}
                        </h3>
                        <p className="text-base sm:text-lg text-white/90 line-clamp-2 mb-3 leading-relaxed">
                          {rel.summary}
                        </p>
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-white">
                          <span>{t.caseStudy.readCaseStudy}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </button>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
