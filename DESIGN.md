# TalentBridge Design System (`DESIGN.md`)

> Single source of truth for TalentBridge's visual direction, accessibility floor, and usability principles.

## Aesthetic Direction
- **Identity:** Editorial Vietnamese Recruitment Studio — warm cotton paper in Light Mode, architectural warm graphite in Dark Mode, anchored by deep forest emerald and restrained burnished brass for VIP metadata.
- **Anti-Patterns (Forbidden):** Cool blue-slate shells (`#F6F8FB`, `#090E1A`), purple/violet SaaS gradients, ambient `blur-3xl` glow orbs, decorative `Sparkles` icons, `hover:scale-*` bounces, one-sided colored accent borders (`side-tab`), `font-black`/`font-extrabold` shouting, and blocking `window.confirm()` dialogs.

## Color Tokens (WCAG AA ≥ 4.5:1 Guaranteed)
- **Surfaces (Light):** Canvas `#F6F5F0` (`slate-50`), Card `#FFFFFF`, Raised `#EFECE5` (`slate-100`), Hairline `#E3DFD6` (`slate-200`).
- **Surfaces (Dark):** Canvas `#151513` (`slate-950`), Card `#1C1B19` (`slate-900`), Raised `#262522` (`slate-800`).
- **Text (Light):** Primary `#1C1917`, Secondary `#57534E`, Muted `#645E57` (≥ 5.4:1 on `#EFECE5` and `#F6F5F0`), Subtle `#6E6861` (≥ 4.7:1).
- **Text (Dark):** Primary `#F2EFE9`, Secondary `#A8A29E`, Muted `#A39D94` (≥ 5.6:1 on `#262522`).
- **Primary Brand Accent:** Deep Forest Emerald `#15614B` (`emerald-600`, 7.39:1 contrast with white text), Hover `#104C3B` (`emerald-700`). Dark mode primary CTA uses warm ivory `#F2EFE9` with `#151513` ink.
- **VIP Metadata Accent:** Burnished Brass `#825914` (`amber-600`, 6.20:1 with white text), Soft Fill `#FBF7EE` (`amber-50`), Ink `#5D4013` (`amber-800`).
- **Print / CV A4 Exception (`M-UX-05`):** `.cv-paper-light` intentionally stays crisp `#FFFFFF` paper with dark `#1C1917` ink even in Dark Mode so exported PDFs match the live preview 1:1.

## Typography
- **Editorial Display:** `Newsreader` (`font-editorial`, weight 400–500, tracking `-0.025em`) for hero & page headlines.
- **UI & Body:** `Be Vietnam Pro` (weights 400 regular, 500 medium, 600 semibold max — never 800/900).
- **Tabular / Code:** `JetBrains Mono` (`tabular-nums`) for salaries, percentages, IDs, and KPI counters.
- **Scale Floor:** Minimum `12px` for functional UI copy; minimum `16px` (`text-base sm:text-sm`) for mobile form inputs to prevent iOS Safari auto-zoom.

## Usability & Accessibility Non-Negotiables
1. **Usability First:** Clarity, discoverability, and honest system status always override ultra-minimalism.
2. **Keyboard & Focus:** Skip-to-content link, visible `:focus-visible` ring, `Escape` closes every modal/popover, `<Modal>` traps and restores focus, `<ConfirmDialog>` replaces all native `window.confirm()`.
3. **Motion:** Respect `@media (prefers-reduced-motion: reduce)` globally; zero decorative continuous `animate-pulse`/`animate-ping` on static icons or badges.
4. **Touch Ergonomics:** Interactive targets ≥ 28px–36px (`min-w-[28px] min-h-[28px]`), no hover-only required actions on touch devices.
5. **Canonical 5-Stage Pipeline Vocabulary (VI / EN):**
   1. `APPLIED`: Đã nộp / Applied
   2. `SCREENING`: Sàng lọc / Screening
   3. `INTERVIEW`: Phỏng vấn / Interview
   4. `OFFERED`: Đề nghị (Offer) / Offered
   5. `HIRED`: Đã tuyển / Hired
   - Closed/Declined (`REJECTED`): Chưa phù hợp / Not selected
   - Withdrawn (`WITHDRAWN`): Đã rút đơn / Withdrawn
