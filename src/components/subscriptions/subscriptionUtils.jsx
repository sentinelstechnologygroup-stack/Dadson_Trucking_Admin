/**
 * Subscription utility functions for permission checking
 * Determines access based on subscription tier and usage
 */

import { getTierLimit, hasTierFeature } from "./subscriptionTiers";

/**
 * Check if user can access a feature based on subscription
 */
export function canAccessFeature(subscription, featureName) {
  if (!subscription) return false;
  
  // Active subscription check
  if (subscription.status !== "active" && subscription.status !== "trial") {
    return false;
  }

  // Check feature availability
  if (featureName === "analytics") {
    return subscription.analytics_enabled === true;
  } else if (featureName === "reporting") {
    return subscription.reporting_enabled === true;
  } else if (featureName === "api") {
    return subscription.api_access === true;
  } else if (featureName === "priority_support") {
    return subscription.priority_support === true;
  }

  return false;
}

/**
 * Check if within subscription limits
 */
export function canCreateResource(subscription, resourceType, currentCount) {
  if (!subscription || subscription.status !== "active") {
    return false;
  }

  const limits = {
    driver: subscription.max_drivers,
    load: null, // Tracked differently (per month)
  };

  const limit = limits[resourceType];
  if (limit === null) return true; // No limit
  
  return currentCount < limit;
}

/**
 * Get subscription status label
 */
export function getSubscriptionStatusLabel(status) {
  const labels = {
    active: "Active",
    trial: "Trial",
    paused: "Paused",
    cancelled: "Cancelled",
  };
  return labels[status] || status;
}

/**
 * Get days until renewal
 */
export function getDaysUntilRenewal(renewalDate) {
  const today = new Date();
  const renewal = new Date(renewalDate);
  const diffMs = renewal - today;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Check if subscription expiring soon (within 7 days)
 */
export function isExpiringsoon(renewalDate) {
  return getDaysUntilRenewal(renewalDate) <= 7 && getDaysUntilRenewal(renewalDate) > 0;
}

/**
 * Check if subscription expired
 */
export function isExpired(renewalDate) {
  return getDaysUntilRenewal(renewalDate) <= 0;
}