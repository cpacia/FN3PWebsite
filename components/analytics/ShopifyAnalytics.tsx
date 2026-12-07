import { ShopifyScripts } from "@shopify/hydrogen/react";
import { Suspense } from "react";
import { getShopAnalyticsIdentity } from "@/lib/shopify";
import { PageViewTracker } from "./trackers";

/**
 * Shopify analytics for the headless site, so visits here show up in the
 * store's Analytics (sessions, product views, conversion) the way the old theme
 * storefront's did.
 *
 * ShopifyScripts loads Shopify's consent and analytics scripts and creates the
 * analytics bus (window.Shopify.analytics). The trackers publish events to it;
 * Shopify's script delivers them once the Customer Privacy API allows analytics
 * for the visitor. Its visitor cookies are set through the same-origin
 * Storefront API proxy in proxy.ts.
 *
 * Attributed to the Headless sales channel, which issued our Storefront token.
 * That channel has no Hydrogen storefront ID; Hydrogen leaves the ID out of
 * Headless analytics, and an empty one keeps the Hydrogen-only PerfKit off.
 */
export async function ShopifyAnalytics() {
  const identity = await getShopAnalyticsIdentity();
  if (!identity) return null;

  return (
    <>
      <ShopifyScripts
        shop={{ ...identity, storefrontId: "" }}
        analytics={{ channel: "headless" }}
        i18n={{ country: "US", language: "EN", currency: "USD" }}
        // Shopify's agent tools for AI browsers; not something this site offers.
        webMcp={false}
      />
      {/* useSearchParams opts the tracker, not the page, out of static rendering. */}
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
    </>
  );
}
