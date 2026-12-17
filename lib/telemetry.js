/**
 * Startup integration boundaries for feature flags, analytics, and error monitoring.
 * Replace no-op adapters with PostHog / GA4 / Sentry when production keys are configured.
 */
export const FEATURE_FLAGS = {
  enableWardrobeAiDetect: true,
  enableAiOutfitPlanner: true,
  enableCloudSync: false, // Requires backend auth + DB credentials
  enableLiveRetailerApi: false, // Requires retailer / affiliate API credentials
};

export function trackEvent(eventName, properties = {}) {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "development") {
    // Lightweight dev-only boundary hook; wire to analytics SDK in production
    void eventName;
    void properties;
  }
}

export function captureError(error, context = {}) {
  if (process.env.NODE_ENV === "development") {
    console.error("[StylePulse Error Boundary]", error?.message || error, context);
  }
}
