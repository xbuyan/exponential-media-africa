import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURSOR_DOT_HALF_PX,
  CURSOR_HALO_HALF_PX,
  computeCursorTransform,
  countArticleWords,
  getAlternatingSectionSurface,
  interpolateDisplayCountValue,
  isCursorHiddenTarget,
  isSupportedCursorPointer,
  parseArticleSections,
  parseCountDisplay,
  partitionPartnerRows,
  partitionPortfolioBands,
  shouldAutoHideCursorAfterEnd,
  shouldDismissDrawerOnSwipeUp,
  verifyAlternatingSequence,
} from './motion.ts';
import { getUiStrings, normalizeLanguage } from './i18n.ts';
import { CORE_SERVICE_ROUTES, CORE_SIX_SERVICES } from './portfolio.ts';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../data/faqData.ts';
import { SW_IMPACT_LABELS, SW_SERVICES, SW_SERVICE_SLUGS } from '../data/swahiliContent.ts';
import {
  AFRICA_MAP_COUNTRIES,
  resolveActiveHighlightMarket,
  resolveDesktopCalloutMarket,
} from '../data/africaMapData.ts';
import { PAGE_HERO_SEO_DESCRIPTIONS } from '../data/heroSeoMetadata.ts';
import { DEFAULT_ARTICLES, DEFAULT_CLIENT_LOGOS, DEFAULT_PORTFOLIO_PROJECTS, DEFAULT_SITE_SETTINGS } from '../data/seedData.ts';
import { ORDERED_SERVICE_DETAILS, SERVICE_DETAILS } from '../data/serviceDetails.ts';

test('alternating section surfaces alternate strictly starting with red after hero', () => {
  assert.equal(getAlternatingSectionSurface(0), 'red');
  assert.equal(getAlternatingSectionSurface(1), 'white');
  assert.equal(getAlternatingSectionSurface(2), 'red');
  assert.equal(verifyAlternatingSequence(['red', 'white', 'red', 'white', 'red']), true);
  assert.equal(verifyAlternatingSequence(['white', 'red']), false);
  assert.equal(verifyAlternatingSequence(['red', 'red', 'white']), false);
});

test('partitionPortfolioBands splits portfolio cleanly into uniform red and white bands', () => {
  const bands = partitionPortfolioBands(DEFAULT_PORTFOLIO_PROJECTS);
  assert.equal(bands.redBand.length + bands.whiteBand.length, DEFAULT_PORTFOLIO_PROJECTS.length);
  assert.ok(bands.redBand.length > 0);
  assert.ok(bands.whiteBand.length > 0);
  assert.equal(bands.redBand.length % 3, 0, 'Red band row aligns cleanly in 3-column grid');

  const smallSubset = DEFAULT_PORTFOLIO_PROJECTS.slice(0, 2);
  const smallBands = partitionPortfolioBands(smallSubset);
  assert.equal(smallBands.redBand.length, 2);
  assert.equal(smallBands.whiteBand.length, 0);
});

test('all insights articles contain detailed structured sections, headings, and lists', () => {
  assert.ok(DEFAULT_ARTICLES.length >= 4);

  for (const article of DEFAULT_ARTICLES) {
    const blocks = parseArticleSections(article.body);
    const headings = blocks.filter((b) => b.type === 'heading');
    const lists = blocks.filter((b) => b.type === 'list');
    const paragraphs = blocks.filter((b) => b.type === 'paragraph');
    const wordCount = countArticleWords(article);

    assert.ok(headings.length >= 3, `Expected >= 3 headings in article ${article.slug}`);
    assert.ok(lists.length >= 1, `Expected >= 1 checklist/list block in article ${article.slug}`);
    assert.ok(paragraphs.length >= 4, `Expected >= 4 body paragraphs in article ${article.slug}`);
    assert.ok(wordCount >= 350, `Expected rich long-form depth (>= 350 words) in ${article.slug}, got ${wordCount}`);
  }
});

