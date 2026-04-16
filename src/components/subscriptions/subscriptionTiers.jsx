/**
 * SaaS Subscription Tier Definitions
 * Defines features and limits for each subscription level
 */

export const SUBSCRIPTION_TIERS = {
  starter: {
    id: "starter",
    name: "Starter Fleet",
    description: "Essential fleet management",
    monthly_price: 99,
    annual_price: 990,
    features: {
      max_drivers: 5,
      max_loads_per_month: 100,
      analytics_enabled: false,
      reporting_enabled: false,
      api_access: false,
      priority_support: false,
      custom_branding: false,
      sso: false,
    },
    feature_list: [
      "Up to 5 drivers",
      "100 loads per month",
      "Basic load management",
      "Document uploads",
      "Driver profiles",
      "Email support",
    ],
  },

  growth: {
    id: "growth",
    name: "Growth Fleet",
    description: "Advanced operations & analytics",
    monthly_price: 299,
    annual_price: 2990,
    features: {
      max_drivers: 25,
      max_loads_per_month: 1000,
      analytics_enabled: true,
      reporting_enabled: true,
      api_access: false,
      priority_support: true,
      custom_branding: false,
      sso: false,
    },
    feature_list: [
      "Up to 25 drivers",
      "1,000 loads per month",
      "Full load management",
      "Analytics dashboard",
      "Advanced reporting",
      "Settlement tracking",
      "Issue management",
      "Priority email support",
      "Compliance tracking",
    ],
  },

  enterprise: {
    id: "enterprise",
    name: "Enterprise Fleet",
    description: "Full-featured platform with integrations",
    monthly_price: null,
    annual_price: null,
    custom_pricing: true,
    features: {
      max_drivers: null,
      max_loads_per_month: null,
      analytics_enabled: true,
      reporting_enabled: true,
      api_access: true,
      priority_support: true,
      custom_branding: true,
      sso: true,
    },
    feature_list: [
      "Unlimited drivers",
      "Unlimited loads",
      "Full analytics suite",
      "Advanced reporting",
      "Custom reports",
      "API access",
      "Webhooks",
      "Custom integrations",
      "Single sign-on (SSO)",
      "Custom branding",
      "Dedicated support",
      "SLA guarantee",
      "On-premise deployment",
    ],
  },
};

/**
 * Get tier configuration by ID
 */
export function getTierConfig(tierId) {
  return SUBSCRIPTION_TIERS[tierId] || null;
}

/**
 * Check if tier has a specific feature
 */
export function hasTierFeature(tierId, featureName) {
  const tier = SUBSCRIPTION_TIERS[tierId];
  if (!tier) return false;
  return tier.features[featureName] === true;
}

/**
 * Get tier limit value
 */
export function getTierLimit(tierId, limitName) {
  const tier = SUBSCRIPTION_TIERS[tierId];
  if (!tier) return null;
  return tier.features[limitName] || null;
}

/**
 * Check if company within limits
 */
export function isWithinLimits(tierId, metricName, currentValue) {
  const limit = getTierLimit(tierId, `max_${metricName}`);
  if (limit === null) return true; // Unlimited
  return currentValue <= limit;
}

/**
 * Get tier pricing
 */
export function getTierPricing(tierId, billingCycle = "monthly") {
  const tier = SUBSCRIPTION_TIERS[tierId];
  if (!tier) return null;
  
  if (tier.custom_pricing) {
    return { price: "Custom", display: "Contact sales" };
  }
  
  const price = billingCycle === "monthly" ? tier.monthly_price : tier.annual_price;
  const perMonth = billingCycle === "annual" ? (price / 12).toFixed(0) : price;
  
  return {
    price,
    perMonth: billingCycle === "annual" ? perMonth : null,
    display: billingCycle === "annual" 
      ? `$${price}/year ($${perMonth}/mo)` 
      : `$${price}/month`,
  };
}

/**
 * Get all tiers sorted by feature count
 */
export function getAllTiers() {
  return Object.values(SUBSCRIPTION_TIERS);
}

/**
 * Calculate savings for annual billing
 */
export function getAnnualSavings(tierId) {
  const tier = SUBSCRIPTION_TIERS[tierId];
  if (!tier || tier.custom_pricing) return null;
  
  const monthlyTotal = tier.monthly_price * 12;
  const annualPrice = tier.annual_price;
  const savings = monthlyTotal - annualPrice;
  const percent = Math.round((savings / monthlyTotal) * 100);
  
  return { amount: savings, percent };
}