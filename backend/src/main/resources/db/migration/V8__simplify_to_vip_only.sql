-- ============================================================================
-- V8: Simplify Subscription Tiers to Free + VIP only (disable PRO tier)
-- Keeps the pricing & showcase model clean and focused on VIP Partner & VIP Talent.
-- ============================================================================

-- 1. Deactivate PRO plans and mark VIP plans as highlighted/popular
UPDATE subscription_plans
SET is_active = FALSE, is_popular = FALSE
WHERE tier = 'PRO';

UPDATE subscription_plans
SET is_popular = TRUE
WHERE code IN ('EMPLOYER_VIP', 'CANDIDATE_VIP');

-- 2. Revert seeded PRO companies (MoMo id=5, Shopee Vietnam id=12) to FREE
UPDATE jobs j
JOIN companies c ON c.id = j.company_id
SET j.is_featured = FALSE, j.featured_until = NULL, j.priority_weight = 0
WHERE c.plan_tier = 'PRO';

UPDATE companies
SET plan_tier = 'FREE', featured_until = NULL, priority_weight = 0
WHERE plan_tier = 'PRO';

-- 3. Revert seeded PRO candidates to FREE
UPDATE candidate_profiles
SET plan_tier = 'FREE', featured_until = NULL, priority_weight = 0
WHERE plan_tier = 'PRO';

-- 4. Remove seeded PRO subscription records so billing history stays clean
DELETE FROM user_subscriptions
WHERE tier = 'PRO' AND transaction_ref LIKE 'TB-%SEED%';
