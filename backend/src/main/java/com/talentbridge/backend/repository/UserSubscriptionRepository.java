package com.talentbridge.backend.repository;

import com.talentbridge.backend.entity.UserSubscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface UserSubscriptionRepository extends JpaRepository<UserSubscription, Long> {

    List<UserSubscription> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<UserSubscription> findByCompanyIdOrderByCreatedAtDesc(Long companyId);

    List<UserSubscription> findByUserIdAndTargetRoleAndStatusOrderByCreatedAtDesc(Long userId, String targetRole, String status);

    List<UserSubscription> findByCompanyIdAndStatusOrderByCreatedAtDesc(Long companyId, String status);

    List<UserSubscription> findByStatusAndEndsAtBefore(String status, LocalDateTime cutoff);
}
