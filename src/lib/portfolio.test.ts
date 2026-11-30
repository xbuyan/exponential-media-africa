import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_SERVICE_ROUTES,
  CORE_SIX_SERVICES,
  filterProjectsByCategory,
  findProjectBySlug,
  findServiceRouteBySlug,
  getProjectsForService,
  getRelatedProjects,
  getServiceSlug,
  normalizeLegacyServiceTitle,
  shouldShowServiceSelectedWork,
} from './portfolio.ts';
import { getArticleCardImageUrl, getProjectCardImageUrl } from '../data/cardImages.ts';
import { DEFAULT_PORTFOLIO_PROJECTS, DEFAULT_SERVICES } from '../data/seedData.ts';
import { PROJECT_DETAILS, getFallbackDetailForProject } from '../data/projectDetails.ts';
import { SERVICE_DETAILS } from '../data/serviceDetails.ts';

test('agency defines strictly the six core exclusive services', () => {
  assert.deepEqual(CORE_SIX_SERVICES, [
    'Social Media Management',
    'Content Creation & Marketing',
    'Influencer Marketing',
    'Media Buying',
    'Brand Activation',
    'Visual Design',
  ]);
  assert.equal(DEFAULT_SERVICES.length, 6);
  const serviceTitles = DEFAULT_SERVICES.map((s) => s.title);
  assert.deepEqual(serviceTitles, [...CORE_SIX_SERVICES]);
});

test('filterProjectsByCategory returns visible projects matching category', () => {
  const all = filterProjectsByCategory(DEFAULT_PORTFOLIO_PROJECTS, 'All');
  assert.equal(all.length, DEFAULT_PORTFOLIO_PROJECTS.length);

  const branding = filterProjectsByCategory(DEFAULT_PORTFOLIO_PROJECTS, 'Branding');
  assert.ok(branding.length >= 3);
  assert.ok(branding.every((p) => p.category === 'Branding'));
});

test('findProjectBySlug resolves Cinnamon Energies even with trailing slash', () => {
  const found = findProjectBySlug(
    DEFAULT_PORTFOLIO_PROJECTS,
    'cinnamon-energies-complete-brand-identity/'
  );
  assert.ok(found);
  assert.equal(found.clientName, 'Cinnamon Energies');
});

test('event imagery refreshes portfolio and insight cards without changing their detail covers', () => {
  const project = {
    slug: 'chicken-inn-retail-events-mall-activations',
    imageUrl: '/assets/profile/work/chicken-inn-bbs-mall-1.jpg',
  };
  const article = {
    slug: 'bridging-influencer-storytelling-and-on-ground-activations',
    imageUrl: '/assets/profile/work/galitos-waiyaki-way.jpg',
  };

  assert.equal(
    getProjectCardImageUrl(project),
    '/assets/profile/work/events/chicken-inn-dsc00365.jpg'
  );
  assert.equal(
    getArticleCardImageUrl(article),
    '/assets/profile/work/events/galitos-narok-99.jpg'
  );
  assert.equal(project.imageUrl, '/assets/profile/work/chicken-inn-bbs-mall-1.jpg');
  assert.equal(article.imageUrl, '/assets/profile/work/galitos-waiyaki-way.jpg');
  assert.equal(
    getProjectCardImageUrl({ slug: 'unmapped-project', imageUrl: '/original.jpg' }),
    '/original.jpg'
  );
});

test('Cinnamon Energies has rich multi-section detail data', () => {
  const detail = PROJECT_DETAILS['cinnamon-energies-complete-brand-identity'];
  assert.ok(detail);
  assert.ok(detail.executiveOverview.length >= 2);
  assert.ok(detail.strategicObjectives.length >= 4);
  assert.ok(detail.specifications.length >= 5);
  assert.ok(detail.executionPhases.length === 4);
  assert.ok(detail.deliverableDetails.length >= 4);
  assert.ok(detail.documentedOutcomes.length >= 3);
});

test('getFallbackDetailForProject builds full detail structure for every project', () => {
  for (const project of DEFAULT_PORTFOLIO_PROJECTS) {
    const detail = PROJECT_DETAILS[project.slug] || getFallbackDetailForProject(project);
    assert.ok(detail.executiveOverview.length >= 2, `Missing overview for ${project.slug}`);
    assert.ok(detail.executionPhases.length === 4, `Missing 4 phases for ${project.slug}`);
    assert.ok(detail.deliverableDetails.length >= 1, `Missing deliverables for ${project.slug}`);
  }
});

