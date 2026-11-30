import React, { useMemo, useRef } from 'react';
import { ChevronLeft, ChevronRight, Globe2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { scrollCarouselElement, useMarqueeAutoScroll } from '../lib/carousel';
import { partitionPartnerRows } from '../lib/motion';
import { OptimizedImage } from './OptimizedImage';
import { Reveal } from './ScrollReveal';
import type { ClientLogo } from '../types/cms';

interface WorldwidePartnersMarqueeProps {
  logos: ClientLogo[];
  surface?: 'red' | 'light';
}

function getInitials(name: string): string {
  const words = name
    .replace(/\[.*?\]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'EM';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function PartnerStreamItem({
  logo,
  isDuplicate = false,
}: {
  logo: ClientLogo;
  isDuplicate?: boolean;
}) {
  const isDarkLogo = Boolean(logo.darkBackground);

  return (
    <div
      tabIndex={isDuplicate ? -1 : 0}
      aria-label={isDuplicate ? undefined : logo.name}
      className="group/logo relative shrink-0 w-[160px] sm:w-[184px] h-20 flex items-center justify-center rounded-xl px-3 py-2 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-125 hover:-translate-y-1.5 hover:z-20 focus-visible:scale-125 focus-visible:-translate-y-1.5 focus-visible:z-20 cursor-pointer"
    >
      {logo.logoUrl ? (
        <div
          className={`h-14 flex items-center justify-center overflow-hidden rounded-lg transition-all duration-300 ${
            isDarkLogo
              ? 'w-auto max-w-[148px] mx-auto bg-black px-3.5 py-1.5 shadow-sm group-hover/logo:shadow-[0_12px_28px_rgba(0,0,0,0.28)]'
              : 'w-full bg-transparent group-hover/logo:drop-shadow-[0_10px_20px_rgba(184,17,24,0.18)]'
          }`}
        >
          <OptimizedImage
            src={logo.logoUrl}
            alt={`${logo.name} logo`}
            width={180}
            height={64}
            loading="eager"
            decoding="async"
            fetchPriority="low"
            containerClassName="h-12 w-full bg-transparent"
            className={`h-12 w-full object-contain object-center ${
              isDarkLogo ? '' : 'mix-blend-multiply'
            }`}
          />
        </div>
      ) : (
        <div className="w-14 h-14 font-display font-bold text-base tracking-tight flex items-center justify-center shrink-0 text-[#ED1B24]">
          {getInitials(logo.name)}
        </div>
      )}
    </div>
  );
}

export function WorldwidePartnersMarquee({
  logos,
  surface = 'red',
}: WorldwidePartnersMarqueeProps) {
  const { t } = useLanguage();
  const topTrackRef = useRef<HTMLDivElement>(null);
  const bottomTrackRef = useRef<HTMLDivElement>(null);
  const isRedSurface = surface === 'red';

  const { topRow, bottomRow } = useMemo(
    () => partitionPartnerRows(logos, 6),
    [logos]
  );

  useMarqueeAutoScroll(topTrackRef, {
    direction: 'left',
    durationSeconds: 135,
    enabled: topRow.length > 0,
    resetKey: topRow.length,
  });

  useMarqueeAutoScroll(bottomTrackRef, {
    direction: 'right',
    durationSeconds: 155,
    enabled: bottomRow.length > 0,
    resetKey: bottomRow.length,
  });

  if (logos.length === 0) {
    return null;
  }

  const handleShiftWindows = (direction: 'prev' | 'next') => {
    scrollCarouselElement(topTrackRef.current, direction);
    scrollCarouselElement(
      bottomTrackRef.current,
      direction === 'prev' ? 'next' : 'prev'
    );
  };

  return (
    <div className="pt-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <Reveal variant="slide-left" className="max-w-2xl">
          <h2
            className={`text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase [text-wrap:balance] ${
              isRedSurface ? 'text-white' : 'text-[#B81118]'
            }`}
          >
            {t.partners.heading}
          </h2>
          <p
            className={`text-base sm:text-lg mt-3 leading-relaxed ${
              isRedSurface ? 'text-white/90' : 'text-[#4A2527]'
            }`}
          >
            {t.partners.subtitle}
          </p>
        </Reveal>

        <Reveal variant="slide-down" delayMs={80} className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`inline-flex items-center gap-2 text-xs ${
              isRedSurface ? 'text-white' : 'text-[#2A1214]'
            }`}
          >
            <Globe2
              className={`w-4 h-4 ${isRedSurface ? 'text-white' : 'text-[#ED1B24]'}`}
              aria-hidden="true"
            />
            <span className="font-display font-semibold tabular-nums">
              {logos.length} {t.partners.verifiedClientsLabel}
            </span>
          </div>
        </Reveal>
      </div>

      <Reveal variant="slide-left" delayMs={100}>
        <div
          className={
            isRedSurface
              ? 'space-y-3 rounded-2xl bg-white text-[#2A1214] px-4 sm:px-6 py-4 sm:py-5 shadow-sm'
              : 'space-y-4'
          }
        >
          <div
            ref={topTrackRef}
            data-testid="marquee-track-top"
            className="marquee-track relative overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex items-center gap-8 sm:gap-10 w-max py-5 animate-marquee-left">
              {topRow.map((logo, idx) => (
                <PartnerStreamItem
                  key={`top-a-${logo.id}-${idx}`}
                  logo={logo}
                />
              ))}
              {topRow.map((logo, idx) => (
                <div key={`top-b-${logo.id}-${idx}`} aria-hidden="true">
                  <PartnerStreamItem logo={logo} isDuplicate />
                </div>
              ))}
            </div>
          </div>

          {bottomRow.length > 0 && (
            <div
              ref={bottomTrackRef}
              data-testid="marquee-track-bottom"
              className="marquee-track relative overflow-x-auto overscroll-x-contain touch-pan-x touch-pan-y [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <div className="flex items-center gap-8 sm:gap-10 w-max py-5 animate-marquee-right">
                {bottomRow.map((logo, idx) => (
                  <PartnerStreamItem
                    key={`bot-a-${logo.id}-${idx}`}
                    logo={logo}
                  />
                ))}
                {bottomRow.map((logo, idx) => (
                  <div key={`bot-b-${logo.id}-${idx}`} aria-hidden="true">
                    <PartnerStreamItem logo={logo} isDuplicate />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal variant="slide-down" delayMs={120} className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => handleShiftWindows('prev')}
          aria-label={t.partners.prevAria}
          className={`p-2.5 transition-colors ${
            isRedSurface
              ? 'text-white hover:text-white/80'
              : 'text-[#B81118] hover:text-[#ED1B24]'
          }`}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleShiftWindows('next')}
          aria-label={t.partners.nextAria}
          className={`p-2.5 transition-colors ${
            isRedSurface
              ? 'text-white hover:text-white/80'
              : 'text-[#B81118] hover:text-[#ED1B24]'
          }`}
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </Reveal>
    </div>
  );
}
