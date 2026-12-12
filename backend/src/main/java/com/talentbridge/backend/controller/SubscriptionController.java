package com.talentbridge.backend.controller;

import com.talentbridge.backend.common.ApiResponse;
import com.talentbridge.backend.dto.SubscriptionDtos.*;
import com.talentbridge.backend.security.UserPrincipal;
import com.talentbridge.backend.service.SubscriptionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subscriptions")
@RequiredArgsConstructor
@Tag(name = "Subscriptions & VIP/Pro Plans", description = "Employer & Candidate VIP/Pro packages, checkout and Spotlight job boosting")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/plans")
    @Operation(summary = "List public VIP/Pro subscription plans (optionally filtered by RECRUITER or CANDIDATE)")
    public ResponseEntity<ApiResponse<List<PlanDto>>> listPlans(
            @RequestParam(required = false) String role
    ) {
        return ResponseEntity.ok(ApiResponse.ok(subscriptionService.listPlans(role)));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'RECRUITER')")
    @Operation(summary = "Get active subscription status, quota usage and payment history for the signed-in user")
    public ResponseEntity<ApiResponse<MySubscriptionStatusDto>> getMyStatus(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        boolean isRecruiter = hasRole(authentication, "ROLE_RECRUITER");
        return ResponseEntity.ok(ApiResponse.ok(subscriptionService.getMyStatus(principal.getId(), isRecruiter)));
    }

    @PostMapping("/checkout")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'RECRUITER')")
    @Operation(summary = "Subscribe / upgrade to a VIP or Pro plan and activate priority spotlight immediately")
    public ResponseEntity<ApiResponse<CheckoutResponseDto>> checkout(
            @Valid @RequestBody CheckoutRequestDto request,
            Authentication authentication
    ) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        boolean isRecruiter = hasRole(authentication, "ROLE_RECRUITER");
        CheckoutResponseDto res = subscriptionService.checkout(principal.getId(), isRecruiter, request);
        return ResponseEntity.ok(ApiResponse.ok(res.getMessage(), res));
    }

    @PostMapping("/cancel")
    @PreAuthorize("hasAnyRole('CANDIDATE', 'RECRUITER')")
    @Operation(summary = "Cancel active paid plan and revert to Free tier")
    public ResponseEntity<ApiResponse<MySubscriptionStatusDto>> cancel(Authentication authentication) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        boolean isRecruiter = hasRole(authentication, "ROLE_RECRUITER");
        MySubscriptionStatusDto res = subscriptionService.cancelActivePlan(principal.getId(), isRecruiter);
        return ResponseEntity.ok(ApiResponse.ok("Đã hủy gói trả phí và trở về gói Miễn phí.", res));
    }

    @PostMapping("/jobs/{jobId}/feature")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Toggle Spotlight Featured status on a published job within company plan quota")
    public ResponseEntity<ApiResponse<ToggleJobFeatureResponseDto>> toggleJobFeature(
            @PathVariable Long jobId,
            @Valid @RequestBody ToggleJobFeatureRequestDto request,
            Authentication authentication
    ) {
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        ToggleJobFeatureResponseDto res = subscriptionService.toggleJobFeature(
                principal.getId(), jobId, Boolean.TRUE.equals(request.getFeatured()));
        return ResponseEntity.ok(ApiResponse.ok(res.getMessage(), res));
    }

    private static boolean hasRole(Authentication auth, String role) {
        return auth.getAuthorities().stream().anyMatch(a -> role.equals(a.getAuthority()));
    }
}