test('getRelatedProjects excludes current slug and prioritizes matching category', () => {
  const related = getRelatedProjects(
    DEFAULT_PORTFOLIO_PROJECTS,
    'cinnamon-energies-complete-brand-identity',
    3
  );
  assert.equal(related.length, 3);
  assert.ok(related.every((p) => p.slug !== 'cinnamon-energies-complete-brand-identity'));
  assert.equal(related[0].category, 'Branding');
});

test('normalizeLegacyServiceTitle maps legacy labels cleanly to the six service names', () => {
  assert.equal(normalizeLegacyServiceTitle('Media Buy'), 'Media Buying');
  assert.equal(normalizeLegacyServiceTitle('Brand Activation & Events'), 'Brand Activation');
  assert.equal(normalizeLegacyServiceTitle('Visual Design & Brand Identity'), 'Visual Design');
  assert.equal(normalizeLegacyServiceTitle('Influencer Marketing'), 'Influencer Marketing');
});

test('all six core services have dedicated standalone pages, 5 process stages, and matching previous works', () => {
  assert.equal(CORE_SERVICE_ROUTES.length, 6);

  for (const serviceTitle of CORE_SIX_SERVICES) {
    const slug = getServiceSlug(serviceTitle);
    const route = findServiceRouteBySlug(slug);
    assert.ok(route, `Missing route metadata for ${serviceTitle}`);

    const detail = SERVICE_DETAILS[slug];
    assert.ok(detail, `Missing rich service detail record for ${slug}`);
    assert.equal(detail.title, serviceTitle);
    assert.equal(detail.processStages.length, 5, `Expected 5 process stages for ${slug}`);
    assert.ok(detail.deliverablesScope.length >= 6, `Expected >=6 deliverables for ${slug}`);
    assert.ok(detail.extendedOverview.length >= 2, `Expected multi-paragraph overview for ${slug}`);

    const previousWorks = getProjectsForService(DEFAULT_PORTFOLIO_PROJECTS, slug, 6);
    assert.ok(previousWorks.length >= 3, `Expected >=3 previous works for ${slug}`);
  }

  const activationWorks = getProjectsForService(DEFAULT_PORTFOLIO_PROJECTS, 'brand-activation', 6);
  assert.ok(
    activationWorks.some((p) => p.category === 'Brand Activations'),
    'Brand Activation page must include Brand Activations case studies'
  );
  assert.ok(
    activationWorks.some((p) => p.slug.includes('galitos')),
    'Brand Activation page must include Galito’s activations'
  );
});

test('shouldShowServiceSelectedWork hides Selected Work on Media Buying only', () => {
  assert.equal(shouldShowServiceSelectedWork('media-buying'), false);
  assert.equal(shouldShowServiceSelectedWork('media-buying/'), false);
  assert.equal(shouldShowServiceSelectedWork('social-media-management'), true);
  assert.equal(shouldShowServiceSelectedWork('content-creation-and-marketing'), true);
  assert.equal(shouldShowServiceSelectedWork('influencer-marketing'), true);
  assert.equal(shouldShowServiceSelectedWork('brand-activation'), true);
  assert.equal(shouldShowServiceSelectedWork('visual-design'), true);
});

test('all 28 campaign work links resolve to valid case studies, safe URLs, and existing images', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { WORK_CAMPAIGN_LINKS, getCampaignLinksForProject } = await import(
    '../data/workCampaignLinks.ts'
  );
  const { isSafeExternalHttpUrl } = await import('./validation.ts');

  assert.equal(WORK_CAMPAIGN_LINKS.length, 28);
  assert.equal(
    WORK_CAMPAIGN_LINKS.filter((l) => l.stream === 'Influencer Marketing').length,
    17
  );
  assert.equal(
    WORK_CAMPAIGN_LINKS.filter((l) => l.stream === 'Social Media Management').length,
    4
  );
  assert.equal(
    WORK_CAMPAIGN_LINKS.filter((l) => l.stream === 'Content Creation & Marketing').length,
    7
  );

  for (const item of WORK_CAMPAIGN_LINKS) {
    assert.equal(isSafeExternalHttpUrl(item.url), true, `Invalid external URL for ${item.id}`);
    assert.ok(
      findProjectBySlug(DEFAULT_PORTFOLIO_PROJECTS, item.projectSlug),
      `Missing primary project slug ${item.projectSlug} for ${item.id}`
    );
    for (const relSlug of item.relatedProjectSlugs || []) {
      assert.ok(
        findProjectBySlug(DEFAULT_PORTFOLIO_PROJECTS, relSlug),
        `Missing related project slug ${relSlug} for ${item.id}`
      );
    }
    const diskPath = path.join(process.cwd(), 'public', item.imageUrl);
    assert.equal(fs.existsSync(diskPath), true, `Missing image for ${item.id}: ${diskPath}`);
    const bytes = fs.readFileSync(diskPath);
    const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
    const isWebp =
      bytes.slice(0, 4).toString() === 'RIFF' && bytes.slice(8, 12).toString() === 'WEBP';
    assert.equal(
      isJpg || isPng || isWebp,
      true,
      `Extracted campaign image for ${item.id} must be valid JPEG/PNG/WebP: ${diskPath}`
    );
    assert.ok(bytes.length > 3000, `Expected non-empty campaign image for ${item.id}`);
  }

  assert.equal(
    getCampaignLinksForProject('content-creation-tecno-big5-qsr-production').length,
    7
  );
  assert.equal(
    getCampaignLinksForProject('qsr-and-merican-social-media-management').length,
    4
  );
  assert.ok(getCampaignLinksForProject('simbisa-qsr-influencer-campaigns').length >= 7);
});

