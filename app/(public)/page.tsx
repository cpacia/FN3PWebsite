import { CategoryTiles } from "@/components/home/CategoryTiles";
import { DropRail } from "@/components/home/DropRail";
import { Hero } from "@/components/home/Hero";
import { MoreGolf } from "@/components/home/MoreGolf";
import { PhoenixFeature } from "@/components/home/PhoenixFeature";
import { Sponsors } from "@/components/home/Sponsors";
import { TheTurnRail } from "@/components/home/TheTurnRail";
import { TourBand } from "@/components/home/TourBand";
import { TourGoods } from "@/components/home/TourGoods";
import { PLACEHOLDER_DROP, PLACEHOLDER_TOUR_GOODS } from "@/lib/fixtures/products";
import { daysUntilTrip, PHOENIX_TRIP } from "@/lib/phoenix";
import { getSeasonMode } from "@/lib/season";
import { defaultSeason, getGolfCalendar, nextUp, TOUR_MEMBERSHIP, TOUR_MEMBERSHIP_PRODUCT } from "@/lib/golf";
import { getMembershipType, listPosts } from "@/lib/providers/front9";
import { getDrop, getProductsByHandle, getSaleProducts, isShopifyConfigured } from "@/lib/shopify";

/**
 * Rendered on request, not at build: a build that can't reach Front9 would
 * otherwise bake in an empty schedule and serve it until the page next
 * revalidated. The fetches keep their own 5-minute cache, so this doesn't call
 * the APIs on every visit.
 */
export const revalidate = 0;

/** The three non-apparel SKUs the store sells as products. */
const TOUR_GOODS_HANDLES = [TOUR_MEMBERSHIP_PRODUCT, "fn3p-ghin-club", PHOENIX_TRIP.productHandle];

export default async function HomePage() {
  const mode = getSeasonMode();

  const [liveDrop, liveSale, calendar, turn, liveTourGoods, membership] =
    await Promise.all([
      getDrop(8),
      getSaleProducts(8),
      getGolfCalendar(),
      listPosts({ limit: 3 }),
      getProductsByHandle(TOUR_GOODS_HANDLES),
      getMembershipType(TOUR_MEMBERSHIP),
    ]);

  // Placeholders only stand in when Shopify isn't configured at all (local dev
  // without a token). Once it is, an empty or failed read renders nothing
  // rather than stale products with dead image links.
  const shopify = isShopifyConfigured();
  const drop = shopify ? liveDrop : { title: "2027 Collection", products: PLACEHOLDER_DROP };
  const sale = shopify ? liveSale : [];
  const tourGoods = shopify ? liveTourGoods : PLACEHOLDER_TOUR_GOODS;

  // The band shows the whole tour season, not just what's left of it — in the
  // offseason that's last summer's schedule, which still reads as the tour.
  const season = defaultSeason(calendar.tour);
  const schedule = calendar.tour.filter((e) => e.date.startsWith(String(season)));
  const nextEvent = nextUp(calendar.tour);

  return (
    <>
      <Hero mode={mode} nextEvent={nextEvent} />

      {/*
       * Section order follows the season: in tour mode the band sits directly
       * under the hero, in the offseason the drop does. Everything below is
       * shared, so this is a swap of two blocks rather than two pages.
       */}
      {mode === "tour" ? (
        <>
          <TourBand
            nextEvent={nextEvent}
            schedule={schedule}
            season={season}
          />
          <DropRail drop={drop} sale={sale} />
        </>
      ) : (
        <>
          <DropRail drop={drop} sale={sale} />
          <TourBand
            nextEvent={nextEvent}
            schedule={schedule}
            season={season}
          />
        </>
      )}

      <MoreGolf calendar={calendar} />
      <PhoenixFeature daysOut={daysUntilTrip()} />
      <CategoryTiles />
      <TheTurnRail posts={turn.posts} />
      <TourGoods products={tourGoods} membership={membership} />
      <Sponsors />
    </>
  );
}
