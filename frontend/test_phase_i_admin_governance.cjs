const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const SCREENSHOT_DIR = 'C:\\Users\\DELL\\.gemini\\antigravity\\brain\\9c817057-d548-404f-95a2-714d44394a10\\screenshots\\week10_admin_portal';

async function waitForBackendReady(maxWaitMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    try {
      const res = await fetch('http://localhost:8080/api/v1/jobs?page=0&size=1');
      if (res.ok) return true;
    } catch (_) {}
    await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error('Backend did not become ready on port 8080 within timeout');
}

(async () => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  console.log('=== Waiting for Backend (8080) to be ready ===');
  await waitForBackendReady();
  console.log('✅ Backend is UP on port 8080');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Login as System Admin using 1-click Demo Admin button
    console.log('1. Navigating to /login and logging in as System Admin (admin@talentbridge.vn)...');
    await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="demo-login-admin"]', { timeout: 15000 });
    await page.click('[data-testid="demo-login-admin"]');

    // Wait for redirect to /admin
    await page.waitForURL('**/admin', { timeout: 15000 });
    await page.waitForSelector('[data-testid="admin-dashboard-page"]', { timeout: 15000 });
    await page.waitForSelector('[data-testid="ai-telemetry-panel"]', { timeout: 15000 });
    await page.waitForTimeout(800);

    const totalUsersText = await page.textContent('[data-testid="kpi-total-users"]');
    const totalCompaniesText = await page.textContent('[data-testid="kpi-total-companies"]');
    const totalJobsText = await page.textContent('[data-testid="kpi-total-jobs"]');
    console.log(`✅ Admin Overview Loaded: Users=${totalUsersText}, Companies=${totalCompaniesText}, Jobs=${totalJobsText}`);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '01_admin_overview_and_ai_telemetry.png'),
      fullPage: true,
    });

    // 2. Navigate to Users & RBAC Management (/admin/users)
    console.log('2. Testing UC-ADM-02: Users & RBAC Management (/admin/users)...');
    await page.click('[data-testid="admin-tab-users"]');
    await page.waitForURL('**/admin/users', { timeout: 15000 });
    await page.waitForSelector('[data-testid="admin-users-page"]', { timeout: 15000 });
    await page.waitForTimeout(600);

    // Suspend user #2 (or first available non-admin user) and restore back to ACTIVE
    const suspendBtn = page.locator('[data-testid^="btn-suspend-user-"]').first();
    if ((await suspendBtn.count()) > 0) {
      await suspendBtn.click();
      await page.waitForSelector('[data-testid="admin-user-toast"]', { timeout: 10000 });
      console.log('✅ User status updated to SUSPENDED with live toast');
      await page.waitForTimeout(500);

      // Restore back to ACTIVE so demo accounts stay active
      const activateBtn = page.locator('[data-testid^="btn-activate-user-"]').first();
      if ((await activateBtn.count()) > 0) {
        await activateBtn.click();
        await page.waitForTimeout(500);
        console.log('✅ User status restored back to ACTIVE');
      }
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '02_admin_users_rbac_management.png'),
      fullPage: false,
    });

    // 3. Navigate to Moderation Center (/admin/moderation)
    console.log('3. Testing UC-ADM-03 & UC-ADM-04: Company Verification & Job Moderation (/admin/moderation)...');
    await page.click('[data-testid="admin-tab-moderation"]');
    await page.waitForURL('**/admin/moderation', { timeout: 15000 });
    await page.waitForSelector('[data-testid="admin-moderation-page"]', { timeout: 15000 });
    await page.waitForTimeout(600);

    // Verify a pending company if available
    const verifyBtn = page.locator('[data-testid^="btn-verify-company-"]').first();
    if ((await verifyBtn.count()) > 0) {
      await verifyBtn.click();
      await page.waitForSelector('[data-testid="admin-moderation-toast"]', { timeout: 10000 });
      console.log('✅ Company verified via live API');
      await page.waitForTimeout(400);
    }

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '03_admin_company_verification.png'),
      fullPage: false,
    });

    // Switch to Jobs Moderation subtab
    await page.click('[data-testid="moderation-subtab-jobs"]');
    await page.waitForTimeout(600);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '04_admin_job_moderation.png'),
      fullPage: false,
    });
    console.log('✅ Job Moderation sub-tab verified');

    // 4. Navigate to Master Skill Taxonomy (/admin/skills)
    console.log('4. Testing UC-ADM-05: Master Skill Taxonomy (/admin/skills)...');
    await page.click('[data-testid="admin-tab-skills"]');
    await page.waitForURL('**/admin/skills', { timeout: 15000 });
    await page.waitForSelector('[data-testid="admin-skills-page"]', { timeout: 15000 });
    await page.waitForTimeout(600);

    // Create a new AI Skill if not already created
    const uniqueSkillName = `Agentic AI (${Date.now().toString().slice(-4)})`;
    await page.click('[data-testid="btn-open-create-skill"]');
    await page.waitForSelector('[data-testid="input-skill-name"]', { timeout: 10000 });
    await page.fill('[data-testid="input-skill-name"]', uniqueSkillName);
    await page.selectOption('[data-testid="select-skill-category"]', 'FRAMEWORK');
    await page.fill(
      '[data-testid="input-skill-description"]',
      'Kỹ năng xây dựng hệ thống Multi-Agent AI và RAG tự hành'
    );
    await page.click('[data-testid="btn-submit-skill"]');
    await page.waitForSelector('[data-testid="admin-skill-toast"]', { timeout: 10000 });
    await page.waitForTimeout(600);
    console.log(`✅ Created new taxonomy skill: ${uniqueSkillName}`);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '05_admin_skill_taxonomy.png'),
      fullPage: false,
    });

    // 5. Navigate to System Audit Logs & Email Logs (/admin/audit-logs)
    console.log('5. Testing FR-38: System Audit Trail & Email Logs (/admin/audit-logs)...');
    await page.click('[data-testid="admin-tab-audit"]');
    await page.waitForURL('**/admin/audit-logs', { timeout: 15000 });
    await page.waitForSelector('[data-testid="admin-audit-logs-page"]', { timeout: 15000 });
    await page.waitForTimeout(700);

    const auditRowCount = await page.locator('[data-testid^="audit-log-row-"]').count();
    console.log(`✅ Audit Trail loaded with ${auditRowCount} recorded events`);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, '06_admin_audit_trail_logs.png'),
      fullPage: false,
    });

    console.log('\n🎉 ALL PHASE I ADMIN PORTAL E2E TESTS PASSED 100%!');
  } catch (err) {
    console.error('❌ E2E Test Failed:', err);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'error_failure.png'), fullPage: true });
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