test('Recent Work, WorkPage, and CaseStudy campaign cards display only title without metadata subtext above or below', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const homeSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/HomePage.tsx'), 'utf8');
  const workSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/WorkPage.tsx'), 'utf8');
  const caseSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/CaseStudyPage.tsx'), 'utf8');

  for (const [label, src] of [
    ['HomePage.tsx', homeSrc],
    ['WorkPage.tsx', workSrc],
    ['CaseStudyPage.tsx', caseSrc],
  ] as const) {
    assert.equal(src.includes('{item.stream}'), false, `${label} must not render {item.stream} metadata on cards`);
    assert.equal(src.includes('{item.platform}'), false, `${label} must not render {item.platform} metadata on cards`);
    assert.equal(src.includes('{item.brand}'), false, `${label} must not render {item.brand} metadata on cards`);
    assert.equal(src.includes('{item.creatorOrChannel}'), false, `${label} must not render {item.creatorOrChannel} metadata on cards`);
    assert.equal(src.includes('{link.stream}'), false, `${label} must not render {link.stream} metadata on cards`);
    assert.equal(src.includes('{link.platform}'), false, `${label} must not render {link.platform} metadata on cards`);
    assert.equal(src.includes('{link.brand}'), false, `${label} must not render {link.brand} metadata on cards`);
    assert.equal(src.includes('{link.creatorOrChannel}'), false, `${label} must not render {link.creatorOrChannel} metadata on cards`);
  }

  assert.equal(workSrc.includes('>{project.category}'), false, 'WorkPage cards must not render {project.category} above title');
  assert.equal(workSrc.includes('>{project.summary}</p>'), false, 'WorkPage cards must not render {project.summary} below title');

  for (const [label, src] of [
    ['HomePage.tsx', homeSrc],
    ['WorkPage.tsx', workSrc],
    ['ServiceDetailPage.tsx', fs.readFileSync(path.join(process.cwd(), 'src/pages/ServiceDetailPage.tsx'), 'utf8')],
  ] as const) {
    assert.equal(src.includes('loading="lazy"'), true, `${label} Recent/Selected Work images must use loading="lazy"`);
    assert.equal(src.includes('animate-recent-work'), true, `${label} Recent/Selected Work must use marquee motion matching logos`);
    assert.equal(src.includes('hover:scale-['), true, `${label} Recent/Selected Work cards must include subtle hover scale animation`);
    assert.equal(src.includes('t.work.viewCaseStudyLabel'), true, `${label} Recent/Selected Work cards must keep accessible View Case Study label`);
    assert.equal(src.includes('<span>{t.work.viewCaseStudyLabel}</span>'), false, `${label} Recent/Selected Work cards must render arrow-only case study button next to title`);
  }

  const serviceSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/ServiceDetailPage.tsx'), 'utf8');
  assert.equal(serviceSrc.includes('getCampaignLinksForService'), true, 'ServiceDetailPage must display service-aligned direct campaign links');
  assert.equal(serviceSrc.includes('{project.category}'), false, 'ServiceDetailPage Selected Work cards must omit category/client metadata subtext');
});

