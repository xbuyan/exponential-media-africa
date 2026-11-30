import React, { useMemo, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  AFRICA_MAP_COUNTRIES,
  AFRICA_MAP_VIEWBOX,
  resolveActiveHighlightMarket,
  resolveDesktopCalloutMarket,
  type ActiveAfricaMarketKey,
  type AfricaMapCountry,
} from '../data/africaMapData';
import { TERRITORY_MARKETS } from '../data/seedData';

interface AfricaCoverageMapProps {
  onOpenInquiry: (preselectedService?: string) => void;
}

type CalloutPlacement = 'top' | 'top-right-anchor' | 'left' | 'bottom-right' | 'bottom';

const POPUP_OFFSETS: Record<
  ActiveAfricaMarketKey,
  { placement: CalloutPlacement }
> = {
  Kenya: { placement: 'top-right-anchor' },
  Uganda: { placement: 'top' },
  Rwanda: { placement: 'bottom-right' },
  DRC: { placement: 'left' },
  Zambia: { placement: 'bottom' },
};

const HUB_CONNECTIONS: Array<{ from: ActiveAfricaMarketKey; to: ActiveAfricaMarketKey }> = [
  { from: 'Kenya', to: 'Uganda' },
  { from: 'Kenya', to: 'Rwanda' },
  { from: 'Kenya', to: 'DRC' },
  { from: 'Kenya', to: 'Zambia' },
];

