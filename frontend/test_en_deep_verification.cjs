const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:5173';
const SHOT_DIR = 'C:/Users/DELL/.gemini/antigravity/brain/9c817057-d548-404f-95a2-714d44394a10/screenshots/i18n_en';
fs.mkdirSync(SHOT_DIR, { recursive: true });

let failures = 0;
const check = (cond, msg) => {
  console.log(`${cond ? 'PASS' : 'FAIL'} - ${msg}`);
  if (!cond) failures++;
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('\n=============================================');
  console.log('--- Deep Verification of English Localization ---');
  console.log('=============================================\n');

  // 1. Visit homepage and switch to EN
  await page.goto(BASE + '/');
  await page.waitForSelector('[data-testid="language-switcher"]');
  const enBtn = page.locator('[data-testid="language-switcher"]').first().locator('button[aria-label="English"]');
  await enBtn.click();
  await page.waitForTimeout(1000);

  // 2. Verify Homepage EN elements
  const jobCount = await page.textContent('[data-testid="home-job-count"]');
  check(/open jobs hiring/.test(jobCount), `Hero job count in English: "${jobCount.trim()}"`);

  const heroHeading = await page.textContent('h1');
  check(heroHeading.includes('Find Your') && /Next Career|Dream Career/.test(heroHeading), `Hero headline in English: "${heroHeading.trim()}"`);

  const categoryTitle = await page.textContent('h2:has-text("Top Career Categories"), h2:has-text("Explore by Industry"), h2:has-text("Industries")');
  check(!!categoryTitle, `Career Categories section rendered in EN: "${categoryTitle?.trim()}"`);

  const progressTrackerTitle = await page.textContent('p:has-text("Recruitment Workflow"), h2:has-text("Recruitment")');
  check(!!progressTrackerTitle, 'Recruitment Workflow Progress Tracker title in EN');

  const trackerDashboard = await page.textContent('text=Employer Recruitment Suite');
  check(!!trackerDashboard, 'Progress Tracker suite badge in EN');

  const tryToolBtn = await page.locator('a[href="/tools/salary"], a[href="/tools"]').first().textContent();
  check(!!tryToolBtn, `Career Tools CTA rendered in EN: "${tryToolBtn?.trim()}"`);

  await page.screenshot({ path: path.join(SHOT_DIR, '01_home_en_full.png'), fullPage: true });

  // 3. Visit Jobs Page in EN (Master-Detail)
  await page.goto(BASE + '/jobs');
  await page.waitForSelector('[data-testid="result-count"]');
  const jobsHeader = await page.textContent('[data-testid="result-count"]');
  check(/jobs found|open jobs|jobs/i.test(jobsHeader), `Jobs result count in English: "${jobsHeader.trim()}"`);

  const searchBtn = await page.textContent('button:has-text("Search")');
  check(!!searchBtn, 'Search button rendered as "Search"');

  const levelSelect = await page.locator('select[aria-label="Level"]').textContent();
  check(levelSelect.includes('Level') && levelSelect.includes('Senior'), 'Level filter in EN with "Level" and "Senior"');

  const typeSelect = await page.locator('select[aria-label="Work Type"]').textContent();
  check(typeSelect.includes('Work Type') && typeSelect.includes('Full-time'), 'Job type filter in EN with "Work Type" and "Full-time"');

  // Verify Master-Detail right side panel in EN
  await page.waitForSelector('h2:has-text("Job Description")');
  check(await page.isVisible('h2:has-text("Job Description")'), 'Job detail panel shows "Job Description" in EN');
  check(await page.isVisible('h2:has-text("Requirements")'), 'Job detail panel shows "Requirements" in EN');
  check(await page.isVisible('h2:has-text("Benefits & Perks")'), 'Job detail panel shows "Benefits & Perks" in EN');
  check(await page.isVisible('button:has-text("Apply Now")'), 'Job detail panel shows "Apply Now" CTA in EN');

  await page.screenshot({ path: path.join(SHOT_DIR, '02_jobs_master_detail_en.png'), fullPage: false });

  // 4. Visit Job Detail direct URL in EN
  const jobHref = await page.locator('[data-testid="job-card"]').first().getAttribute('href');
  await page.goto(BASE + jobHref.split('?')[0]);
  await page.waitForSelector('h2:has-text("Job Description")');
  check(await page.isVisible('p:has-text("Required Skills"), h3:has-text("Required Skills")'), 'Required skills heading in EN');
  check(await page.isVisible('text=View Company'), 'Company aside shows "View Company" in EN');

  await page.screenshot({ path: path.join(SHOT_DIR, '03_job_detail_page_en.png'), fullPage: false });

  // 5. Companies Directory in EN
  await page.goto(BASE + '/companies');
  await page.waitForSelector('h1');
  const companiesH1 = (await page.textContent('h1')) || '';
  check(/Featured Employers|Top Companies|Companies/i.test(companiesH1), `Companies page heading in EN: "${companiesH1.trim()}"`);
  const searchInput = await page.getAttribute('input[aria-label="Search companies"]', 'placeholder');
  check(/search/i.test(searchInput || ''), `Companies search placeholder in EN: "${searchInput}"`);

  await page.screenshot({ path: path.join(SHOT_DIR, '04_companies_en.png'), fullPage: false });

  // 6. Tools Page in EN
  await page.goto(BASE + '/tools');
  await page.waitForSelector('h1:has-text("Career Tools")');
  check(await page.isVisible('h1:has-text("Career Tools")'), 'Tools hub renders "Career Tools" in EN');
  check(await page.isVisible('a:has-text("Gross / Net Salary")'), 'Salary tool tab renders in EN');

  await page.screenshot({ path: path.join(SHOT_DIR, '05_tools_en.png'), fullPage: false });

  // 7. Login Page in EN
  await page.goto(BASE + '/login');
  await page.waitForSelector('h1:has-text("Sign In")');
  check(await page.isVisible('h1:has-text("Sign In")'), 'Auth page renders "Sign In" in EN');
  check(await page.isVisible('button[type="submit"]:has-text("Sign In")'), 'Sign In submit button in EN');

  await page.screenshot({ path: path.join(SHOT_DIR, '06_login_en.png'), fullPage: false });

  // 8. Register Page in EN
  await page.goto(BASE + '/register');
  await page.waitForSelector('h1:has-text("Create Account")');
  check(await page.isVisible('h1:has-text("Create Account")'), 'Register page renders "Create Account" in EN');
  check(await page.isVisible('button:has-text("Job Seeker")'), 'Candidate tab renders "Job Seeker" in EN');
  check(await page.isVisible('button:has-text("Employer")'), 'Recruiter tab renders "Employer" in EN');

  await page.screenshot({ path: path.join(SHOT_DIR, '07_register_en.png'), fullPage: false });

  // 9. Switch back to VI to leave state clean
  await page.goto(BASE + '/');
  await page.waitForSelector('[data-testid="language-switcher"]');
  const viBtn = page.locator('[data-testid="language-switcher"]').first().locator('button[aria-label="Tiếng Việt"]');
  await viBtn.click();
  await page.waitForTimeout(1000);
  check(await page.isVisible('nav a:has-text("Việc làm")'), 'Cleanly restored back to Vietnamese');

  await browser.close();

  console.log('\n=============================================');
  console.log(`Result: ${failures === 0 ? 'ALL DEEP ENGLISH LOCALIZATION TESTS PASSED!' : `${failures} FAILURES OCCURRED!`}`);
  console.log('=============================================\n');
  process.exit(failures === 0 ? 0 : 1);
})();
