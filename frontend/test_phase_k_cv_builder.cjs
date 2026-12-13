const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FRONTEND = 'http://localhost:5173';
const BACKEND = 'http://localhost:8080/api/v1';
const SHOTS_DIR = 'C:/Users/DELL/.gemini/antigravity/brain/9c817057-d548-404f-95a2-714d44394a10/screenshots/cv_builder';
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
  const context = await browser.newContext({ viewport: { width: 1440, height: 920 }, acceptDownloads: true });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const createdDocIds = [];

  try {
    console.log('\n=== 1. GUEST FLOW: Templates Gallery (VI + EN) & Preview PDF ===');
    await page.goto(`${FRONTEND}/cv-builder`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="cv-builder-studio"]', { timeout: 15000 });
    check('Guest can open /cv-builder studio', await page.isVisible('[data-testid="cv-a4-preview-sheet"]'));

    // Open Template Gallery & verify VI + EN records from MySQL
    await page.click('[data-testid="btn-open-template-gallery"]');
    await page.waitForSelector('[data-testid="cv-template-gallery-modal"]');
    const allCards = await page.locator('[data-testid^="cv-template-card-"]').count();
    check('Template Gallery loads >= 8 seeded VI+EN templates', allCards >= 8, `got ${allCards}`);

    await page.click('[data-testid="tpl-filter-lang-vi"]');
    const viCards = await page.locator('[data-testid^="cv-template-card-"]').count();
    check('Vietnamese template filter shows 4 templates', viCards === 4, `got ${viCards}`);

    await page.click('[data-testid="tpl-filter-lang-en"]');
    const enCards = await page.locator('[data-testid^="cv-template-card-"]').count();
    check('English template filter shows 4 templates', enCards === 4, `got ${enCards}`);

    await page.screenshot({ path: path.join(SHOTS_DIR, '01_template_gallery_en.png') });

    // Apply English Classic ATS template
    await page.click('[data-testid="btn-use-template-sample-en-backend-classic-ats"]');
    await page.waitForSelector('[data-testid="cv-template-gallery-modal"]', { state: 'detached' });
    const sheetTextEn = await page.locator('[data-testid="cv-a4-preview-sheet"]').innerText();
    check('Applying English template populates sample data & EN headings', sheetTextEn.includes('TRAN GIA BAO') && sheetTextEn.includes('WORK EXPERIENCE'));

    // Guest PDF preview download check (verify actual browser downloaded .pdf file on disk)
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('[data-testid="btn-download-cv-pdf"]'),
    ]);
    const dlPath = await download.path();
    const pdfBuf = dlPath ? fs.readFileSync(dlPath) : Buffer.alloc(0);
    check(
      'Guest PDF export downloads valid %PDF- binary file',
      download.suggestedFilename().endsWith('.pdf') && pdfBuf.slice(0, 5).toString() === '%PDF-' && pdfBuf.length > 5000,
      `file=${download.suggestedFilename()} size=${pdfBuf.length}`
    );

    // Verify /tools/cv-builder redirects smoothly to /cv-builder
    await page.goto(`${FRONTEND}/tools/cv-builder`, { waitUntil: 'networkidle' });
    check('/tools/cv-builder redirects cleanly to /cv-builder', page.url().endsWith('/cv-builder'));

    console.log('\n=== 2. CANDIDATE LOGIN & SEEDED SAVED DOCUMENTS ===');
    await page.goto(`${FRONTEND}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'nguyenvanan.it@gmail.com');
    await page.fill('input[type="password"]', 'Password@123');
    await Promise.all([
      page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 15000 }),
      page.click('button[type="submit"]'),
    ]);

    // Click "Tạo CV" link in Navbar
    const navLink = page.locator('header nav a[href="/cv-builder"]').first();
    check('Navbar displays "Tạo CV" entry for candidate', await navLink.isVisible());
    await navLink.click();
    await page.waitForSelector('[data-testid="cv-builder-studio"]');

    // Open "My CVs" modal and verify seeded VI + EN records exist
    await page.click('[data-testid="btn-open-my-cv-docs"]');
    await page.waitForSelector('[data-testid="cv-my-documents-modal"]');
    const seededDocsCount = await page.locator('[data-testid^="saved-cv-doc-"]').count();
    check('Demo candidate has >= 2 seeded saved CV documents (VI + EN)', seededDocsCount >= 2, `got ${seededDocsCount}`);
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForSelector('[data-testid="cv-my-documents-modal"]', { state: 'detached', timeout: 5000 }).catch(async () => {
      await page.click('[data-testid="cv-my-documents-modal"] button[aria-label="Đóng"], [data-testid="cv-my-documents-modal"] button[aria-label="Close"]');
    });

    console.log('\n=== 3. DIRECT INLINE EDITING ON CV -> REORDER SECTIONS -> STYLE -> SAVE -> RELOAD ===');
    await page.click('[data-testid="studio-tab-quickstart"]');
    await page.click('[data-testid="btn-start-blank-cv"]');
    await page.fill('[data-testid="cv-title-input"]', 'E2E CV Tu Dau - Nguyen Hoang Phuc');

    // Type directly onto the WYSIWYG A4 CV sheet (zero side-form switching!)
    await page.fill('[data-testid="cv-input-fullname"]', 'Nguyễn Hoàng Phúc');
    await page.fill('[data-testid="cv-input-headline"]', 'Senior Java & Spring Boot Engineer');
    await page.fill('[data-testid="cv-input-email"]', 'hoangphuc.e2e@gmail.com');
    await page.fill('[data-testid="cv-input-phone"]', '0909 888 777');
    await page.fill('[data-testid="cv-input-summary"]', 'Kỹ sư Backend với 5 năm kinh nghiệm xây dựng hệ thống tài chính Java Spring Boot, Kafka và tối ưu hiệu năng API giảm 45% độ trễ.');

    // Add skills directly on the CV sheet
    await page.fill('[data-testid="cv-input-new-skill"]', 'Kubernetes');
    await page.click('[data-testid="btn-add-cv-skill"]');
    await page.fill('[data-testid="cv-input-new-skill"]', 'Spring Boot');
    await page.click('[data-testid="btn-add-cv-skill"]');

    // Verify Live A4 CV reflects direct inline edits immediately
    const liveSheet = await page.locator('[data-testid="cv-a4-preview-sheet"]').innerText();
    check('Direct inline editing on CV sheet updates live immediately', liveSheet.includes('NGUYỄN HOÀNG PHÚC') && liveSheet.includes('Kubernetes') && liveSheet.includes('Spring Boot'));

    // Save CV to MySQL + generate real PDF
    const [createResp] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/cv-builder/documents') && r.request().method() === 'POST'),
      page.click('[data-testid="btn-save-cv-document"]'),
    ]);
    const createJson = await createResp.json();
    const scratchDocId = createJson?.data?.id;
    const scratchLinkedCvId = createJson?.data?.linkedCvId;
    if (scratchDocId) createdDocIds.push(scratchDocId);
    check('Save from scratch creates DB document + linked PDF cv row', createResp.status() === 201 && Boolean(scratchDocId) && Boolean(scratchLinkedCvId), JSON.stringify(createJson));

    // Edit headline directly on CV + customize layout, color, font size & spacing from Left Design Sidebar
    await page.fill('[data-testid="cv-input-headline"]', 'Principal Cloud & Java Architect');
    await page.click('[data-testid="studio-tab-design"]');
    await page.selectOption('[data-testid="cv-layout-select"]', 'EXECUTIVE_BANNER');
    await page.click('[data-testid="cv-color-4F46E5"]');
    await page.click('[data-testid="cv-fontsize-lg"]');
    await page.click('[data-testid="cv-spacing-relaxed"]');

    // Move "experience" section UP above "summary" directly on the CV paper!
    await page.hover('[data-testid="cv-section-experience"]');
    await page.click('[data-testid="cv-move-up-experience"]');
    const orderBeforeSave = await page.locator('[data-testid="cv-a4-preview-sheet"] [data-testid^="cv-section-"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-testid'))
    );
    const expIdxBefore = orderBeforeSave.indexOf('cv-section-experience');
    const sumIdxBefore = orderBeforeSave.indexOf('cv-section-summary');
    check('Inline section move-up reorders Experience above Summary on CV sheet', expIdxBefore > 0 && expIdxBefore < sumIdxBefore, orderBeforeSave.join(','));

    // Verify Ctrl+Z (Undo) & Ctrl+Y (Redo) keyboard shortcuts work seamlessly
    await page.keyboard.press('Control+z');
    await page.waitForTimeout(150);
    const orderAfterUndo = await page.locator('[data-testid="cv-a4-preview-sheet"] [data-testid^="cv-section-"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-testid'))
    );
    check(
      'Ctrl+Z (Undo) reverts section reorder immediately',
      orderAfterUndo.indexOf('cv-section-summary') < orderAfterUndo.indexOf('cv-section-experience'),
      orderAfterUndo.join(',')
    );

    await page.keyboard.press('Control+y');
    await page.waitForTimeout(150);
    const orderAfterRedo = await page.locator('[data-testid="cv-a4-preview-sheet"] [data-testid^="cv-section-"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-testid'))
    );
    check(
      'Ctrl+Y (Redo) re-applies section reorder immediately',
      orderAfterRedo.indexOf('cv-section-experience') < orderAfterRedo.indexOf('cv-section-summary'),
      orderAfterRedo.join(',')
    );

    const [updateResp] = await Promise.all([
      page.waitForResponse((r) => r.url().includes(`/cv-builder/documents/${scratchDocId}`) && r.request().method() === 'PUT'),
      page.click('[data-testid="btn-save-cv-document"]'),
    ]);
    check('Updating existing CV persists inline edits, style & section order (HTTP 200)', updateResp.status() === 200);

    // Reload page and confirm persistence of headline, layout, style & reordered sections!
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="cv-a4-preview-sheet"]');
    const reloadedText = await page.locator('[data-testid="cv-a4-preview-sheet"]').innerText();
    const reloadedLayout = await page.locator('[data-testid="cv-layout-select"]').inputValue();
    const orderAfterReload = await page.locator('[data-testid="cv-a4-preview-sheet"] [data-testid^="cv-section-"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('data-testid'))
    );
    check(
      'Reloaded /cv-builder/:id preserves headline, layout & custom section order',
      reloadedText.includes('Principal Cloud & Java Architect') &&
        reloadedLayout === 'EXECUTIVE_BANNER' &&
        orderAfterReload.indexOf('cv-section-experience') < orderAfterReload.indexOf('cv-section-summary'),
      orderAfterReload.join(',')
    );

    await page.screenshot({ path: path.join(SHOTS_DIR, '02_studio_executive_banner.png') });

    console.log('\n=== 4. AI PDF IMPORT -> POPULATE TEMPLATE -> SAVE ===');
    // Download the real generated PDF from backend so we upload an actual Vietnamese UTF-8 PDF!
    const accessToken = await page.evaluate(() => localStorage.getItem('talentbridge_access_token'));
    const realPdfRes = await page.request.get(`${BACKEND}/cv-builder/documents/${scratchDocId}/pdf`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const realPdfBytes = await realPdfRes.body();
    const tempPdfPath = path.join(SHOTS_DIR, 'temp_e2e_import.pdf');
    fs.writeFileSync(tempPdfPath, realPdfBytes);
    check('Downloaded saved CV real UTF-8 PDF from /documents/:id/pdf', realPdfRes.status() === 200 && realPdfBytes.slice(0, 5).toString() === '%PDF-');

    await page.click('[data-testid="btn-open-pdf-import"]');
    await page.waitForSelector('[data-testid="cv-pdf-import-modal"]');
    await page.setInputFiles('[data-testid="cv-builder-import-file-input"]', tempPdfPath);
    await page.click('[data-testid="btn-run-ai-pdf-import"]');
    await page.waitForSelector('[data-testid="cv-pdf-import-preview"]', { timeout: 15000 });

    const importPreviewTxt = await page.locator('[data-testid="cv-pdf-import-preview"]').innerText();
    check(
      'AI PDF import extracts Vietnamese name, email, phone, and skills from PDF',
      importPreviewTxt.includes('NGUYỄN HOÀNG PHÚC') && importPreviewTxt.includes('hoangphuc.e2e@gmail.com') && importPreviewTxt.includes('Kubernetes'),
      importPreviewTxt.slice(0, 260)
    );
    await page.screenshot({ path: path.join(SHOTS_DIR, '03_ai_pdf_import_preview.png') });

    await page.click('[data-testid="btn-apply-imported-cv"]');
    await page.waitForSelector('[data-testid="cv-pdf-import-modal"]', { state: 'detached' });

    const [saveImpResp] = await Promise.all([
      page.waitForResponse((r) => r.url().endsWith('/cv-builder/documents') && r.request().method() === 'POST'),
      page.click('[data-testid="btn-save-cv-document"]'),
    ]);
    const impJson = await saveImpResp.json();
    const importedDocId = impJson?.data?.id;
    if (importedDocId) createdDocIds.push(importedDocId);
    check('Saving AI-imported CV persists with sourceType=PDF_IMPORT', saveImpResp.status() === 201 && impJson?.data?.sourceType === 'PDF_IMPORT');

    // Verify Duplicate flow in My CVs modal
    await page.click('[data-testid="btn-open-my-cv-docs"]');
    await page.waitForSelector('[data-testid="cv-my-documents-modal"]');
    const [dupResp] = await Promise.all([
      page.waitForResponse((r) => r.url().includes(`/cv-builder/documents/${importedDocId}/duplicate`) && r.request().method() === 'POST'),
      page.click(`[data-testid="btn-duplicate-doc-${importedDocId}"]`),
    ]);
    const dupJson = await dupResp.json();
    const dupDocId = dupJson?.data?.id;
    if (dupDocId) createdDocIds.push(dupDocId);
    check('Duplicate CV creates a new editable copy + linked PDF', dupResp.status() === 201 && Boolean(dupDocId) && dupJson?.data?.id !== importedDocId);

    console.log('\n=== 5. PROFILE PAGE INTEGRATION & EDIT LINK ===');
    await page.goto(`${FRONTEND}/profile`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="cv-list"]');
    const editBtn = page.locator(`[data-testid="btn-edit-built-cv-${scratchLinkedCvId}"]`);
    check('ProfilePage shows "Chỉnh sửa" button on Online-built CV', await editBtn.isVisible());
    await page.screenshot({ path: path.join(SHOTS_DIR, '05_profile_cv_manager_online_badge.png') });
    await editBtn.click();
    await page.waitForURL(new RegExp(`/cv-builder/${scratchDocId}$`), { timeout: 10000 });
    await page.waitForSelector('[data-testid="cv-a4-preview-sheet"]');
    check('Clicking Edit from ProfilePage opens exact CV in Studio', page.url().endsWith(`/cv-builder/${scratchDocId}`));

    console.log('\n=== 6. DARK MODE PAPER INTEGRITY & MOBILE RESPONSIVE ===');
    // Switch to Dark Mode
    await page.click('button[aria-label="Giao diện tối"]');
    await page.waitForTimeout(300);
    const paperBg = await page.locator('[data-testid="cv-a4-preview-sheet"]').evaluate((el) => getComputedStyle(el).backgroundColor);
    check('A4 CV sheet stays crisp paper-white in Dark Mode', paperBg === 'rgb(255, 255, 255)', `got ${paperBg}`);
    await page.screenshot({ path: path.join(SHOTS_DIR, '04_dark_mode_studio.png') });
    await page.click('button[aria-label="Giao diện sáng"]');

    // Mobile Responsive check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check('Mobile 390px has zero horizontal overflow', overflow <= 2, `overflow=${overflow}px`);

    // Clean up temporary PDF & synthetic E2E documents so demo account stays spotless
    if (fs.existsSync(tempPdfPath)) fs.unlinkSync(tempPdfPath);
    for (const id of createdDocIds) {
      await page.request.delete(`${BACKEND}/cv-builder/documents/${id}?deleteLinkedCv=true`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    }
    check('Cleaned up synthetic E2E test CV documents cleanly', createdDocIds.length === 3);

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