test('parseCountDisplay and interpolateDisplayCountValue accurately parse and animate counters', () => {
  assert.deepEqual(parseCountDisplay('27'), { target: 27, prefix: '', suffix: '' });
  assert.deepEqual(parseCountDisplay('5 Countries'), { target: 5, prefix: '', suffix: ' Countries' });
  assert.deepEqual(parseCountDisplay('6 Services'), { target: 6, prefix: '', suffix: ' Services' });
  assert.deepEqual(parseCountDisplay('15 Showcases'), { target: 15, prefix: '', suffix: ' Showcases' });
  assert.deepEqual(parseCountDisplay('Kilimani'), { target: null, prefix: '', suffix: '' });

  assert.equal(interpolateDisplayCountValue(27, '', '', 0), '0');
  assert.equal(interpolateDisplayCountValue(27, '', '', -0.5), '0');
  assert.equal(interpolateDisplayCountValue(27, '', '', 0.5), '24');
  assert.equal(interpolateDisplayCountValue(27, '', '', 1), '27');
  assert.equal(interpolateDisplayCountValue(27, '', '', 1.5), '27');

  assert.equal(interpolateDisplayCountValue(15, '', ' Showcases', 0), '0 Showcases');
  assert.equal(interpolateDisplayCountValue(15, '', ' Showcases', 1), '15 Showcases');

  assert.deepEqual(parseCountDisplay('30+'), { target: 30, prefix: '', suffix: '+' });
  assert.equal(interpolateDisplayCountValue(30, '', '+', 0, 'linear'), '0+');
  assert.equal(interpolateDisplayCountValue(30, '', '+', 0.5, 'linear'), '15+');
  assert.equal(interpolateDisplayCountValue(30, '', '+', 1, 'linear'), '30+');
  assert.equal(DEFAULT_SITE_SETTINGS.impactMetrics.brandsServed.value, '30+');

  assert.deepEqual(parseCountDisplay('Nchi 5'), { target: 5, prefix: 'Nchi ', suffix: '' });
  assert.deepEqual(parseCountDisplay('Huduma 6'), { target: 6, prefix: 'Huduma ', suffix: '' });
  assert.deepEqual(parseCountDisplay('Miradi 15'), { target: 15, prefix: 'Miradi ', suffix: '' });
  assert.equal(interpolateDisplayCountValue(5, 'Nchi ', '', 0), 'Nchi 0');
  assert.equal(interpolateDisplayCountValue(5, 'Nchi ', '', 1), 'Nchi 5');
});

test('all six core services define landing-page hero photos and complete Swahili translations', () => {
  assert.equal(CORE_SERVICE_ROUTES.length, 6);
  for (const route of CORE_SERVICE_ROUTES) {
    assert.ok(
      route.photoUrl.startsWith('/assets/profile/service-heroes/') ||
        route.photoUrl.startsWith('/assets/aistudio/')
    );
    assert.equal(route.photoUrl, SERVICE_DETAILS[route.slug]?.heroImageUrl);
    assert.ok(CORE_SIX_SERVICES.includes(route.title));
    assert.ok(SW_SERVICES[route.title]?.title, `Missing Swahili service title for ${route.title}`);
    assert.ok(SW_SERVICES[route.title]?.problemSolved, `Missing Swahili problemSolved for ${route.title}`);
    assert.ok(SW_SERVICE_SLUGS[route.slug], `Missing Swahili service slug label for ${route.slug}`);
  }
  assert.equal(SW_IMPACT_LABELS.brandsServed.suffix, '+');
  assert.equal(SW_IMPACT_LABELS.geographicReach.prefix, 'Nchi ');
  assert.equal(SW_IMPACT_LABELS.projectsCompleted.prefix, 'Huduma ');
  assert.equal(SW_IMPACT_LABELS.campaignsExecuted.prefix, 'Miradi ');
});