test('All Disciplines interleaves streams so the first transitions mix Influencer, Social Media, and Content Creation', async () => {
  const {
    WORK_CAMPAIGN_LINKS,
    getCampaignLinksByStream,
    getCampaignLinksForService,
  } = await import('../data/workCampaignLinks.ts');

  const mixed = getCampaignLinksByStream('All', WORK_CAMPAIGN_LINKS);
  assert.equal(mixed.length, WORK_CAMPAIGN_LINKS.length);
  assert.deepEqual(
    mixed.slice(0, 3).map((item) => item.stream),
    ['Influencer Marketing', 'Social Media Management', 'Content Creation & Marketing']
  );

  for (let i = 0; i <= mixed.length - 3; i += 1) {
    const windowStreams = new Set([mixed[i].stream, mixed[i + 1].stream, mixed[i + 2].stream]);
    assert.ok(windowStreams.size >= 2, `Expected mixed streams at index ${i}`);
  }

  assert.equal(getCampaignLinksForService('influencer-marketing').length, 17);
  assert.equal(getCampaignLinksForService('social-media-management').length, 4);
  assert.equal(getCampaignLinksForService('content-creation-and-marketing').length, 7);
  assert.equal(getCampaignLinksForService('brand-activation').length, 0);
});

test('computeCarouselScrollPlan moves backward cleanly even when scrollLeft starts at zero', async () => {
  const { computeCarouselScrollPlan } = await import('./carousel.ts');

  const marqueePrevFromZero = computeCarouselScrollPlan({
    scrollLeft: 0,
    scrollWidth: 6000,
    clientWidth: 1200,
    direction: 'prev',
    isMarquee: true,
  });
  assert.equal(marqueePrevFromZero.shouldScroll, true);
  assert.equal(marqueePrevFromZero.jumpLeft, 3000);
  assert.ok(marqueePrevFromZero.targetLeft < 3000);

  const marqueeNextWrap = computeCarouselScrollPlan({
    scrollLeft: 3200,
    scrollWidth: 6000,
    clientWidth: 1200,
    direction: 'next',
    isMarquee: true,
  });
  assert.equal(marqueeNextWrap.shouldScroll, true);
  assert.equal(marqueeNextWrap.jumpLeft, 200);
  assert.ok(marqueeNextWrap.targetLeft > 200);

  const boundedPrevFromZero = computeCarouselScrollPlan({
    scrollLeft: 0,
    scrollWidth: 2400,
    clientWidth: 1200,
    direction: 'prev',
    isMarquee: false,
  });
  assert.equal(boundedPrevFromZero.shouldScroll, true);
  assert.equal(boundedPrevFromZero.jumpLeft, null);
  assert.equal(boundedPrevFromZero.targetLeft, 1200);

  const boundedNextAtEnd = computeCarouselScrollPlan({
    scrollLeft: 1200,
    scrollWidth: 2400,
    clientWidth: 1200,
    direction: 'next',
    isMarquee: false,
  });
  assert.equal(boundedNextAtEnd.shouldScroll, true);
  assert.equal(boundedNextAtEnd.targetLeft, 0);

  const noOverflow = computeCarouselScrollPlan({
    scrollLeft: 0,
    scrollWidth: 1000,
    clientWidth: 1200,
    direction: 'prev',
    isMarquee: false,
  });
  assert.equal(noOverflow.shouldScroll, false);
});

test('Six Connected Services cards share landing-page hero images and link directly to dedicated service pages', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  assert.equal(CORE_SERVICE_ROUTES.length, 6);
  for (const route of CORE_SERVICE_ROUTES) {
    const detail = SERVICE_DETAILS[route.slug];
    assert.ok(detail, `Missing SERVICE_DETAILS entry for ${route.slug}`);
    assert.equal(
      route.photoUrl,
      detail.heroImageUrl,
      `Card image for ${route.slug} must match service landing page heroImageUrl`
    );
    const assetPath = path.join(process.cwd(), 'public', route.photoUrl);
    assert.equal(fs.existsSync(assetPath), true, `Missing service hero asset on disk: ${assetPath}`);
  }

  const homeSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/HomePage.tsx'), 'utf8');
  assert.equal(
    homeSrc.includes('const servicePath = `/services/${slug}`;') && homeSrc.includes('href={servicePath}'),
    true,
    'HomePage Six Connected Services cards must link directly to /services/${slug}'
  );

  const servicesSrc = fs.readFileSync(path.join(process.cwd(), 'src/pages/ServicesPage.tsx'), 'utf8');
  assert.equal(
    servicesSrc.includes('const servicePath = `/services/${matchedRoute.slug}`;') &&
      servicesSrc.includes('href={servicePath}'),
    true,
    'ServicesPage core service tags must link directly to /services/${matchedRoute.slug}'
  );
});
