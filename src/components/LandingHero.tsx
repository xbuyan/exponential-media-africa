import React from 'react';
import { OptimizedImage } from './OptimizedImage';

interface LandingHeroProps {
  imageUrl: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  priority?: boolean;
  headlineLead: string;
  headlineAccent?: string;
  subtitle: string;
  children?: React.ReactNode;
}

export function LandingHero({
  imageUrl,
  imageAlt,
  imageWidth = 1672,
  imageHeight = 941,
  priority = true,
  headlineLead,
  headlineAccent,
  subtitle,
  children,
}: LandingHeroProps) {
  return (
    <section className="relative w-full md:aspect-[16/9] md:flex md:items-center bg-[#D81921] text-white overflow-hidden border-b border-white/15">
      <div className="relative w-full aspect-[16/9] md:aspect-auto md:absolute md:inset-0 md:h-full overflow-hidden pointer-events-none">
        <OptimizedImage
          src={imageUrl}
          alt={imageAlt}
          priority={priority}
          width={imageWidth}
          height={imageHeight}
          containerClassName="w-full h-full"
          className="w-full h-full object-cover object-center opacity-100"
        />
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#D81921]"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#DC1920]/90 via-[#ED1B24]/56 via-[46%] to-transparent"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-b from-[#D81921]/20 via-transparent to-[#D81921]/20"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 pb-10 md:pt-12 md:pb-20 lg:pb-24">
        <div className="max-w-xl lg:max-w-2xl space-y-4 sm:space-y-5">
          <h1 className="text-[2.25rem] sm:text-5xl lg:text-[4rem] xl:text-[4.5rem] font-display font-bold tracking-[-0.04em] leading-[0.98] [text-wrap:balance]">
            {headlineLead && (
              <span className="hero-slide-left block text-white drop-shadow-[0_2px_12px_rgba(122,9,15,0.45)]">
                {headlineLead}
              </span>
            )}
            {headlineAccent && (
              <span className="hero-slide-left-delay-1 block text-black drop-shadow-[0_1px_10px_rgba(255,255,255,0.18)]">
                {headlineAccent}
              </span>
            )}
          </h1>

          <p className="hero-slide-left-delay-1 text-sm sm:text-base lg:text-lg text-white/95 leading-relaxed max-w-xl drop-shadow-[0_1px_10px_rgba(122,9,15,0.45)]">
            {subtitle}
          </p>

          {children && <div className="hero-slide-down-delay-1 pt-1">{children}</div>}
        </div>
      </div>
    </section>
  );
}