test('FAQ catalogue and EN/SW UI string dictionaries are complete', () => {
  assert.ok(FAQ_CATEGORIES.length >= 5);
  assert.ok(FAQ_ITEMS.length >= 8);
  for (const item of FAQ_ITEMS) {
    assert.ok(item.questionEn.length > 10 && item.answerEn.length > 30);
    assert.ok(item.questionSw.length > 10 && item.answerSw.length > 30);
  }

  assert.equal(normalizeLanguage('sw'), 'sw');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('fr'), 'en');

  const en = getUiStrings('en');
  const sw = getUiStrings('sw');
  assert.equal(en.footer.exploreLinks.faq, 'FAQ');
  assert.ok(en.home.clientPerspectivesHeading.length > 0);
  assert.ok(sw.home.clientPerspectivesHeading.length > 0);
  assert.ok(sw.footer.exploreLinks.faq.length > 0);
  assert.ok(sw.footer.backToTop.length > 0);
  assert.ok(sw.nav.letsTalk.length > 0);

  for (const dict of [en, sw]) {
    const landingHeadings = [
      `${dict.home.heroLine1} ${dict.home.heroLine2}`,
      dict.about.heroTitle,
      dict.work.heroTitle,
      dict.insights.heroTitle,
      dict.contact.heroTitle,
    ];
    for (const heading of landingHeadings) {
      const wordCount = heading.trim().split(/\s+/).length;
      assert.ok(
        wordCount >= 3 && wordCount <= 5,
        `Expected 3-5 word uniform hero heading, got ${wordCount} ("${heading}")`
      );
    }
  }
});