export function AfricaCoverageMap({ onOpenInquiry }: AfricaCoverageMapProps) {
  const { t, localizeMarket } = useLanguage();
  const [hoveredMapMarket, setHoveredMapMarket] = useState<ActiveAfricaMarketKey | null>(null);
  const [hoveredCardMarket, setHoveredCardMarket] = useState<ActiveAfricaMarketKey | null>(null);
  const [tappedMarket, setTappedMarket] = useState<ActiveAfricaMarketKey | null>(null);

  const desktopCalloutKey = resolveDesktopCalloutMarket(hoveredMapMarket);
  const activeHighlightKey = resolveActiveHighlightMarket(
    hoveredMapMarket,
    hoveredCardMarket,
    tappedMarket
  );
  const mobileCardKey = hoveredMapMarket ?? tappedMarket;

  const marketByCountry = useMemo(() => {
    const map = new Map<ActiveAfricaMarketKey, (typeof TERRITORY_MARKETS)[number]>();
    for (const raw of TERRITORY_MARKETS) {
      map.set(raw.country as ActiveAfricaMarketKey, localizeMarket(raw));
    }
    return map;
  }, [localizeMarket]);

  const activeFeaturesByKey = useMemo(() => {
    const map = new Map<ActiveAfricaMarketKey, AfricaMapCountry>();
    for (const country of AFRICA_MAP_COUNTRIES) {
      if (country.marketKey) {
        map.set(country.marketKey, country);
      }
    }
    return map;
  }, []);

  const calloutGeo = desktopCalloutKey ? activeFeaturesByKey.get(desktopCalloutKey) : undefined;
  const calloutMarketInfo = desktopCalloutKey ? marketByCountry.get(desktopCalloutKey) : undefined;
  const mobileMarketInfo = mobileCardKey ? marketByCountry.get(mobileCardKey) : undefined;
  const kenyaGeo = activeFeaturesByKey.get('Kenya');

  const popupStyle = useMemo<React.CSSProperties>(() => {
    if (!calloutGeo) return {};
    const leftPct = (calloutGeo.cx / 760) * 100;
    const topPct = (calloutGeo.cy / 800) * 100;
    return {
      left: `${leftPct.toFixed(2)}%`,
      top: `${topPct.toFixed(2)}%`,
    };
  }, [calloutGeo]);

  const popupPlacement = desktopCalloutKey
    ? (POPUP_OFFSETS[desktopCalloutKey]?.placement ?? 'top')
    : 'top';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      <div className="lg:col-span-7">
        <div className="relative rounded-2xl bg-[#FAF5F5] border border-[#B81118]/15 p-3 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-3 border-b border-[#B81118]/10 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 font-bold text-[#B81118]">
                <span className="w-3 h-3 rounded-sm bg-[#B81118] inline-block" aria-hidden="true" />
                <span>{t.contact.activeMarketsLegend}</span>
              </span>
              <span className="inline-flex items-center gap-2 font-medium text-[#5C3A3C]">
                <span
                  className="w-3 h-3 rounded-sm bg-[#E5DADA] border border-[#CBBABA] inline-block"
                  aria-hidden="true"
                />
                <span>{t.contact.continentLegend}</span>
              </span>
            </div>
          </div>

          <div
            className="relative w-full max-w-[600px] mx-auto mt-3 select-none"
            data-testid="africa-coverage-map"
          >
            <svg
              viewBox={AFRICA_MAP_VIEWBOX}
              role="img"
              aria-label="Map of Africa divided by countries with Kenya, Uganda, Rwanda, DRC, and Zambia highlighted in red"
              className="w-full h-auto block overflow-visible"
              onMouseLeave={() => {
                setHoveredMapMarket(null);
                setTappedMarket(null);
              }}
            >
              <g>
                {AFRICA_MAP_COUNTRIES.map((country) => {
                  const isActiveHub = Boolean(country.marketKey);
                  const isCurrent = country.marketKey === activeHighlightKey;

                  if (!isActiveHub) {
                    return (
                      <path
                        key={country.id}
                        d={country.d}
                        fill="#E8DFDF"
                        stroke="#FFFFFF"
                        strokeWidth={1.1}
                        strokeLinejoin="round"
                        className="transition-colors duration-200 hover:fill-[#DCCACA]"
                        onMouseEnter={() => setHoveredMapMarket(null)}
                        onClick={() => setTappedMarket(null)}
                      >
                        <title>{country.name}</title>
                      </path>
                    );
                  }

                  const marketKey = country.marketKey as ActiveAfricaMarketKey;
                  const market = marketByCountry.get(marketKey);

                  return (
                    <path
                      key={country.id}
                      d={country.d}
                      data-active-country={marketKey}
                      role="button"
                      tabIndex={0}
                      aria-label={`${market?.country || country.name}: ${market?.role || ''} — ${market?.notes || ''}`}
                      aria-pressed={activeHighlightKey === marketKey}
                      fill={isCurrent ? '#ED1B24' : '#B81118'}
                      stroke="#FFFFFF"
                      strokeWidth={isCurrent ? 2.4 : 1.5}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-all duration-300 outline-none focus-visible:stroke-[#2A1214] focus-visible:stroke-[3]"
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') {
                          setHoveredMapMarket(marketKey);
                        }
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType !== 'touch') {
                          setHoveredMapMarket((prev) => (prev === marketKey ? null : prev));
                        }
                      }}
                      onFocus={() => setHoveredMapMarket(marketKey)}
                      onBlur={() => setHoveredMapMarket((prev) => (prev === marketKey ? null : prev))}
                      onClick={(e) => {
                        if (hoveredMapMarket !== marketKey) {
                          setTappedMarket((prev) => (prev === marketKey ? null : marketKey));
                        } else if (e.detail === 0) {
                          setHoveredMapMarket((prev) => (prev === marketKey ? null : marketKey));
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setHoveredMapMarket((prev) => (prev === marketKey ? null : marketKey));
                        } else if (e.key === 'Escape') {
                          setHoveredMapMarket(null);
                          setTappedMarket(null);
                        }
                      }}
                    >
                      <title>{`${market?.country || country.name} — ${market?.role || ''}`}</title>
                    </path>
                  );
                })}
              </g>

              {kenyaGeo && (
                <g pointerEvents="none" aria-hidden="true">
                  {HUB_CONNECTIONS.map(({ to }) => {
                    const targetGeo = activeFeaturesByKey.get(to);
                    if (!targetGeo) return null;
                    const midX = (kenyaGeo.cx + targetGeo.cx) / 2;
                    const midY = Math.min(kenyaGeo.cy, targetGeo.cy) - 18;
                    const isHighlighted = activeHighlightKey === to || activeHighlightKey === 'Kenya';
                    return (
                      <path
                        key={to}
                        d={`M ${kenyaGeo.cx} ${kenyaGeo.cy} Q ${midX} ${midY} ${targetGeo.cx} ${targetGeo.cy}`}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity={isHighlighted ? 0.92 : 0.45}
                        strokeWidth={isHighlighted ? 2.1 : 1.3}
                        strokeDasharray="4 4"
                      />
                    );
                  })}
                </g>
              )}

              <g pointerEvents="none" aria-hidden="true">
                {TERRITORY_MARKETS.map((raw) => {
                  const key = raw.country as ActiveAfricaMarketKey;
                  const geo = activeFeaturesByKey.get(key);
                  if (!geo) return null;
                  const isCurrent = key === activeHighlightKey;
                  return (
                    <g key={key} transform={`translate(${geo.cx}, ${geo.cy})`}>
                      {isCurrent && (
                        <circle
                          r={12}
                          fill="#FFFFFF"
                          fillOpacity={0.35}
                          className="animate-ping"
                        />
                      )}
                      <circle
                        r={isCurrent ? 6.5 : 4.5}
                        fill="#FFFFFF"
                        stroke="#7A090F"
                        strokeWidth={isCurrent ? 2.5 : 1.8}
                      />
                    </g>
                  );
                })}
              </g>
            </svg>

            {calloutGeo && calloutMarketInfo && (
              <div
                style={popupStyle}
                role="status"
                aria-live="polite"
                data-testid="africa-map-callout"
                className={`hidden sm:block absolute z-20 w-72 pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  popupPlacement === 'top'
                    ? '-translate-x-1/2 -translate-y-[calc(100%+18px)]'
                    : popupPlacement === 'top-right-anchor'
                      ? '-translate-x-[72%] -translate-y-[calc(100%+18px)]'
                      : popupPlacement === 'left'
                        ? '-translate-x-[calc(100%+18px)] -translate-y-1/2'
                        : popupPlacement === 'bottom-right'
                          ? 'translate-x-[18px] translate-y-[16px]'
                          : '-translate-x-1/2 translate-y-[18px]'
                }`}
              >
                <div className="relative rounded-2xl bg-[#9E0E15] text-white p-4 shadow-[0_18px_40px_rgba(122,9,15,0.34)] border border-white/25">
                  <div
                    aria-hidden="true"
                    className={`absolute w-3.5 h-3.5 bg-[#9E0E15] rotate-45 ${
                      popupPlacement === 'top'
                        ? 'left-1/2 -translate-x-1/2 -bottom-2 border-r border-b border-white/25'
                        : popupPlacement === 'top-right-anchor'
                          ? 'left-[72%] -translate-x-1/2 -bottom-2 border-r border-b border-white/25'
                          : popupPlacement === 'left'
                            ? '-right-2 top-1/2 -translate-y-1/2 border-r border-t border-white/25'
                            : popupPlacement === 'bottom-right'
                              ? 'left-3 -top-2 border-l border-t border-white/25'
                              : 'left-1/2 -translate-x-1/2 -top-2 border-l border-t border-white/25'
                    }`}
                  />
                  <div className="flex items-center justify-start gap-2 mb-1">
                    <span className="inline-flex items-center gap-1.5 text-sm font-display font-bold uppercase tracking-wide text-white">
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{calloutMarketInfo.country}</span>
                    </span>
                  </div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/85 mb-1.5">
                    {calloutMarketInfo.role}
                  </div>
                  <p className="text-xs text-white/95 leading-relaxed mb-2.5">
                    {calloutMarketInfo.notes}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenInquiry()}
                    className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-white/80 transition-colors"
                  >
                    <span>{t.contact.startMarketBrief}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {mobileMarketInfo && (
            <div
              role="status"
              aria-live="polite"
              data-testid="africa-map-mobile-callout"
              className="sm:hidden mt-3 rounded-xl bg-[#9E0E15] text-white p-4 shadow-md border border-white/20"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="inline-flex items-center gap-1.5 text-base font-display font-bold text-white">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{mobileMarketInfo.country}</span>
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  {mobileMarketInfo.role}
                </span>
              </div>
              <p className="text-xs text-white/95 leading-relaxed mb-2.5">
                {mobileMarketInfo.notes}
              </p>
              <button
                type="button"
                onClick={() => onOpenInquiry()}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white underline underline-offset-4"
              >
                <span>{t.contact.startMarketBrief}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 space-y-3">
        {TERRITORY_MARKETS.map((rawMarket) => {
          const marketKey = rawMarket.country as ActiveAfricaMarketKey;
          const market = localizeMarket(rawMarket);
          const isCurrent = marketKey === activeHighlightKey;
          return (
            <button
              key={rawMarket.country}
              type="button"
              aria-pressed={isCurrent}
              onMouseEnter={() => setHoveredCardMarket(marketKey)}
              onMouseLeave={() => setHoveredCardMarket(null)}
              onClick={() => onOpenInquiry()}
              className={`w-full text-left rounded-xl p-4 sm:p-5 transition-all duration-300 border cursor-pointer flex items-start justify-between gap-4 ${
                isCurrent
                  ? 'bg-[#B81118] text-white border-[#9E0E15] shadow-[0_12px_28px_rgba(184,17,24,0.24)] -translate-y-0.5'
                  : 'bg-[#FAF5F5] text-[#2A1214] border-[#B81118]/12 hover:bg-[#F5EBEB]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      isCurrent ? 'text-white' : 'text-[#B81118]'
                    }`}
                    aria-hidden="true"
                  />
                  <h3
                    className={`text-lg font-display font-bold ${
                      isCurrent ? 'text-white' : 'text-[#B81118]'
                    }`}
                  >
                    {market.country}
                  </h3>
                </div>
                <div
                  className={`text-xs font-bold ${
                    isCurrent ? 'text-white/90' : 'text-[#2A1214]'
                  }`}
                >
                  {market.role}
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    isCurrent ? 'text-white/90' : 'text-[#4A2527]'
                  }`}
                >
                  {market.notes}
                </p>
              </div>
              <ArrowRight
                className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
                  isCurrent ? 'text-white translate-x-0.5' : 'text-[#B81118]/70'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
