"use client";

import { AnalyticsEvent, type StorefrontAnalytics } from "@shopify/hydrogen";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/** The bus ShopifyScripts creates; null on the server or when Shopify is off. */
function getAnalytics(): StorefrontAnalytics | null {
  if (typeof window === "undefined") return null;
  return (window as { Shopify?: { analytics?: StorefrontAnalytics } }).Shopify?.analytics ?? null;
}

/** A page view on first load and on every client-side navigation. */
export function PageViewTracker() {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";

  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.PAGE_VIEWED);
  }, [pathname, search]);

  return null;
}

/** The product and variant a product page shows, as Shopify's product view event takes them. */
export interface ViewedProduct {
  id: string;
  title: string;
  variantId: string;
  variantTitle: string;
  /** Unit price in USD, e.g. "64.99". */
  price: string;
}

/** A product view, for Shopify's product reports. */
export function ProductViewTracker({ product }: { product: ViewedProduct }) {
  useEffect(() => {
    getAnalytics()?.publish(AnalyticsEvent.PRODUCT_VIEWED, {
      products: [
        {
          id: product.id,
          title: product.title,
          price: { amount: product.price, currencyCode: "USD" },
          vendor: "FN3P Golf",
          variantId: product.variantId,
          variantTitle: product.variantTitle,
          quantity: 1,
        },
      ],
    });
    // Once per product; variant picks on the page aren't new views.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  return null;
}
