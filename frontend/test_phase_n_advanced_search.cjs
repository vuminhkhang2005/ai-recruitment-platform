const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:8080/api/v1';
const SHOT_DIR = 'C:/Users/DELL/.gemini/antigravity/brain/9c817057-d548-404f-95a2-714d44394a10/screenshots/advanced_search';

fs.mkdirSync(SHOT_DIR, { recursive: true });

let passed = 0;
let failed = 0;
const failures = [];

function assert(cond, msg) {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${msg}`);
  } else {
    failed++;
    failures.push(msg);
    console.error(`  [FAIL] ${msg}`);
  }
}

async function apiJson(url) {
  const res = await fetch(url);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

(async () => {
  const consoleErrors = [];
  const pageErrors = [];

  console.log('\n=== PHASE N: ADVANCED MULTI-OPTION SEARCH & FILTERS E2E SUITE ===\n');

  // 1. Backend API Facets & Multi-Option Queries
  console.log('1) Backend /jobs/filter-options & multi-option query checks...');
  const facetsRes = await apiJson(`${API_URL}/jobs/filter-options`);
  assert(facetsRes.ok && facetsRes.json?.data, 'GET /jobs/filter-options returns 200');
  const facets = facetsRes.json?.data ?? {};
  assert(facets.totalOpenJobs > 20, `Facets reports ${facets.totalOpenJobs} open jobs`);
  assert((facets.cities ?? []).length >= 4, `Facets includes >= 4 live cities (${(facets.cities ?? []).map((c) => c.value).join(', ')})`);
  assert((facets.industries ?? []).length >= 10, `Facets includes >= 10 live industries (got ${(facets.industries ?? []).length})`);
  assert((facets.companySizes ?? []).length >= 4, `Facets includes >= 4 live company sizes`);

  const multiLevelRes = await apiJson(`${API_URL}/jobs?expLevels=JUNIOR,MIDDLE&size=50`);
  const multiLevelItems = multiLevelRes.json?.data?.items ?? [];
  assert(
    multiLevelRes.ok && multiLevelItems.length > 0 && multiLevelItems.every((j) => ['JUNIOR', 'MIDDLE'].includes(j.expLevel)),
    `Multi expLevels=JUNIOR,MIDDLE returns ${multiLevelItems.length} strictly matching jobs`
  );

  const multiCityRes = await apiJson(`${API_URL}/jobs?cities=${encodeURIComponent('Da Nang,Binh Duong')}&size=50`);
  const multiCityItems = multiCityRes.json?.data?.items ?? [];
  assert(
    multiCityRes.ok && multiCityItems.length > 0 && multiCityItems.every((j) => /da nang|binh duong/i.test(j.locationCity ?? '')),
    `Multi cities=Da Nang,Binh Duong returns ${multiCityItems.length} strictly matching jobs`
  );

  // Comma-preserving industry & companySize via pipe delimiter
  const indRes = await apiJson(`${API_URL}/jobs?industries=${encodeURIComponent('Auditing, Tax & Advisory|FinTech')}&size=50`);
  const indItems = indRes.json?.data?.items ?? [];
  assert(
    indRes.ok && indItems.length > 0,
    `Pipe-separated industries with comma ("Auditing, Tax & Advisory|FinTech") returns ${indItems.length} jobs`
  );

  const sizeRes = await apiJson(`${API_URL}/jobs?companySizes=${encodeURIComponent('1,000-5,000|10,000+')}&size=50`);
  const sizeItems = sizeRes.json?.data?.items ?? [];
  assert(
    sizeRes.ok && sizeItems.length > 0,
    `Pipe-separated companySizes with commas ("1,000-5,000|10,000+") returns ${sizeItems.length} jobs`
  );

  const salaryRangeRes = await apiJson(`${API_URL}/jobs?minSalary=20000000&maxSalary=40000000&disclosedSalaryOnly=true&size=50`);
  const salaryItems = salaryRangeRes.json?.data?.items ?? [];
  assert(
    salaryRangeRes.ok && salaryItems.length > 0,
    `Salary range 20M-40M + disclosedSalaryOnly returns ${salaryItems.length} jobs`
  );

  const vipRes = await apiJson(`${API_URL}/jobs?featuredOnly=true&size=50`);
  const vipItems = vipRes.json?.data?.items ?? [];
  assert(
    vipRes.ok && vipItems.length > 0 && vipItems.every((j) => j.featured === true || j.companyPlanTier === 'VIP'),
    `featuredOnly=true returns ${vipItems.length} VIP/Spotlight jobs`
  );

  const urgentRes = await apiJson(`${API_URL}/jobs?urgentOnly=true&size=50`);
  assert(
    urgentRes.ok && (urgentRes.json?.data?.items ?? []).every((j) => j.urgent === true),
    `urgentOnly=true returns strictly urgent jobs (${(urgentRes.json?.data?.items ?? []).length})`
  );

  for (const s of ['salary_asc', 'deadline', 'applicants']) {
    const sortRes = await apiJson(`${API_URL}/jobs?sortBy=${s}&size=10`);
    assert(sortRes.ok && (sortRes.json?.data?.items ?? []).length > 0, `sortBy=${s} works cleanly`);
  }

  // 2. Browser E2E UI Tests
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('talentbridge_lang', 'vi');
    localStorage.setItem('talentbridge_theme', 'light');
  });

  console.log('\n2) Homepage SearchBar suggestions & Advanced Filters shortcut...');
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.click('[data-testid="search-keyword-input"]');
  await page.waitForSelector('[data-testid="search-suggestions-dropdown"]', { timeout: 5000 });
  assert(await page.locator('[data-testid="search-suggestions-dropdown"]').isVisible(), 'SearchBar shows suggestions dropdown on focus');
  await page.keyboard.press('Escape');

  await page.click('[data-testid="home-open-advanced-filters"]');
  await page.waitForURL('**/jobs?filters=open', { timeout: 10000 });
  await page.waitForSelector('[data-testid="advanced-filter-panel"]', { timeout: 10000 });
  await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  assert(await page.locator('[data-testid="advanced-filter-panel"]').isVisible(), 'Homepage shortcut opens /jobs with Advanced Filter panel open');
  await page.screenshot({ path: path.join(SHOT_DIR, '01_jobs_advanced_filter_open.png') });

  console.log('\n3) Multi-option filtering, Active Chips & URL persistence...');
  await page.click('[data-testid="filter-level-JUNIOR"]');
  await page.click('[data-testid="filter-level-MIDDLE"]');
  await page.click('[data-testid="filter-city-Ha-Noi"]');
  await page.click('[data-testid="filter-city-Ho-Chi-Minh-City"]');
  await page.click('[data-testid="filter-salary-preset-15to30"]');
  await page.click('[data-testid="filter-disclosed-salary"]');
  await page.waitForTimeout(800);

  const badgeTxt = await page.locator('[data-testid="advanced-filter-count-badge"]').innerText();
  assert(Number(badgeTxt) >= 4, `Advanced filter badge shows active count (${badgeTxt})`);

  const chipsText = await page.locator('[data-testid="active-filter-chips"]').innerText();
  assert(
    chipsText.includes('Junior') &&
      chipsText.includes('Middle') &&
      chipsText.includes('Ha Noi') &&
      chipsText.includes('Ho Chi Minh City') &&
      chipsText.includes('15 – 30'),
    'Active filter chips display BOTH cities (Ha Noi + Ho Chi Minh City), BOTH levels (Junior + Middle), and salary range'
  );

  // Close drawer so job list + active chips are cleanly framed for screenshot
  await page.click('[data-testid="btn-toggle-advanced-filters"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOT_DIR, '02_jobs_active_chips_filtered.png') });

  // Reload to verify URL persistence
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="active-filter-chips"]', { timeout: 10000 });
  const chipsAfterReload = await page.locator('[data-testid="active-filter-chips"]').innerText();
  assert(chipsAfterReload.includes('Junior') && chipsAfterReload.includes('Middle'), 'Filters persist cleanly across full page reload');

  // Reset all -> test Industry search (with comma!) + VIP Spotlight toggle + Sort
  await page.click('[data-testid="btn-reset-all-filters"]');
  await page.waitForTimeout(600);
  await page.click('[data-testid="btn-toggle-advanced-filters"]');
  await page.waitForSelector('[data-testid="filter-industry-search"]', { timeout: 5000 });
  await page.fill('[data-testid="filter-industry-search"]', 'Auditing');
  await page.waitForTimeout(200);
  await page.click('[data-testid="filter-industry-auditing-tax-advisory"]');
  await page.waitForTimeout(700);
  const auditCountText = await page.locator('[data-testid="result-count"]').innerText();
  const auditNum = parseInt(auditCountText, 10);
  assert(auditNum > 0, `Comma-containing industry "Auditing, Tax & Advisory" matched ${auditNum} job(s)`);

  await page.click('[data-testid="btn-reset-all-filters"]');
  await page.waitForTimeout(500);
  await page.click('[data-testid="filter-toggle-featured"]');
  await page.waitForTimeout(700);
  const vipCardsCount = await page.locator('[data-testid="job-card"]').count();
  const firstVipTier = await page.locator('[data-testid="job-card"]').first().getAttribute('data-company-tier');
  assert(vipCardsCount > 0 && firstVipTier === 'VIP', `VIP Spotlight filter shows ${vipCardsCount} VIP jobs (first tier=${firstVipTier})`);

  await page.selectOption('[data-testid="jobs-sort-select"]', 'salary_asc');
  await page.waitForTimeout(500);
  assert(page.url().includes('sort=salary_asc'), 'Extended sort option (salary_asc) updates URL & query');

  console.log('\n4) Companies Page multi-option filters...');
  await page.goto(`${BASE_URL}/companies`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="company-card"]', { timeout: 10000 });
  const totalCompCards = await page.locator('[data-testid="company-card"]').count();
  await page.click('[data-testid="company-filter-vip"]');
  await page.waitForTimeout(300);
  const vipCompCards = await page.locator('[data-testid="company-card"]').count();
  assert(vipCompCards >= 2 && vipCompCards < totalCompCards, `Companies VIP filter narrowed ${totalCompCards} -> ${vipCompCards} VIP Partners`);
  await page.click('[data-testid="company-filter-vip"]');
  await page.selectOption('[data-testid="company-filter-city"]', 'Ha Noi');
  await page.selectOption('[data-testid="company-filter-sort"]', 'rating');
  await page.waitForTimeout(300);
  const hnCompCards = await page.locator('[data-testid="company-card"]').count();
  assert(hnCompCards > 0 && hnCompCards < totalCompCards, `Companies city=Ha Noi + sort=rating shows ${hnCompCards} companies`);
  await page.screenshot({ path: path.join(SHOT_DIR, '03_companies_upgraded_filters.png') });

  console.log('\n5) Dark Mode + Mobile 390px overflow + Zero console/page errors...');
  await page.evaluate(() => {
    localStorage.setItem('talentbridge_theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.goto(`${BASE_URL}/jobs?filters=open`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="advanced-filter-panel"]', { timeout: 10000 });
  await page.screenshot({ path: path.join(SHOT_DIR, '04_dark_mode_advanced_filters.png') });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const jobsMobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(jobsMobileOverflow <= 2, `Mobile 390px /jobs?filters=open zero horizontal overflow (diff=${jobsMobileOverflow}px)`);

  await page.goto(`${BASE_URL}/companies`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const compMobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(compMobileOverflow <= 2, `Mobile 390px /companies zero horizontal overflow (diff=${compMobileOverflow}px)`);

  assert(pageErrors.length === 0, `Zero uncaught page errors (got ${pageErrors.length}: ${pageErrors.join('; ')})`);
  assert(consoleErrors.length === 0, `Zero console errors (got ${consoleErrors.length}: ${consoleErrors.join('; ')})`);

  await browser.close();

  console.log(`\n========================================`);
  console.log(`PHASE N ADVANCED SEARCH SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  if (failures.length) {
    console.log('Failures:');
    failures.forEach((f) => console.log('  - ' + f));
  }
  console.log(`Screenshots saved to: ${SHOT_DIR}`);
  console.log(`========================================\n`);

  process.exit(failed > 0 ? 1 : 0);
})();