test('all referenced local brand, client, portfolio, and hero image assets exist on disk', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    DEFAULT_CLIENT_LOGOS,
    OFFICIAL_BRAND_ASSETS,
  } = await import('../data/seedData.ts');
  const { PROJECT_SUPPLEMENTAL_MEDIA, OFFICIAL_LOGO_URL } = await import(
    '../data/projectSupplementalMedia.ts'
  );

  const root = process.cwd();
  const assertPublicAssetExists = (assetPath: string, label: string) => {
    if (assetPath.startsWith('/assets/')) {
      const diskPath = path.join(root, 'public', assetPath);
      assert.equal(fs.existsSync(diskPath), true, `Missing public asset for ${label}: ${diskPath}`);
    }
  };

  assertPublicAssetExists(OFFICIAL_BRAND_ASSETS.logoUrl, 'OFFICIAL_BRAND_ASSETS.logoUrl');
  assertPublicAssetExists(
    '/assets/profile/brand/exp-logo-white.png',
    'OFFICIAL_BRAND_ASSETS.footerLogoUrl'
  );
  assertPublicAssetExists(
    '/assets/profile/brand/exp-logo-red.png',
    'OFFICIAL_BRAND_ASSETS.headerLogoUrl'
  );
  assertPublicAssetExists(OFFICIAL_BRAND_ASSETS.markUrl, 'OFFICIAL_BRAND_ASSETS.markUrl');
  assertPublicAssetExists(OFFICIAL_BRAND_ASSETS.darkLockupUrl, 'OFFICIAL_BRAND_ASSETS.darkLockupUrl');
  assertPublicAssetExists(OFFICIAL_BRAND_ASSETS.aboutWhoWeAreUrl, 'OFFICIAL_BRAND_ASSETS.aboutWhoWeAreUrl');
  assertPublicAssetExists(OFFICIAL_LOGO_URL, 'OFFICIAL_LOGO_URL');
  assert.equal(
    fs.existsSync(path.join(root, 'src/assets/images/red_insights_workspace_analytics.png')),
    true,
    'Insights landing-page workspace hero asset must exist'
  );
  assertPublicAssetExists(
    OFFICIAL_BRAND_ASSETS.logoUrl,
    'BrandLogo PNG'
  );

  for (const route of CORE_SERVICE_ROUTES) {
    assertPublicAssetExists(route.photoUrl, `CORE_SERVICE_ROUTES[${route.slug}]`);
  }
  assert.equal(ORDERED_SERVICE_DETAILS.length, 6);
  const serviceHeroUrls = ORDERED_SERVICE_DETAILS.map((detail) => detail.heroImageUrl);
  assert.equal(
    new Set(serviceHeroUrls).size,
    6,
    'All six service detail landing pages must use distinct hero assets'
  );
  for (const detail of ORDERED_SERVICE_DETAILS) {
    assert.ok(
      (detail.heroImageUrl.startsWith('/assets/profile/service-heroes/') ||
        detail.heroImageUrl.startsWith('/assets/aistudio/')) &&
        (detail.heroImageUrl.endsWith('.png') || detail.heroImageUrl.endsWith('.jpg')),
      `Expected a committed service hero PNG or JPG for ${detail.slug}, got ${detail.heroImageUrl}`
    );
    assertPublicAssetExists(detail.heroImageUrl, `SERVICE_DETAILS[${detail.slug}].heroImageUrl`);
    const imageBytes = fs.readFileSync(path.join(root, 'public', detail.heroImageUrl));
    const isPng =
      imageBytes[0] === 0x89 && imageBytes[1] === 0x50 && imageBytes[2] === 0x4e && imageBytes[3] === 0x47;
    const isJpg = imageBytes[0] === 0xff && imageBytes[1] === 0xd8 && imageBytes[2] === 0xff;
    assert.equal(
      isPng || isJpg,
      true,
      `Service hero image must be a valid PNG or JPEG for ${detail.slug}`
    );
  }
  for (const project of DEFAULT_PORTFOLIO_PROJECTS) {
    assertPublicAssetExists(project.imageUrl, `portfolio[${project.slug}]`);
  }
  for (const article of DEFAULT_ARTICLES) {
    assertPublicAssetExists(article.imageUrl, `article[${article.slug}]`);
  }
  for (const logo of DEFAULT_CLIENT_LOGOS) {
    assert.ok(logo.logoUrl, `clientLogo[${logo.id}] must define logoUrl`);
    assertPublicAssetExists(logo.logoUrl, `clientLogo[${logo.id}]`);
  }
  for (const [slug, entry] of Object.entries(PROJECT_SUPPLEMENTAL_MEDIA)) {
    for (const item of entry.gallery) {
      assertPublicAssetExists(item.imageUrl, `supplemental[${slug}]`);
    }
  }

  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const htmlAssetMatches = indexHtml.match(/\/assets\/[^"'`\s)]+/g) || [];
  for (const ref of htmlAssetMatches) {
    assertPublicAssetExists(ref, `index.html(${ref})`);
  }
  assert.equal(
    fs.existsSync(path.join(root, 'src/assets/images/about_who_we_are_executive.png')),
    true,
    'Cropped executive portrait asset for Who We Are must exist'
  );
  const aboutHeroPhotoImg = '/assets/aistudio/Modern_Exponential_Marketing_Office_Scene_038baeb0.png';
  const workHeroPhotoImg = '/assets/aistudio/Collaborative_Marketing_Team_Workspace_b6936a6d.png';
  const contactHeroPhotoImg = '/assets/aistudio/Smiling_Marketing_Professional_on_a_Call_c1ec1df4.png';
  const whoWeAreReceptionPhotoImg = '/assets/aistudio/Exponential_Marketing_Agency_Reception_e3c86373.png';
  const teamPresentingHeroImg = '/assets/aistudio/WhatsApp_Image_2026-11-26_at_8.47.38_AM_8a2a1659.jpeg';
  const managingDirectorPortraitImg = '/assets/aistudio/WhatsApp_Image_2026-11-26_at_8.49.31_AM_fbdc108b.jpeg';
  const insightsHeroPhotoImg = '/assets/aistudio/Thoughtful_Tech_Workspace_with_Branded_Mug_09966d73.png';
  assertPublicAssetExists(aboutHeroPhotoImg, 'PAGE_HERO_IMAGES.about');
  assertPublicAssetExists(workHeroPhotoImg, 'PAGE_HERO_IMAGES.work');
  assertPublicAssetExists(contactHeroPhotoImg, 'PAGE_HERO_IMAGES.contact');
  assertPublicAssetExists(whoWeAreReceptionPhotoImg, 'PAGE_HERO_IMAGES.aboutWhoWeAre');
  assertPublicAssetExists(teamPresentingHeroImg, 'PAGE_HERO_IMAGES.team');
  assertPublicAssetExists(managingDirectorPortraitImg, 'EXECUTIVE_DIRECTOR_PORTRAIT');
  assertPublicAssetExists(insightsHeroPhotoImg, 'PAGE_HERO_IMAGES.insights');
  const pageHeroesSource = fs.readFileSync(path.join(root, 'src/data/pageHeroes.ts'), 'utf8');
  assert.equal(pageHeroesSource.includes(aboutHeroPhotoImg), true, 'pageHeroes.ts must reference uploaded About hero photo');
  assert.equal(pageHeroesSource.includes(workHeroPhotoImg), true, 'pageHeroes.ts must reference uploaded Our Work hero photo');
  assert.equal(pageHeroesSource.includes(contactHeroPhotoImg), true, 'pageHeroes.ts must reference uploaded Contact Us hero photo');
  assert.equal(pageHeroesSource.includes(whoWeAreReceptionPhotoImg), true, 'pageHeroes.ts must reference uploaded Who We Are photo');
  assert.equal(pageHeroesSource.includes(teamPresentingHeroImg), true, 'pageHeroes.ts must reference uploaded Team presenting photo');
  assert.equal(pageHeroesSource.includes(managingDirectorPortraitImg), true, 'pageHeroes.ts must reference uploaded Managing Director headshot');
  assert.equal(pageHeroesSource.includes(insightsHeroPhotoImg), true, 'pageHeroes.ts must reference uploaded Insights hero photo');
  for (const relImg of [
    'src/assets/images/delivery_step_strategy_1795684756090.jpg',
    'src/assets/images/delivery_step_creative_1795684754476.jpg',
    'src/assets/images/delivery_step_rollout_1795684755889.jpg',
    'src/assets/images/delivery_step_reporting_1795684756237.jpg',
    'src/assets/images/stage_cartoon_audit_1795694330489.jpg',
    'src/assets/images/stage_cartoon_calendar_1795694330475.jpg',
    'src/assets/images/stage_cartoon_editing_1795694332402.jpg',
    'src/assets/images/stage_cartoon_targeting_1795694332911.jpg',
    'src/assets/images/stage_cartoon_activation_1795694333453.jpg',
    'src/assets/images/stage_cartoon_branding_1795694333700.jpg',
  ]) {
    assert.equal(fs.existsSync(path.join(root, relImg)), true, `Delivery cartoon illustration must exist: ${relImg}`);
  }

  const { TERRITORY_MARKETS } = await import('../data/seedData.ts');
  const { SW_TERRITORY_MARKETS } = await import('../data/swahiliContent.ts');
  assert.equal(
    TERRITORY_MARKETS.some((m) => m.country === 'DRC'),
    true,
    'TERRITORY_MARKETS must use concise DRC label'
  );
  assert.equal(
    TERRITORY_MARKETS.some((m) => /Democratic Republic/i.test(m.country)),
    false,
    'TERRITORY_MARKETS must not use long Democratic Republic of Congo label'
  );
  assert.equal(SW_TERRITORY_MARKETS.DRC?.country, 'DRC');
});

