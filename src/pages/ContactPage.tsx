import React, { useMemo } from 'react';
import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AfricaCoverageMap } from '../components/AfricaCoverageMap';
import { OfficeLocationsMap, type OfficeLocationInput } from '../components/OfficeLocationsMap';
import { LandingHero } from '../components/LandingHero';
import { ProjectInquiryForm } from '../components/ProjectInquiryForm';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { PAGE_HERO_SEO } from '../data/pageHeroes';
import { VERIFIED_CONTACT } from '../data/seedData';
import { splitHeroHeadline } from '../lib/headline';
import { isSafeExternalHttpUrl, sanitizeMailtoHref, sanitizeTelHref } from '../lib/validation';

interface ContactPageProps {
  onNavigate: (path: string) => void;
  onOpenInquiry: () => void;
}

export function ContactPage({ onNavigate, onOpenInquiry }: ContactPageProps) {
  const { settings } = useCms();
  const { t } = useLanguage();

  const offices = useMemo<OfficeLocationInput[]>(() => {
    return [
      {
        id: 'hq',
        label: 'Exponential Marketing Agency HQ (Kilimani)',
        query: `${settings.headquartersAddress}`,
      },
    ];
  }, [settings.headquartersAddress]);

  const activeSocials = useMemo(
    () =>
      (['instagram', 'linkedin', 'youtube', 'x'] as const)
        .map((net) => ({ net, url: settings.socialLinks[net] }))
        .filter((item) => isSafeExternalHttpUrl(item.url || '')),
    [settings.socialLinks]
  );

  return (
    <div>
      <SeoHead
        title={t.seo.contactTitle}
        description={t.seo.contactDescription}
        path="/contact"
        imageUrl={PAGE_HERO_SEO.contact.url}
        imageAlt={PAGE_HERO_SEO.contact.alt}
        imageWidth={PAGE_HERO_SEO.contact.width}
        imageHeight={PAGE_HERO_SEO.contact.height}
        schemaType="ContactPage"
        breadcrumbName={t.nav.contact}
      />

      {(() => {
        const { lead, accent } = splitHeroHeadline(t.contact.heroTitle);
        return (
          <LandingHero
            imageUrl={PAGE_HERO_SEO.contact.url}
            imageAlt={PAGE_HERO_SEO.contact.alt}
            imageWidth={PAGE_HERO_SEO.contact.width}
            imageHeight={PAGE_HERO_SEO.contact.height}
            headlineLead={lead}
            headlineAccent={accent}
            subtitle={t.contact.heroSubtitle}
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
        );
      })()}

      <section className="bg-[#B81118] text-white py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal variant="slide-down" className="w-full space-y-8">
            <div className="max-w-3xl">
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white mb-2">
                {t.contact.startBriefHeading}
              </h2>
              <p className="text-base sm:text-lg text-white/90 leading-relaxed">
                {t.contact.startBriefBody}
              </p>
            </div>
            <ProjectInquiryForm darkSurface={true} onNavigate={onNavigate} />
          </Reveal>
        </div>
      </section>

      <section className="bg-white text-[#2A1214] py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="slide-left" className="max-w-3xl space-y-3">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-[#B81118]">
              {t.contact.regionalCoverageHeading}
            </h2>
            <p className="text-base sm:text-lg text-[#4A2527] leading-relaxed">
              {t.contact.regionalCoverageBody}
            </p>
          </Reveal>

          <Reveal variant="slide-down" delayMs={60}>
            <AfricaCoverageMap onOpenInquiry={() => onOpenInquiry()} />
          </Reveal>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-20 md:py-24 border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Reveal variant="slide-left" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-[0.16em] text-white/80">
                {t.contact.verifiedContactHeading}
              </div>
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white">
                {t.contact.visitOfficeHeading}
              </h2>
            </div>
            <p className="text-base sm:text-lg text-white/90 max-w-xl">
              {t.contact.visitOfficeSub}
            </p>
          </Reveal>

          <Reveal variant="slide-down" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            <div className="rounded-xl border border-white/15 bg-[#9E0E15]/55 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/85">
                  <MapPin className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                  <span>{t.contact.hqLabel}</span>
                </div>
                <p className="text-base text-white/95 leading-relaxed">
                  {settings.headquartersAddress}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.headquartersAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-white/80 transition-colors pt-2 border-t border-white/10"
              >
                <span>Open in Google Maps</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#9E0E15]/55 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/85">
                  <Phone className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                  <span>{t.contact.phoneLabel}</span>
                </div>
                <div className="space-y-1.5 text-base">
                  <div>
                    <a
                      href={sanitizeTelHref(settings.primaryPhone)}
                      className="font-semibold text-white hover:text-white/80 transition-colors"
                    >
                      {settings.primaryPhone}
                    </a>
                  </div>
                  {settings.secondaryPhone && (
                    <div>
                      <a
                        href={sanitizeTelHref(settings.secondaryPhone)}
                        className="text-white/90 hover:text-white transition-colors"
                      >
                        {settings.secondaryPhone}
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-xs text-white/80 pt-2 border-t border-white/10">
                Mon – Fri · 8:30 AM – 5:30 PM EAT
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-[#9E0E15]/55 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5 min-w-0">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/85">
                  <Mail className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                  <span>{t.contact.emailLabel}</span>
                </div>
                <a
                  href={sanitizeMailtoHref(settings.email)}
                  className="block text-base font-semibold text-white hover:text-white/80 transition-colors break-words"
                >
                  {settings.email}
                </a>
              </div>
              {activeSocials.length > 0 && (
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-white/75">
                    {t.contact.officialChannels}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                    {activeSocials.map(({ net, url }) => (
                      <a
                        key={net}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-white/90 hover:text-white capitalize transition-colors"
                      >
                        <span>{net === 'x' ? 'X' : net}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-white/15 bg-[#9E0E15]/55 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white/85">
                  <MessageCircle className="w-4 h-4 text-white shrink-0" aria-hidden="true" />
                  <span>Direct Messaging</span>
                </div>
                <p className="text-base text-white/90 leading-relaxed">
                  Connect directly with our Kilimani client desk for campaign timelines and rapid briefs.
                </p>
              </div>
              <a
                href={VERIFIED_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.contact.whatsappBtn}</span>
              </a>
            </div>
          </Reveal>

          <Reveal variant="slide-down" delayMs={90}>
            <OfficeLocationsMap offices={offices} />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
