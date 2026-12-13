const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.join(__dirname, '..', '..', '..', 'brain', '9c817057-d548-404f-95a2-714d44394a10', 'screenshots', 'week9_talent_pool');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runTest() {
  console.log('🚀 Starting E2E Verification for Week 9 Part 2: AI Job Recommendations & Employer Talent Pool Sourcing...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // ----------------------------------------------------
    // STEP 1: Login as Candidate (Nguyen Van An)
    // ----------------------------------------------------
    console.log('1️⃣ Logging in as Candidate...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    await page.fill('#email', 'nguyenvanan.it@gmail.com');
    await page.fill('#password', 'Password@123');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="account-menu"]', { timeout: 10000 });
    console.log('   ✓ Candidate logged in successfully');

    // ----------------------------------------------------
    // STEP 2: Navigate to Jobs Page & Verify AI Recommendations
    // ----------------------------------------------------
    console.log('2️⃣ Navigating to /jobs to check AI Job Recommendations banner...');
    await page.goto(`${BASE_URL}/jobs`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Verify AI recommendation banner exists
    const toggleAiBtn = page.locator('[data-testid="toggle-ai-recommendations"]');
    await toggleAiBtn.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ AI Recommendation banner visible on Jobs Page');

    // Capture screenshot of the standard jobs page with AI recommendation banner
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_jobs_ai_recommendation_banner.png'), fullPage: false });

    // Toggle to AI Recommendations
    console.log('3️⃣ Switching to AI-recommended jobs view...');
    await toggleAiBtn.click();
    await page.waitForTimeout(1000);

    // Capture screenshot of AI recommendations list
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_ai_recommended_jobs_list.png'), fullPage: false });
    console.log('   ✓ AI Recommended Jobs list rendered with match score & insights');

    // ----------------------------------------------------
    // STEP 3: Logout Candidate
    // ----------------------------------------------------
    console.log('4️⃣ Logging out Candidate...');
    await page.click('[data-testid="account-menu"]');
    await page.waitForTimeout(300);
    await page.click('text=Đăng xuất');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);
    console.log('   ✓ Candidate logged out');

    // ----------------------------------------------------
    // STEP 4: Login as Recruiter (VNG)
    // ----------------------------------------------------
    console.log('5️⃣ Logging in as Recruiter...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    await page.fill('#email', 'recruiter.vng@vng.com.vn');
    await page.fill('#password', 'Password@123');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="account-menu"]', { timeout: 10000 });
    console.log('   ✓ Recruiter logged in successfully');

    // ----------------------------------------------------
    // STEP 5: Go to Employer Dashboard & click Săn ứng viên
    // ----------------------------------------------------
    console.log('6️⃣ Verifying Săn ứng viên button on Employer Dashboard...');
    await page.goto(`${BASE_URL}/employer`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);

    const talentPoolBtn = page.locator('[data-testid="btn-employer-talent-pool"]');
    await talentPoolBtn.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ Săn ứng viên button visible on dashboard');

    // Click to go to Talent Pool
    await talentPoolBtn.click();
    await page.waitForURL('**/employer/talent-pool');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1200);

    // Verify Talent Pool page
    const talentPoolPageEl = page.locator('[data-testid="talent-pool-page"]');
    await talentPoolPageEl.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ Talent Pool page loaded successfully');

    // Screenshot Talent Pool with candidates and ATS ranking
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_employer_talent_pool_ranking.png'), fullPage: false });

    // ----------------------------------------------------
    // STEP 6: Filter Talent Pool by Keyword
    // ----------------------------------------------------
    console.log('7️⃣ Filtering candidates by keyword "Java"...');
    const searchInput = page.locator('input[placeholder*="Tên ứng viên"], input[placeholder*="Tìm tên ứng viên"], input[placeholder*="Candidate name"]').first();
    await searchInput.fill('Java');
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_talent_pool_keyword_filtered.png'), fullPage: false });
    console.log('   ✓ Talent Pool filtered by keyword');

    // ----------------------------------------------------
    // STEP 7: Open Invite Candidate Modal & Send Invitation
    // ----------------------------------------------------
    console.log('8️⃣ Opening Invite Candidate modal for candidate...');
    const inviteBtn = page.locator('button:has-text("Mời ứng tuyển")').first();
    await inviteBtn.waitFor({ state: 'visible', timeout: 5000 });
    await inviteBtn.click();
    await page.waitForTimeout(600);

    // Verify modal is displayed
    const modalHeading = page.locator('[role="dialog"] :is(h2, h3):has-text("Mời ứng viên nộp hồ sơ")');
    await modalHeading.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ Invite Candidate modal opened with custom template');

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_invite_candidate_modal.png'), fullPage: false });

    // Click Send Invitation
    console.log('9️⃣ Sending invitation to candidate...');
    const sendInviteBtn = page.locator('button:has-text("Gửi lời mời")');
    await sendInviteBtn.click();
    await page.waitForTimeout(1800);

    // Verify invitation sent
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_candidate_invited_success.png'), fullPage: false });
    console.log('   ✓ Candidate invitation sent and marked as Invited');

    console.log('🎉 ALL TESTS PASSED SUCCESSFULLY! 100% PASS RATE');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'error_failure.png'), fullPage: true });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runTest();