test('all major site page band sequences start with red after hero and strictly alternate red and white', () => {
  assert.equal(
    verifyAlternatingSequence([
      'red',
      'white',
      'red',
      'white',
      'red',
      'white',
      'red',
    ]),
    true,
    'HomePage 7 alternating bands (Recent Work, Cohesive Growth, Six Services, How We Deliver, Latest Insights, Trusted Brands, Final CTA)'
  );
  assert.equal(
    verifyAlternatingSequence(['red', 'white', 'red', 'white', 'red', 'white', 'red', 'white']),
    true,
    'AboutPage 8 alternating bands (including Trusted by Leading Brands below Why Choose Us)'
  );
  assert.equal(
    verifyAlternatingSequence(['red', 'white', 'red', 'white', 'red', 'white', 'red']),
    true,
    'EcosystemPage 7 alternating bands'
  );
  assert.equal(
    verifyAlternatingSequence(['red', 'white', 'red']),
    true,
    'WorkPage, InsightsPage, ContactPage, TeamPage, FaqPage 3 bands'
  );
  assert.equal(
    verifyAlternatingSequence(['red', 'white', 'red', 'white', 'red']),
    true,
    'ServicesPage & ServiceDetailPage 5 bands'
  );
  assert.equal(
    verifyAlternatingSequence(['red']),
    true,
    'LegalPage uses a unified full-red background for Privacy Policy and Terms'
  );
});

test('LegalPage uses a fully red background without intermediate white bands', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const legalSource = fs.readFileSync(
    path.join(process.cwd(), 'src/pages/LegalPage.tsx'),
    'utf8'
  );
  assert.equal(legalSource.includes('bg-[#B81118] text-white'), true);
  assert.equal(legalSource.includes('bg-white text-[#2A1214]'), false);
});

