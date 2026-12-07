import {
  createShopifyRequestContext,
  createStorefrontClient,
  defineShopifyI18n,
  defineShopifyRouteTemplates,
  handleShopifyRoutes,
} from "@shopify/hydrogen";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Shopify's routes on our own origin, answered before Next routes the request.
 *
 * Shopify analytics (components/analytics/ShopifyAnalytics) needs this: its
 * consent and visitor-tracking calls go to the Storefront API through this
 * origin (/__shopify/*, /api/<version>/graphql.json), which is how the
 * visitor's session cookies get set on fn3pgolf.com. Without it Shopify can't
 * tie page views into sessions.
 *
 * handleShopifyRoutes also answers the other Shopify paths that can land here
 * (/checkout, /cart/<variant>:<qty> permalinks, /admin). It returns null for
 * everything else, which passes through to the app untouched. Our own server
 * code still talks to Shopify directly (lib/shopify.ts); nothing here changes
 * how pages render or cache.
 */

const i18n = defineShopifyI18n({ defaultLocale: { language: "EN", country: "US" } });

// Product pages live at Shopify's standard /products/<handle>, and the site has
// no other Shopify-shaped routes, so there is nothing to remap.
const routeTemplates = defineShopifyRouteTemplates({});

const STORE_DOMAIN = (process.env.SHOPIFY_STORE_DOMAIN ?? "").trim();
const STOREFRONT_TOKEN = (process.env.SHOPIFY_STOREFRONT_TOKEN ?? "").trim();
const API_VERSION = (process.env.SHOPIFY_API_VERSION ?? "").trim() || undefined;

export function proxy(request: NextRequest) {
  if (!STORE_DOMAIN) return NextResponse.next();

  const requestContext = createShopifyRequestContext({ request, i18n });
  const storefrontClient = createStorefrontClient({
    type: "public",
    requestContext,
    config: {
      storeDomain: STORE_DOMAIN,
      // The Headless channel's public token, which Shopify issues for browser use.
      publicStorefrontToken: STOREFRONT_TOKEN || undefined,
      apiVersion: API_VERSION,
    },
  });

  const shopifyRoute = handleShopifyRoutes({
    request,
    requestContext,
    storefrontClient,
    routeTemplates,
    handlers: [],
  });
  if (shopifyRoute) return shopifyRoute;

  return NextResponse.next();
}

export const config = {
  // Everything but Next's own static assets.
  matcher: ["/((?!_next/static|_next/image|_next/data|favicon.ico).*)"],
};
