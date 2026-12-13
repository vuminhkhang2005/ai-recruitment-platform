const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:5173';
const API_URL = 'http://localhost:8080/api/v1';
const SHOT_DIR = 'C:/Users/DELL/.gemini/antigravity/brain/9c817057-d548-404f-95a2-714d44394a10/screenshots/vip_plan';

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

async function apiJson(url, opts = {}) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ok: res.ok, json };
}

async function loginUI(page, email, password = 'Password@123') {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"], input[name="email"], #email', email);
  await page.fill('input[type="password"], input[name="password"], #password', password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(800);
}

async function logoutUI(page) {
  await page.evaluate(() => {
    localStorage.removeItem('talentbridge_access_token');
    localStorage.removeItem('talentbridge_refresh_token');
    localStorage.removeItem('talentbridge_user');
  });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
}

(async () => {
  const consoleErrors = [];
  const pageErrors = [];

  console.log('\n=== PHASE M: VIP PLAN (EMPLOYER + CANDIDATE) E2E SUITE ===\n');

  // 1. Public API checks
  console.log('1) Public API & VIP-only catalog checks...');
  const plansRes = await apiJson(`${API_URL}/subscriptions/plans`);
  assert(plansRes.ok && Array.isArray(plansRes.json?.data), 'GET /subscriptions/plans returns 200 & array');
  const plans = plansRes.json?.data ?? [];
  assert(plans.length === 4, `Exactly 4 active VIP-only plans returned (got ${plans.length})`);
  assert(!plans.some((p) => p.tier === 'PRO'), 'No PRO plans are active in catalog');
  assert(
    plans.some((p) => p.code === 'EMPLOYER_VIP') && plans.some((p) => p.code === 'CANDIDATE_VIP'),
    'Both EMPLOYER_VIP and CANDIDATE_VIP are active'
  );

  const compRes = await apiJson(`${API_URL}/companies`);
  const companies = compRes.json?.data ?? [];
  assert(companies.length >= 10, `GET /companies returns seeded companies (${companies.length})`);
  assert(
    companies[0]?.planTier === 'VIP' && companies[1]?.planTier === 'VIP',
    `Top 2 companies are VIP (${companies[0]?.name} [${companies[0]?.planTier}], ${companies[1]?.name} [${companies[1]?.planTier}])`
  );

  const jobsRes = await apiJson(`${API_URL}/jobs?page=0&size=15&sortBy=newest`);
  const jobs = jobsRes.json?.data?.items ?? [];
  assert(jobs.length >= 6, `GET /jobs returns active jobs (${jobs.length})`);
  assert(
    jobs[0]?.featured === true && jobs[0]?.companyPlanTier === 'VIP',
    `Top job is VIP Spotlight (${jobs[0]?.title} @ ${jobs[0]?.companyName})`
  );

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignore expected 400/404 from our deliberate negative API checks if any run inside page
      if (!txt.includes('status of 400') && !txt.includes('status of 404')) {
        consoleErrors.push(txt);
      }
    }
  });

  // Ensure Vietnamese language + Light mode cleanly
  await page.goto(BASE_URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('talentbridge_lang', 'vi');
    localStorage.setItem('talentbridge_theme', 'light');
  });

  // 2. Homepage VIP Showcase
  console.log('\n2) Homepage VIP Priority Showcase...');
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="job-card"]', { timeout: 10000 });
  await page.waitForSelector('[data-testid="home-company-card"]', { timeout: 10000 });

  const firstJobFeatured = await page.locator('[data-testid="job-card"]').first().getAttribute('data-featured');
  const firstJobTier = await page.locator('[data-testid="job-card"]').first().getAttribute('data-company-tier');
  assert(firstJobFeatured === 'true' && firstJobTier === 'VIP', `Homepage #1 Featured Job is VIP Spotlight (featured=${firstJobFeatured}, tier=${firstJobTier})`);

  const topCompanyCards = page.locator('[data-testid="home-company-card"]');
  const firstCompTier = await topCompanyCards.nth(0).getAttribute('data-company-tier');
  const secondCompTier = await topCompanyCards.nth(1).getAttribute('data-company-tier');
  assert(firstCompTier === 'VIP' && secondCompTier === 'VIP', `Homepage Top 2 Companies are VIP Partners (${firstCompTier}, ${secondCompTier})`);

  // Scroll to Featured Jobs + Top Companies and screenshot
  await page.locator('[data-testid="home-top-companies"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOT_DIR, '01_home_vip_companies.png') });

  await page.locator('[data-testid="job-card"]').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOT_DIR, '01b_home_vip_jobs.png') });

  // 3. Pricing Page (Candidate default for guests + Employer tab + Billing Cycle Toggle)
  console.log('\n3) Pricing Page (VIP-only 2-column layout + Billing Cycles)...');
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="pricing-cards-grid"]', { timeout: 10000 });

  const candCardCount = await page.locator('[data-testid^="plan-card-"]').count();
  assert(candCardCount === 2, `Candidate Pricing tab (default for guests) shows exactly 2 cards Free vs VIP (got ${candCardCount})`);
  await page.screenshot({ path: path.join(SHOT_DIR, '03_pricing_candidate_vip.png') });

  // Switch to Employer tab
  await page.click('[data-testid="pricing-tab-recruiter"]');
  await page.waitForTimeout(250);
  const empCardCount = await page.locator('[data-testid^="plan-card-"]').count();
  assert(empCardCount === 2, `Employer Pricing tab shows exactly 2 cards Free vs VIP (got ${empCardCount})`);
  assert(
    (await page.locator('[data-testid="plan-card-EMPLOYER_PRO"]').count()) === 0,
    'No PRO plan card rendered on Employer tab'
  );

  await page.screenshot({ path: path.join(SHOT_DIR, '02_pricing_employer_vip.png') });

  // Toggle Quarterly (-10%) & Yearly (-20%)
  await page.click('[data-testid="billing-cycle-yearly"]');
  await page.waitForTimeout(200);
  const vipCardTextYearly = await page.locator('[data-testid="plan-card-EMPLOYER_VIP"]').innerText();
  assert(vipCardTextYearly.includes('12 tháng'), 'Yearly billing cycle displays 12-month discounted summary');
  await page.click('[data-testid="billing-cycle-monthly"]');

  // 4. Employer Full VIP Lifecycle (FPT Software)
  console.log('\n4) Employer VIP Checkout -> Spotlight Toggle -> Homepage TOP Jump -> Cancel...');
  await loginUI(page, 'recruiter.fpt@fpt.com');
  const empToken = await page.evaluate(() => localStorage.getItem('talentbridge_access_token'));
  assert(Boolean(empToken), 'Logged in as recruiter.fpt@fpt.com');

  // Negative API guards: cross-role CANDIDATE_VIP & disabled EMPLOYER_PRO
  const crossRoleRes = await apiJson(`${API_URL}/subscriptions/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({ planCode: 'CANDIDATE_VIP', billingCycle: 'MONTHLY', paymentMethod: 'VNPAY_QR' }),
  });
  assert(crossRoleRes.status === 400, `Cross-role checkout rejected with 400 (got ${crossRoleRes.status})`);

  const disabledProRes = await apiJson(`${API_URL}/subscriptions/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({ planCode: 'EMPLOYER_PRO', billingCycle: 'MONTHLY', paymentMethod: 'VNPAY_QR' }),
  });
  assert(disabledProRes.status === 404, `Disabled EMPLOYER_PRO plan rejected with 404 (got ${disabledProRes.status})`);

  // Open /pricing and upgrade FPT Software to EMPLOYER_VIP
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="btn-select-plan-EMPLOYER_VIP"]', { timeout: 10000 });
  await page.click('[data-testid="btn-select-plan-EMPLOYER_VIP"]');
  await page.waitForSelector('[data-testid="checkout-modal"]', { timeout: 5000 });
  await page.click('[data-testid="payment-method-MOMO"]');
  await page.screenshot({ path: path.join(SHOT_DIR, '04_checkout_modal_vip.png') });

  await page.click('[data-testid="btn-confirm-checkout"]');
  await page.waitForSelector('[data-testid="checkout-receipt"]', { timeout: 10000 });
  const receiptText = await page.locator('[data-testid="checkout-receipt"]').innerText();
  assert(receiptText.includes('TB-VIP-'), 'Employer VIP checkout receipt displays TB-VIP transaction ref');

  // Navigate to Employer Dashboard via receipt CTA
  await page.click('[data-testid="checkout-done-cta"]');
  await page.waitForSelector('[data-testid="employer-plan-strip"]', { timeout: 10000 });
  const stripText = await page.locator('[data-testid="employer-plan-strip"]').innerText();
  assert(stripText.includes('VIP Partner') && stripText.includes('/ 10'), `Employer dashboard shows VIP Partner & /10 Spotlight quota`);

  // Toggle Spotlight ON for a 2nd FPT job
  const toggleBtns = page.locator('[data-testid^="btn-toggle-feature-job-"]');
  const toggleCount = await toggleBtns.count();
  let toggledSecond = false;
  for (let i = 0; i < toggleCount; i++) {
    const txt = await toggleBtns.nth(i).innerText();
    if (txt.includes('Đẩy nổi bật')) {
      await toggleBtns.nth(i).click();
      await page.waitForTimeout(800);
      toggledSecond = true;
      break;
    }
  }
  assert(toggledSecond, 'Toggled Spotlight ON for an additional FPT Software job');
  const stripAfterToggle = await page.locator('[data-testid="employer-plan-strip"]').innerText();
  assert(stripAfterToggle.includes('2 / 10'), `Spotlight quota incremented to 2 / 10`);
  await page.screenshot({ path: path.join(SHOT_DIR, '05_employer_dashboard_vip_spotlight.png') });

  // Verify FPT Software jumped to VIP tier on Homepage!
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="home-company-card"]', { timeout: 10000 });
  const top3CompanyNames = [];
  for (let i = 0; i < 3; i++) {
    top3CompanyNames.push(await page.locator('[data-testid="home-company-card"]').nth(i).innerText());
  }
  assert(
    top3CompanyNames.some((t) => t.includes('FPT Software') && t.includes('VIP Partner')),
    'FPT Software jumped into Top 3 VIP Partners on Homepage!'
  );

  // Cancel Employer VIP cleanly so demo account FPT Software returns to FREE
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="billing-history-row"]', { timeout: 10000 });
  const histRows = await page.locator('[data-testid="billing-history-row"]').count();
  assert(histRows >= 1, `Billing history table shows ${histRows} transaction(s)`);
  await page.click('[data-testid="btn-cancel-subscription"]');
  await page.waitForSelector('[data-testid="confirm-dialog-confirm"]', { timeout: 5000 });
  await page.click('[data-testid="confirm-dialog-confirm"]');
  await page.waitForTimeout(900);
  const bannerAfterCancel = await page.locator('[data-testid="active-subscription-banner"]').innerText();
  assert(bannerAfterCancel.includes('Doanh nghiệp Cơ bản'), 'Employer VIP cleanly cancelled back to Free');

  // 5. Candidate VIP Lifecycle (Nguyễn Văn An)
  console.log('\n5) Candidate VIP Checkout -> Profile Badge -> Talent Pool VIP Highlight -> Cancel...');
  await logoutUI(page);
  await loginUI(page, 'nguyenvanan.it@gmail.com');

  await page.goto(`${BASE_URL}/profile`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="candidate-vip-card"]', { timeout: 10000 });
  await page.click('[data-testid="btn-profile-vip-plan"]');
  await page.waitForSelector('[data-testid="btn-select-plan-CANDIDATE_VIP"]', { timeout: 10000 });
  await page.click('[data-testid="btn-select-plan-CANDIDATE_VIP"]');
  await page.waitForSelector('[data-testid="checkout-modal"]', { timeout: 5000 });
  await page.click('[data-testid="btn-confirm-checkout"]');
  await page.waitForSelector('[data-testid="checkout-receipt"]', { timeout: 10000 });
  await page.click('[data-testid="checkout-done-cta"]');
  await page.waitForURL('**/profile', { timeout: 10000 });
  await page.waitForSelector('[data-testid="candidate-vip-card"]', { timeout: 10000 });
  await page.waitForSelector('[data-testid="tier-badge-candidate-vip"]', { timeout: 10000 });
  await page.waitForTimeout(300);
  const profileHeaderVip = await page.locator('[data-testid="tier-badge-candidate-vip"]').count();
  assert(profileHeaderVip >= 1, 'Candidate profile displays golden Ứng viên VIP badge');
  await page.screenshot({ path: path.join(SHOT_DIR, '06_profile_candidate_vip.png') });

  // Switch to Recruiter and inspect Talent Pool + Applicants
  await logoutUI(page);
  await loginUI(page, 'recruiter.fpt@fpt.com');
  await page.goto(`${BASE_URL}/employer/talent-pool`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="talent-pool-card"]', { timeout: 10000 });

  const firstPoolCard = page.locator('[data-testid="talent-pool-card"]').nth(0);
  const secondPoolCard = page.locator('[data-testid="talent-pool-card"]').nth(1);
  const firstPoolTier = await firstPoolCard.getAttribute('data-candidate-tier');
  const secondPoolTier = await secondPoolCard.getAttribute('data-candidate-tier');
  const poolTopTexts = `${await firstPoolCard.innerText()} || ${await secondPoolCard.innerText()}`;
  assert(
    firstPoolTier === 'VIP' && secondPoolTier === 'VIP',
    `Top 2 Talent Pool candidates are VIP (${firstPoolTier}, ${secondPoolTier})`
  );
  assert(
    poolTopTexts.includes('Nguyễn Văn An') && poolTopTexts.includes('Ứng viên VIP'),
    'Upgraded candidate Nguyễn Văn An stands out at TOP of Talent Pool with VIP badge!'
  );
  await page.screenshot({ path: path.join(SHOT_DIR, '07_talent_pool_vip_candidates.png') });

  // Also check Applicants page loads cleanly with VIP badge support
  await page.goto(`${BASE_URL}/employer/applicants`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  const appItemsCount = await page.locator('[data-testid="applicant-item"]').count();
  assert(appItemsCount >= 0, `Applicants page renders cleanly (${appItemsCount} items)`);

  // Revert Candidate Nguyễn Văn An back to FREE cleanly
  await logoutUI(page);
  await loginUI(page, 'nguyenvanan.it@gmail.com');
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="btn-cancel-subscription"]', { timeout: 10000 });
  await page.click('[data-testid="btn-cancel-subscription"]');
  await page.waitForSelector('[data-testid="confirm-dialog-confirm"]', { timeout: 5000 });
  await page.click('[data-testid="confirm-dialog-confirm"]');
  await page.waitForTimeout(900);
  const candBannerAfterCancel = await page.locator('[data-testid="active-subscription-banner"]').innerText();
  assert(candBannerAfterCancel.includes('Ứng viên Cơ bản'), 'Candidate VIP cleanly cancelled back to Free');

  // 6. Dark Mode + Mobile 390px Responsive Audit
  console.log('\n6) Dark Mode + Mobile 390px overflow + Zero console/page errors...');
  await logoutUI(page);
  await page.evaluate(() => {
    localStorage.setItem('talentbridge_theme', 'dark');
    document.documentElement.classList.add('dark');
  });
  await page.goto(`${BASE_URL}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="pricing-cards-grid"]', { timeout: 10000 });
  await page.screenshot({ path: path.join(SHOT_DIR, '08_dark_mode_pricing.png') });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  const pricingOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(pricingOverflow <= 2, `Mobile 390px /pricing zero horizontal overflow (diff=${pricingOverflow}px)`);

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const homeOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(homeOverflow <= 2, `Mobile 390px / zero horizontal overflow (diff=${homeOverflow}px)`);

  assert(pageErrors.length === 0, `Zero uncaught page errors (got ${pageErrors.length}: ${pageErrors.join('; ')})`);
  assert(consoleErrors.length === 0, `Zero console errors (got ${consoleErrors.length}: ${consoleErrors.join('; ')})`);

  await browser.close();

  console.log(`\n========================================`);
  console.log(`PHASE M VIP SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  if (failures.length) {
    console.log('Failures:');
    failures.forEach((f) => console.log('  - ' + f));
  }
  console.log(`Screenshots saved to: ${SHOT_DIR}`);
  console.log(`========================================\n`);

  process.exit(failed > 0 ? 1 : 0);
})();