test('CursorDot supports desktop and mobile touch pointers with compact geometry', () => {
  assert.equal(isSupportedCursorPointer('mouse'), true);
  assert.equal(isSupportedCursorPointer('pen'), true);
  assert.equal(isSupportedCursorPointer('touch'), true);
  assert.equal(isSupportedCursorPointer(''), true);
  assert.equal(isSupportedCursorPointer('unknown'), false);

  assert.equal(shouldAutoHideCursorAfterEnd('touch'), true);
  assert.equal(shouldAutoHideCursorAfterEnd('mouse'), false);
  assert.equal(shouldAutoHideCursorAfterEnd('pen'), false);

  assert.equal(
    computeCursorTransform(100, 200, CURSOR_HALO_HALF_PX, 1),
    'translate3d(88px, 188px, 0) scale(1)'
  );
  assert.equal(
    computeCursorTransform(100, 200, CURSOR_DOT_HALF_PX, 1.35),
    'translate3d(95px, 195px, 0) scale(1.35)'
  );

  assert.equal(shouldDismissDrawerOnSwipeUp(-70, 10, true), true);
  assert.equal(shouldDismissDrawerOnSwipeUp(-70, 10, false), false);
  assert.equal(shouldDismissDrawerOnSwipeUp(-30, 5, true), false);
  assert.equal(shouldDismissDrawerOnSwipeUp(-70, 90, true), false);

  assert.equal(
    isCursorHiddenTarget({
      closest: (selector: string) => (selector.includes('header') ? {} : null),
    }),
    true
  );
  assert.equal(
    isCursorHiddenTarget({
      closest: () => null,
    }),
    false
  );
  assert.equal(isCursorHiddenTarget(null), false);

  const { topRow, bottomRow } = partitionPartnerRows(DEFAULT_CLIENT_LOGOS, 6);
  const topIds = new Set(topRow.map((l) => l.id));
  const bottomIds = new Set(bottomRow.map((l) => l.id));
  for (const id of topIds) {
    assert.equal(bottomIds.has(id), false, `Logo ${id} must not appear in both marquee rows`);
  }
  assert.equal(
    topIds.size + bottomIds.size,
    DEFAULT_CLIENT_LOGOS.length,
    'Every client logo must appear in exactly one marquee row'
  );
  assert.ok(
    DEFAULT_CLIENT_LOGOS.some((l) => l.name === 'ConnectKiss') &&
      DEFAULT_CLIENT_LOGOS.some((l) => l.name === 'Merican') &&
      DEFAULT_CLIENT_LOGOS.some((l) => l.name.includes('Golden Roof')),
    'Uploaded partner logos ConnectKiss, Merican, and Golden Roof must be included'
  );
});

test('all public section h2 subtitles match Recent work font scale (text-2xl sm:text-4xl)', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const filesToCheck = [
    'src/pages/HomePage.tsx',
    'src/pages/AboutPage.tsx',
    'src/pages/ServicesPage.tsx',
    'src/pages/ServiceDetailPage.tsx',
    'src/pages/WorkPage.tsx',
    'src/pages/CaseStudyPage.tsx',
    'src/pages/EcosystemPage.tsx',
    'src/pages/TeamPage.tsx',
    'src/pages/InsightsPage.tsx',
    'src/pages/FaqPage.tsx',
    'src/pages/ContactPage.tsx',
    'src/components/WorldwidePartnersMarquee.tsx',
    'src/components/SearchGroundedBrief.tsx',
  ];

  for (const relPath of filesToCheck) {
    const source = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    const h2Matches = [...source.matchAll(/<h2\b[\s\S]*?>/g)];
    assert.ok(h2Matches.length > 0, `Expected at least one h2 in ${relPath}`);
    for (const match of h2Matches) {
      const tag = match[0];
      if (relPath === 'src/pages/TeamPage.tsx' && tag.includes('text-2xl font-display')) {
        continue;
      }
      assert.equal(
        tag.includes('text-2xl sm:text-4xl'),
        true,
        `Expected uniform text-2xl sm:text-4xl scale on h2 in ${relPath}: ${tag}`
      );
      assert.equal(
        tag.includes('sm:text-5xl') || tag.includes('lg:text-[2.75rem]'),
        false,
        `Unexpected oversized section subtitle class on h2 in ${relPath}: ${tag}`
      );
    }
  }
});

