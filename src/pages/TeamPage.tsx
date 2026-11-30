import React from 'react';
import { ArrowRight, User } from 'lucide-react';
import { LandingHero } from '../components/LandingHero';
import { OptimizedImage } from '../components/OptimizedImage';
import { Reveal } from '../components/ScrollReveal';
import { SeoHead } from '../components/SeoHead';
import { useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { EXECUTIVE_DIRECTOR_PORTRAIT, PAGE_HERO_SEO } from '../data/pageHeroes';
import { splitHeroHeadline } from '../lib/headline';

interface TeamPageProps {
  onNavigate: (path: string) => void;
  onOpenInquiry: () => void;
}

interface TeamSlot {
  id: string;
  name: string;
  role: string;
  division: string;
  bio: string;
  photoUrl?: string;
}

const DEFAULT_TEAM_SLOTS: TeamSlot[] = [
  {
    id: 'exec-duncan-aboka',
    name: 'Duncan Aboka',
    role: 'Managing Director',
    division: 'Executive Leadership',
    bio: 'Leads agency strategy and client partnerships, aligning teams and resources from brief through execution. Sets delivery priorities and keeps client objectives connected to day-to-day project decisions.',
    photoUrl: EXECUTIVE_DIRECTOR_PORTRAIT,
  },
  {
    id: 'sam-osewe',
    name: 'Sam Osewe',
    role: 'Regional Director Operations',
    division: 'Operations',
    bio: 'Leads regional operations, coordinating people, timelines, and resources so client projects move smoothly from brief to delivery. Works across accounts and production teams to resolve operational blockers and keep milestones clear.',
    photoUrl: '/assets/profile/team/sam-osewe.jpg',
  },
  {
    id: 'ann-glory-wambui',
    name: 'Ann Glory Wambui',
    role: 'Account Manager',
    division: 'Client Services',
    bio: 'Manages client communication and account priorities, keeping briefs, approvals, and deliverables aligned with project goals. Connects client feedback with the right internal teams and tracks follow-through through review and delivery.',
    photoUrl: '/assets/profile/team/ann-glory-wambui.jpg',
  },
  {
    id: 'sharon-odeko',
    name: 'Sharon Odeko',
    role: 'Business Operations Lead',
    division: 'Operations',
    bio: 'Coordinates business operations and internal processes that keep client projects organized, resourced, and moving on schedule. Clarifies ownership and supports teams with the planning needed for reliable delivery.',
    photoUrl: '/assets/profile/team/sharon-odeko.jpg',
  },
  {
    id: 'chris-ontita',
    name: 'Chris Ontita',
    role: 'Finance Officer',
    division: 'Finance',
    bio: 'Supports project budgeting, financial records, and payment coordination to help teams deliver client work responsibly. Tracks budget details and maintains clear financial documentation for project administration.',
    photoUrl: '/assets/profile/team/chris-ontita.jpg',
  },
  {
    id: 'billy-marande',
    name: 'Billy Marande',
    role: 'Digital Marketing Project Manager',
    division: 'Digital Marketing',
    bio: 'Plans and manages digital marketing projects, coordinating campaign schedules and deliverables around client objectives. Keeps stakeholders aligned on priorities, tracks progress, and helps digital work move through review and launch.',
    photoUrl: '/assets/profile/team/billy-marande.jpg',
  },
  {
    id: 'aurelia-muhanji',
    name: 'Aurelia Muhanji',
    role: 'Digital Marketing Associate',
    division: 'Digital Marketing',
    bio: 'Supports digital campaign execution through content coordination, platform updates, and day-to-day marketing tasks. Helps keep publishing calendars and campaign materials organized, and flags follow-ups needed by the account team.',
    photoUrl: '/assets/profile/team/aurelia-muhanji.jpg',
  },
  {
    id: 'abraham-wanyonyi',
    name: 'Abraham Wanyonyi',
    role: 'Media Buy',
    division: 'Media Buying',
    bio: 'Plans and coordinates media buys to help client campaigns reach target audiences within agreed budgets. Supports placement scheduling, budget tracking, and campaign checks so media activity follows the approved plan.',
    photoUrl: '/assets/profile/team/abraham-wanyonyi.jpg',
  },
  {
    id: 'treza-achieng-ouma',
    name: 'Treza Achieng Ouma',
    role: 'Business Development Representative',
    division: 'Business Development',
    bio: 'Builds prospect relationships, understands business needs, and connects potential clients with relevant agency services. Supports early discovery conversations and helps prepare clear next steps for prospective client briefs.',
    photoUrl: '/assets/profile/team/treza-achieng-ouma.jpg',
  },
  {
    id: 'tuiza-amondi-ongodo',
    name: 'Tuiza Amondi Ongodo',
    role: 'Business Development Representative',
    division: 'Business Development',
    bio: 'Develops new business opportunities and helps translate prospective client needs into clear project conversations. Qualifies initial requirements, coordinates follow-up, and connects prospects with the agency teams best suited to their goals.',
    photoUrl: '/assets/profile/team/tuiza-amondi-ongodo.jpg',
  },
  {
    id: 'maxwell-simba',
    name: 'Maxwell Simba',
    role: 'Visual Content Creator',
    division: 'Creative',
    bio: 'Creates brand-aligned visual content that supports client storytelling and campaign delivery across digital channels. Develops and adapts creative assets to fit project briefs, brand guidelines, and the formats required by campaign teams.',
  },
  {
    id: 'irene-odhiambo',
    name: 'Irene Odhiambo',
    role: 'Digital Marketing Associate',
    division: 'Digital Marketing',
    bio: 'Assists with campaign execution, content scheduling, and online audience engagement for client accounts. Helps maintain consistent publishing, monitors day-to-day activity, and supports account teams with routine campaign coordination.',
    photoUrl: '/assets/profile/team/irene-odhiambo.jpg',
  },
  {
    id: 'timothy-wachira',
    name: 'Timothy Wachira',
    role: 'Digital Marketing Associate',
    division: 'Digital Marketing',
    bio: 'Supports digital marketing activity and campaign coordination to keep work aligned with client goals and calendars. Assists with preparing campaign assets, tracking scheduled work, and keeping delivery tasks organized.',
    photoUrl: '/assets/profile/team/timothy-wachira.jpg',
  },
  {
    id: 'paul-jakoyo',
    name: 'Paul Jakoyo',
    role: 'On ground Project Manager',
    division: 'Project Operations',
    bio: 'Coordinates on-ground project activity, teams, and logistics to deliver client activations on schedule. Supports event preparation, crew coordination, site readiness, and communication during live delivery.',
    photoUrl: '/assets/profile/team/paul-jakoyo.jpg',
  },
];

export function TeamPage({ onOpenInquiry }: TeamPageProps) {
  const { teamMembers } = useCms();
  const { t, localizeTeamSlot } = useLanguage();

  const teamSlots: TeamSlot[] = DEFAULT_TEAM_SLOTS.map((slot) => {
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

  const { lead: heroLead, accent: heroAccent } = splitHeroHeadline(t.team.heroTitle);

  return (
    <div>
      <SeoHead
        title={t.seo.teamTitle}
        description={t.seo.teamDescription}
        path="/team"
        imageUrl={PAGE_HERO_SEO.team.url}
        imageAlt={PAGE_HERO_SEO.team.alt}
        imageWidth={PAGE_HERO_SEO.team.width}
        imageHeight={PAGE_HERO_SEO.team.height}
        schemaType="AboutPage"
        breadcrumbName={t.team.heroTitle}
      />

      <LandingHero
        imageUrl={PAGE_HERO_SEO.team.url}
        imageAlt={PAGE_HERO_SEO.team.alt}
        imageWidth={PAGE_HERO_SEO.team.width}
        imageHeight={PAGE_HERO_SEO.team.height}
        headlineLead={heroLead}
        headlineAccent={heroAccent}
        subtitle={t.team.heroSubtitle}
      >
        <button
          type="button"
          onClick={onOpenInquiry}
          className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 text-sm font-bold bg-white hover:bg-white/90 text-[#9E0E15] rounded-md transition-all duration-300 hover:-translate-y-0.5 whitespace-nowrap shadow-sm"
        >
          <span>{t.team.startProject}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </LandingHero>

      <section className="bg-[#B81118] text-white py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only text-2xl sm:text-4xl">{t.team.heroTitle}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {teamSlots.map((member, index) => (
              <Reveal
                key={member.id}
                variant={index % 2 === 0 ? 'slide-left' : 'slide-down'}
                delayMs={index * 35}
              >
                <article className="flex min-h-[88px] items-start gap-3 rounded-lg border border-white/20 bg-white/5 px-3 py-3 transition-colors hover:bg-white/10 sm:gap-4 sm:px-4">
                  <div className="mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white text-[#B81118] ring-2 ring-white/70 sm:mt-1 sm:h-16 sm:w-16">
                    {member.photoUrl ? (
                      <OptimizedImage
                        src={member.photoUrl}
                        alt={`${member.name} — ${member.role}`}
                        width={128}
                        height={128}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-display font-bold text-white tracking-tight">
                      {member.name}
                    </h3>
                    <p className="text-sm text-white/80 leading-snug">{member.role}</p>
                    <p className="mt-1 text-sm text-white/75 leading-relaxed">{member.bio}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#B81118] text-white py-20 md:py-24 border-t border-white/15">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal variant="slide-down">
            <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight leading-[1.08] uppercase text-white [text-wrap:balance] mb-5">
              {t.team.collaborateHeading}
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
              onClick={onOpenInquiry}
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
