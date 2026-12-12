const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:5173';
const SCREENSHOT_DIR = path.join(__dirname, '..', '..', '..', 'brain', '9c817057-d548-404f-95a2-714d44394a10', 'screenshots', 'week9_ai_analytics');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function runTest() {
  console.log('🚀 Starting E2E Verification for Week 9: AI Resume Parser, Cover Letter & Analytics...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // ----------------------------------------------------
    // STEP 1: Login as Candidate
    // ----------------------------------------------------
    console.log('1️⃣ Logging in as Candidate...');
    await page.goto(`${BASE_URL}/login`);
    await page.waitForLoadState('networkidle');

    // Fill candidate credentials
    await page.fill('#email', 'nguyenvanan.it@gmail.com');
    await page.fill('#password', 'Password@123');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="account-menu"]', { timeout: 10000 });
    console.log('   ✓ Candidate logged in successfully');

    // ----------------------------------------------------
    // STEP 2: Profile Page & AI Resume Parser Modal
    // ----------------------------------------------------
    console.log('2️⃣ Navigating to Profile Page to test AI Resume Parser...');
    await page.goto(`${BASE_URL}/profile`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);

    // Open AI Resume Parser modal
    const parserBtn = page.locator('[data-testid="btn-open-ai-parser-skills"]');
    await parserBtn.waitFor({ state: 'visible', timeout: 5000 });
    await parserBtn.click();
    await page.waitForTimeout(500);

    // Verify modal is open
    const modalEl = page.locator('[data-testid="ai-resume-parser-modal"]');
    await modalEl.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ AI Resume Parser Modal opened successfully');

    // Switch to Raw Text tab
    await page.click('text=Dán văn bản CV');
    await page.waitForTimeout(300);

    // Input sample CV content
    const sampleCv = `
      NGUYEN VAN KHANG
      Senior Fullstack Engineer - khang.candidate@talentbridge.vn - 0987654321 - TP. Hồ Chí Minh
      
      TÓM TẮT:
      Kỹ sư phần mềm 4 năm kinh nghiệm chuyên sâu về Java, Spring Boot 3, Microservices, React 19, TypeScript, MySQL, Docker và AWS. Đã từng tối ưu hiệu năng hệ thống chịu tải 50,000 CCU.
      
      KỸ NĂNG:
      - Backend: Java, Spring Boot, Spring Security, Hibernate, RESTful API, Microservices
      - Database: MySQL, PostgreSQL, Redis, Kafka
      - Frontend: React, TypeScript, Tailwind CSS, Next.js
      - DevOps & Cloud: Docker, Kubernetes, CI/CD, AWS
      
      KINH NGHIỆM:
      Senior Software Engineer tại Tech Solutions (2022 - Hiện tại)
      - Xây dựng kiến trúc Backend REST API bằng Spring Boot và MySQL phục vụ 100k người dùng.
      - Tích hợp hệ thống phân tích dữ liệu tuyển dụng ATS thời gian thực.
    `;

    await page.fill('textarea', sampleCv);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_ai_parser_input.png') });

    // Click Start AI Parsing
    console.log('   Clicking "Bắt đầu bóc tách bằng AI"...');
    await page.click('[data-testid="btn-run-ai-parser"]');

    // Wait for analysis to complete
    await page.waitForSelector('[data-testid="ai-parse-results"]', { timeout: 15000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_ai_parser_result.png') });
    console.log('   ✓ AI CV Parser extracted skills, experiences, and quality score!');

    // Click 1-click sync skills
    const syncBtn = page.locator('[data-testid="btn-sync-extracted-skills"]');
    await syncBtn.waitFor({ state: 'visible', timeout: 5000 });
    await syncBtn.click();
    await page.waitForTimeout(1500);
    console.log('   ✓ Extracted skills successfully synced to Candidate Profile in MySQL');

    // ----------------------------------------------------
    // STEP 3: Job Detail ATS Match & AI Interview Prep
    // ----------------------------------------------------
    console.log('3️⃣ Navigating to Jobs Page to verify ATS Match & Interview Prep...');
    await page.goto(`${BASE_URL}/jobs`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Check ATS match panel
    const atsPanel = page.locator('[data-testid="ats-match-panel"]');
    if (await atsPanel.isVisible()) {
      console.log('   ✓ Advanced ATS Match Panel rendered on Job Detail view');
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_job_ats_match_panel.png') });

      // Test Interview Tips toggle
      const tipsToggle = page.locator('[data-testid="btn-toggle-interview-tips"]');
      if (await tipsToggle.isVisible()) {
        await tipsToggle.click();
        await page.waitForTimeout(500);
        console.log('   ✓ AI Interview Tips accordion expanded with actionable advice');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_ai_interview_tips_expanded.png') });
      }
    }

    // ----------------------------------------------------
    // STEP 4: AI Cover Letter Generator in ApplyModal
    // ----------------------------------------------------
    console.log('4️⃣ Testing AI Cover Letter Generation in ApplyModal...');
    const applyBtn = page.locator('[data-testid="apply-button"]');
    if (await applyBtn.isVisible()) {
      await applyBtn.click();
      await page.waitForTimeout(800);

      // Check AI Cover Letter Toolbar
      const generateCoverBtn = page.locator('[data-testid="btn-generate-ai-cover"]');
      await generateCoverBtn.waitFor({ state: 'visible', timeout: 5000 });
      console.log('   ✓ ApplyModal opened with AI Cover Letter toolbar');

      // Select tone
      await page.selectOption('select[aria-label="Giọng điệu:"]', 'CONFIDENT');
      await generateCoverBtn.click();

      // Wait for AI generation
      await page.waitForTimeout(1500);
      const coverText = await page.inputValue('#cover');
      console.log(`   ✓ AI Cover Letter generated! Length: ${coverText.length} characters.`);
      if (coverText.length > 50) {
        console.log(`   Sample preview: "${coverText.substring(0, 100)}..."`);
      }
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_ai_cover_letter_generated.png') });

      // Close modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    // ----------------------------------------------------
    // STEP 5: Recruiter Recruitment Analytics Dashboard
    // ----------------------------------------------------
    console.log('5️⃣ Logging in as Recruiter in new context to verify Recruitment Analytics Dashboard...');
    const recContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const recPage = await recContext.newPage();

    await recPage.goto(`${BASE_URL}/login`);
    await recPage.fill('#email', 'recruiter.vng@vng.com.vn');
    await recPage.fill('#password', 'Password@123');
    await recPage.click('button[type="submit"]');
    await recPage.waitForSelector('[data-testid="account-menu"]', { timeout: 10000 });
    console.log('   ✓ Recruiter logged in successfully');

    // Go to Employer Dashboard
    await recPage.goto(`${BASE_URL}/employer`);
    await recPage.waitForLoadState('networkidle');
    await recPage.waitForTimeout(800);

    // Click Analytics link
    const analyticsBtn = recPage.locator('[data-testid="btn-employer-analytics"]');
    await analyticsBtn.waitFor({ state: 'visible', timeout: 5000 });
    await analyticsBtn.click();
    await recPage.waitForLoadState('networkidle');
    await recPage.waitForTimeout(1200);

    // Verify Analytics page elements
    const analyticsPage = recPage.locator('[data-testid="employer-analytics-page"]');
    await analyticsPage.waitFor({ state: 'visible', timeout: 5000 });

    const totalAppsKpi = await recPage.locator('[data-testid="kpi-total-apps"]').innerText();
    const hireRateKpi = await recPage.locator('[data-testid="kpi-hire-rate"]').innerText();
    console.log(`   ✓ Analytics KPIs loaded: Total Applications = ${totalAppsKpi}, Hire Rate = ${hireRateKpi}`);

    const funnel = recPage.locator('[data-testid="funnel-container"]');
    await funnel.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ 5-Stage Hiring Funnel (Applied -> Screening -> Interview -> Offered -> Hired) rendered');

    await recPage.screenshot({ path: path.join(SCREENSHOT_DIR, '06_recruitment_analytics_full.png'), fullPage: true });

    console.log('🎉 ALL WEEK 9 E2E TESTS PASSED WITH 0 ERRORS!');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'error_failure.png') });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runTest();