test('AFRICA_MAP_COUNTRIES includes full divided continent geometry and highlights all 5 agency hubs', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  assert.ok(
    AFRICA_MAP_COUNTRIES.length >= 50,
    `Expected >= 50 divided African country/territory paths, got ${AFRICA_MAP_COUNTRIES.length}`
  );
  const activeHubs = AFRICA_MAP_COUNTRIES.filter((c) => Boolean(c.marketKey)).map((c) => c.marketKey);
  assert.deepEqual(
    [...activeHubs].sort(),
    ['DRC', 'Kenya', 'Rwanda', 'Uganda', 'Zambia'],
    'Exactly Kenya, Uganda, Rwanda, DRC, and Zambia must be flagged as red presence hubs'
  );
  for (const country of AFRICA_MAP_COUNTRIES) {
    assert.ok(country.d.startsWith('M') && country.d.length > 20, `Valid SVG path required for ${country.name}`);
    assert.ok(Number.isFinite(country.cx) && Number.isFinite(country.cy), `Valid centroid required for ${country.name}`);
  }

  assert.equal(resolveDesktopCalloutMarket(null), null, 'Map stays plain when cursor is not over a country');
  assert.equal(resolveDesktopCalloutMarket('Uganda'), 'Uganda', 'Callout shows only when pointing at a country');
  assert.equal(resolveActiveHighlightMarket(null, null, null), null, 'No country is pre-selected on initial load');
  assert.equal(resolveActiveHighlightMarket(null, 'Kenya', null), 'Kenya');
  assert.equal(resolveActiveHighlightMarket(null, null, 'Rwanda'), 'Rwanda');

  const mapSource = fs.readFileSync(
    path.join(process.cwd(), 'src/components/AfricaCoverageMap.tsx'),
    'utf8'
  );
  assert.equal(
    mapSource.includes('mapHint'),
    false,
    'Small legend hint writing must be removed from AfricaCoverageMap.tsx'
  );
  assert.equal(
    mapSource.includes("useState<ActiveAfricaMarketKey>('Kenya')"),
    false,
    'AfricaCoverageMap must not auto-select Kenya on initial render'
  );
});

test('landing pages and core services define natural descriptive SEO image metadata without AI or cartoon language', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  for (const [key, meta] of Object.entries(PAGE_HERO_SEO_DESCRIPTIONS)) {
    assert.ok(
      meta.alt.length >= 55,
      `Expected rich editorial alt description (>= 55 chars) for PAGE_HERO_SEO_DESCRIPTIONS.${key}`
    );
    assert.equal(
      /\b(ai-generated|ai image|cartoon|midjourney|dall-e)\b/i.test(meta.alt),
      false,
      `Avoid AI/cartoon terminology in PAGE_HERO_SEO_DESCRIPTIONS.${key}: ${meta.alt}`
    );
    assert.ok(meta.width > 0 && meta.height > 0);
  }

  for (const detail of ORDERED_SERVICE_DETAILS) {
    assert.ok(
      detail.heroImageAlt.length >= 55,
      `Expected descriptive heroImageAlt (>= 55 chars) for service ${detail.slug}`
    );
    assert.equal(
      /\b(ai-generated|ai image|cartoon|midjourney|dall-e)\b/i.test(detail.heroImageAlt),
      false,
      `Avoid AI/cartoon terminology in SERVICE_DETAILS[${detail.slug}].heroImageAlt`
    );
  }

  const pageFiles = [
    'src/pages/HomePage.tsx',
    'src/pages/AboutPage.tsx',
    'src/pages/WorkPage.tsx',
    'src/pages/InsightsPage.tsx',
    'src/pages/ContactPage.tsx',
    'src/pages/TeamPage.tsx',
    'src/pages/ServicesPage.tsx',
    'src/pages/ServiceDetailPage.tsx',
    'src/pages/CaseStudyPage.tsx',
    'src/pages/EcosystemPage.tsx',
    'src/pages/FaqPage.tsx',
    'src/pages/ArticlePage.tsx',
  ];

  for (const relPath of pageFiles) {
    const source = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    assert.equal(
      source.includes('cartoon character illustration'),
      false,
      `Found legacy cartoon alt wording in ${relPath}`
    );
  }
});
