package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionPlanRepository extends JpaRepository<SubscriptionPlan, Long> {

    List<SubscriptionPlan> findByIsActiveTrueOrderByTargetRoleAscSortOrderAsc();

    List<SubscriptionPlan> findByTargetRoleAndIsActiveTrueOrderBySortOrderAsc(String targetRole);

    Optional<SubscriptionPlan> findByCodeAndIsActiveTrue(String code);
}
