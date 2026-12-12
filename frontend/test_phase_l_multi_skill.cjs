const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FRONTEND = 'http://localhost:5173';
const BACKEND = 'http://localhost:8080/api/v1';
const SHOTS_DIR = 'C:/Users/DELL/.gemini/antigravity/brain/9c817057-d548-404f-95a2-714d44394a10/screenshots/multi_skill';
fs.mkdirSync(SHOTS_DIR, { recursive: true });

let passed = 0;
let failed = 0;
const consoleErrors = [];
const pageErrors = [];

function check(label, cond, extra = '') {
  if (cond) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${label}${extra ? ' -> ' + extra : ''}`);
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 920 } });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  try {
    console.log('\n=== 1. LIVE API VERIFICATION: /skills & /jobs multi-skill AND vs OR ===');
    const skillsRes = await page.request.get(`${BACKEND}/skills?limit=150`);
    const skillsJson = await skillsRes.json();
    const skillsList = skillsJson?.data ?? [];
    check('GET /api/v1/skills returns >= 40 active skills with openJobsCount', skillsRes.status() === 200 && skillsList.length >= 40, `count=${skillsList.length}`);

    const getJobCount = async (skills, mode = 'ALL') => {
      const r = await page.request.get(`${BACKEND}/jobs?skills=${encodeURIComponent(skills)}&skillMatchMode=${mode}&size=100`);
      const j = await r.json();
      return { status: r.status(), total: j?.data?.totalElements ?? 0, items: j?.data?.items ?? [] };
    };

    const onlyJava = await getJobCount('Java', 'ALL');
    const onlyDocker = await getJobCount('Docker', 'ALL');
    const onlyReact = await getJobCount('React', 'ALL');
    const javaAndDocker = await getJobCount('Java,Docker', 'ALL');
    const javaOrReact = await getJobCount('Java,React', 'ANY');
    const financeOrAudit = await getJobCount('Financial Accounting,Financial Auditing', 'ANY');
    const financeAndAudit = await getJobCount('Financial Accounting,Financial Auditing', 'ALL');

    check('Java skill search returns jobs and excludes pure JavaScript-only jobs', onlyJava.status === 200 && onlyJava.total > 0 && onlyJava.items.every((j) => {
      const hay = `${j.title} ${j.requirements ?? ''} ${(j.skills ?? []).join(' ')}`.toLowerCase();
      return /\bjava\b/.test(hay);
    }), `javaTotal=${onlyJava.total}`);

    check(
      'AND mode narrows results: count(Java AND Docker) <= min(Java, Docker)',
      javaAndDocker.total <= onlyJava.total && javaAndDocker.total <= onlyDocker.total,
      `java=${onlyJava.total} docker=${onlyDocker.total} and=${javaAndDocker.total}`
    );
    check(
      'OR mode widens results: count(Java OR React) >= max(Java, React)',
      javaOrReact.total >= onlyJava.total && javaOrReact.total >= onlyReact.total && javaOrReact.total > onlyJava.total,
      `java=${onlyJava.total} react=${onlyReact.total} or=${javaOrReact.total}`
    );
    check(
      'Non-IT multi-skill works: count(Accounting OR Auditing) >= count(Accounting AND Auditing) > 0',
      financeAndAudit.total > 0 && financeOrAudit.total >= financeAndAudit.total,
      `and=${financeAndAudit.total} or=${financeOrAudit.total}`
    );

    console.log('\n=== 2. HOMEPAGE MULTI-SKILL PICKER -> /jobs NAVIGATION ===');
    await page.goto(`${FRONTEND}/`, { waitUntil: 'networkidle' });
    await page.click('[data-testid="home-toggle-multi-skill"]');
    await page.waitForSelector('[data-testid="home-skill-filter-container"]');
    await page.click('[data-testid="home-skill-filter-quick-java"]');
    await page.click('[data-testid="home-skill-filter-quick-react"]');
    await page.click('[data-testid="home-skill-filter-mode-any"]');
    await page.screenshot({ path: path.join(SHOTS_DIR, '01_home_multi_skill_picker.png') });

    await Promise.all([
      page.waitForURL(/\/jobs\?.*skills=/, { timeout: 10000 }),
      page.click('[data-testid="home-multi-skill-go"]'),
    ]);
    await page.waitForSelector('[data-testid="jobs-skill-filter-container"]');
    check('HomePage multi-skill navigates to /jobs with URL params preserved', page.url().includes('skills=Java') && page.url().includes('skillMode=ANY'), page.url());
    check('JobsPage displays both pre-selected chips from URL', (await page.isVisible('[data-testid="jobs-skill-filter-chip-java"]')) && (await page.isVisible('[data-testid="jobs-skill-filter-chip-react"]')));

    console.log('\n=== 3. JOBSPAGE AUTOCOMPLETE, AND/OR TOGGLE, RELOAD & CLEAR ===');
    // Switch to ALL (AND) vs ANY (OR) and verify live job count updates
    const countOrText = await page.locator('span:has-text("việc làm")').first().innerText();
    const countOr = parseInt(countOrText, 10);

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/v1/jobs') && r.url().includes('skillMatchMode=ALL')),
      page.click('[data-testid="jobs-skill-filter-mode-all"]'),
    ]);
    await page.waitForTimeout(250);
    const countAndText = await page.locator('span:has-text("việc làm")').first().innerText();
    const countAnd = parseInt(countAndText, 10);
    check('Toggling ANY -> ALL updates job count live (OR >= AND)', !Number.isNaN(countOr) && !Number.isNaN(countAnd) && countOr >= countAnd, `OR=${countOr}, AND=${countAnd}`);

    // Clear chips and test live autocomplete dropdown from MySQL /skills
    await page.click('[data-testid="jobs-skill-filter-clear"]');
    await page.fill('[data-testid="jobs-skill-filter-input"]', 'Financial');
    await page.waitForSelector('[data-testid="jobs-skill-filter-dropdown"]');
    const financialOpts = await page.locator('[data-testid="jobs-skill-filter-dropdown"] button[role="option"]').count();
    check('Autocomplete dropdown filters live DB skills for "Financial"', financialOpts >= 2, `opts=${financialOpts}`);

    await page.click('[data-testid="jobs-skill-filter-dropdown"] button[role="option"] >> nth=0');
    await page.fill('[data-testid="jobs-skill-filter-input"]', 'Auditing');
    await page.waitForSelector('[data-testid="jobs-skill-filter-dropdown"]');
    await page.click('[data-testid="jobs-skill-filter-dropdown"] button[role="option"] >> nth=0');
    await page.click('[data-testid="jobs-skill-filter-mode-any"]');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(SHOTS_DIR, '02_jobs_multi_skill_filtered.png') });

    // Reload and verify persistence
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="jobs-skill-filter-container"]');
    const chipCountAfterReload = await page.locator('[data-testid^="jobs-skill-filter-chip-"]').count();
    check('Reloading /jobs preserves multi-skill chips & mode from URL', chipCountAfterReload === 2 && page.url().includes('skillMode=ANY'), `chips=${chipCountAfterReload}`);

    console.log('\n=== 4. RECRUITER TALENT POOL MULTI-SKILL SOURCING ===');
    await page.goto(`${FRONTEND}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'recruiter.fpt@fpt.com');
    await page.fill('input[type="password"]', 'Password@123');
    await Promise.all([
      page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    await page.goto(`${FRONTEND}/employer/talent-pool`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="talent-skill-filter-container"]');

    // Focus input to open clean quick-pick popover dropdown
    await page.click('[data-testid="talent-skill-filter-input"]');
    await page.waitForSelector('[data-testid="talent-skill-filter-dropdown"]');

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/employer/talent-pool') && r.url().includes('skills=')),
      page.click('[data-testid="talent-skill-filter-quick-java"]'),
    ]);
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/employer/talent-pool') && r.url().includes('skills=')),
      page.click('[data-testid="talent-skill-filter-quick-docker"]'),
    ]);
    await page.keyboard.press('Escape');
    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/employer/talent-pool') && r.url().includes('skillMatchMode=ANY')),
      page.click('[data-testid="talent-skill-filter-mode-any"]'),
    ]);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(SHOTS_DIR, '03_talent_pool_multi_skill.png') });
    check('Recruiter Talent Pool supports multi-skill AND/OR search smoothly', await page.isVisible('[data-testid="talent-skill-filter-chip-docker"]'));

    console.log('\n=== 5. MOBILE RESPONSIVE 390px CHECK ===');
    await page.goto(`${FRONTEND}/jobs?skills=Java,Docker,React&skillMode=ANY`, { waitUntil: 'networkidle' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('JobsPage with multiple selected skills has zero horizontal overflow on 390px mobile', overflow <= 2, `overflow=${overflow}px`);

    check('Zero browser console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
    check('Zero uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));
  } finally {
    await browser.close();
  }

  console.log(`\n========================================`);
  console.log(`SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`========================================`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Fatal E2E error:', err);
  process.exit(1);
});
