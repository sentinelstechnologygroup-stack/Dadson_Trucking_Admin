/**
 * Subscription Tiers Configuration
 * Centralized subscription tier definitions
 */

export const SUBSCRIPTION_TIERS = {
  starter: {
    name: "Starter",
    price_monthly: 499,
    price_annual: 4990,
    max_drivers: 5,
    max_loads_per_month: 100,
    features: {
      core_dispatch: true,
      basic_documents: true,
      basic_analytics: false,
      reporting: false,
      api_access: false,
      priority_support: false,
    },
  },
  growth: {
    name: "Growth",
    price_monthly: 999,
    price_annual: 9990,
    max_drivers: 50,
    max_loads_per_month: 1000,
    features: {
      core_dispatch: true,
      basic_documents: true,
      document_intelligence: true,
      route_intelligence: true,
      basic_analytics: true,
      reporting: true,
      api_access: false,
      priority_support: true,
    },
  },
  enterprise: {
    name: "Enterprise",
    price_monthly: 2499,
    price_annual: 24990,
    max_drivers: null,
    max_loads_per_month: null,
    features: {
      core_dispatch: true,
      basic_documents: true,
      document_intelligence: true,
      route_intelligence: true,
      basic_analytics: true,
      reporting: true,
      advanced_analytics: true,
      api_access: true,
      priority_support: true,
      sis_reporting: true,
    },
  },
};

export function hasFeature(tier, featureKey) {
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  if (!tierConfig) return false;
  return tierConfig.features[featureKey] === true;
}

export function getTierConfig(tier) {
  return SUBSCRIPTION_TIERS[tier] || null;
}

export function canAddDriver(tier, currentCount) {
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  if (!tierConfig) return false;
  if (tierConfig.max_drivers === null) return true;
  return currentCount < tierConfig.max_drivers;
}

export function canCreateLoad(tier, currentMonthCount) {
  const tierConfig = SUBSCRIPTION_TIERS[tier];
  if (!tierConfig) return false;
  if (tierConfig.max_loads_per_month === null) return true;
  return currentMonthCount < tierConfig.max_loads_per_month;
}

export function getAvailableTiers() {
  return Object.keys(SUBSCRIPTION_TIERS);
}