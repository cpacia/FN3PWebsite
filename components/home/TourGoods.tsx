import { RegistrationFailed } from "@/components/golf/RegisterButton";
import { TourMembershipButton } from "@/components/golf/TourMembershipButton";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatCents, TOUR_MEMBERSHIP_PRODUCT } from "@/lib/golf";
import { productHref } from "@/lib/links";
import { PHOENIX_TRIP } from "@/lib/phoenix";
import type { MembershipType } from "@/lib/providers/types";
import type { ProductCard as ProductCardData } from "@/lib/shopify";

/**
 * Tour entry, the GHIN club and the Phoenix trip — the three non-apparel SKUs
 * the store sells as products.
 *
 * Deliberately *not* rendered with ProductCard. Their "product images" are logo
 * artwork rather than garments (the GHIN club has no image at all), so a photo
 * tile reads as a mistake. These are signups, so they take the data register:
 * ink on white, the price set large and tabular, and a plain CTA.
 *
 * Tour entry is sold as Front9 memberships: one card per plan, at Front9's name
 * and price, checking out through Front9. They replace the Shopify tour product,
 * which only shows when Front9 lists no plans.
 */
const BLURBS: Record<string, string> = {
  "fn3p-golf-tour":
    "One entry, any stop on the schedule. Handicapped, so anyone can win.",
  "fn3p-ghin-club":
    "An official GHIN handicap through FN3P. Required to play the tour.",
  "fn3p-wmo-trip":
    "Six days in Scottsdale. Three courses, a Sunday skybox, payment plan available.",
};

/** What every membership includes. Front9 plans carry no description of their own. */
const MEMBER_PERKS = ["Discounted entry fees", "Free shipping on store purchases"];

/** The perks to list for a plan; the GHIN one is told apart by its name. */
function membershipPerks(m: MembershipType): string[] {
  return /\bghin\b/i.test(m.name) ? [...MEMBER_PERKS, "Official GHIN handicap"] : MEMBER_PERKS;
}

export function TourGoods({
  products,
  memberships,
}: {
  products: ProductCardData[];
  /** The membership plans on sale in Front9. */
  memberships: MembershipType[];
}) {
  const goods =
    memberships.length > 0 ? products.filter((p) => p.handle !== TOUR_MEMBERSHIP_PRODUCT) : products;
  const count = memberships.length + goods.length;
  if (count === 0) return null;

  return (
    <section className="border-t border-fn-line bg-white">
      <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <SectionHeading eyebrow="Sign up" title="Get In" />
        <div className={`grid gap-6 ${count === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3"}`}>
          {memberships.map((m) => (
            <div
              key={m.id}
              className="group relative flex flex-col justify-between border-2 border-fn-ink bg-fn-paper p-7 transition-colors hover:bg-fn-accent-light"
            >
              <div>
                <h3 className="font-display text-2xl font-extrabold uppercase leading-tight text-fn-ink">
                  {m.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-fn-ink-soft">
                  {BLURBS[TOUR_MEMBERSHIP_PRODUCT]}
                </p>
                <ul className="mt-4 space-y-1.5 text-sm font-medium text-fn-ink">
                  {membershipPerks(m).map((perk) => (
                    <li key={perk} className="flex gap-2">
                      <span aria-hidden className="text-fn-accent-deep">
                        ✦
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 flex items-baseline justify-between border-t border-fn-line pt-5">
                <span className="tabular font-display text-2xl font-black text-fn-ink">
                  {m.priceCents != null && formatCents(m.priceCents)}
                </span>
                {/* Stretched over the card, so the whole tile is the button. */}
                <TourMembershipButton
                  plan={m}
                  back="/"
                  unstyled
                  className="font-display text-xs font-bold uppercase tracking-[0.14em] text-fn-accent-deep underline underline-offset-4 after:absolute after:inset-0"
                >
                  Sign up →
                </TourMembershipButton>
              </div>
            </div>
          ))}
          {goods.map((p) => (
            <a
              key={p.handle}
              // The trip has its own page; the rest open their product page.
              href={p.handle === PHOENIX_TRIP.productHandle ? "/phoenix-open" : productHref(p.handle)}
              className="group flex flex-col justify-between border-2 border-fn-ink bg-fn-paper p-7 transition-colors hover:bg-fn-accent-light"
            >
              <div>
                <h3 className="font-display text-2xl font-extrabold uppercase leading-tight text-fn-ink">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-fn-ink-soft">
                  {BLURBS[p.handle] ?? ""}
                </p>
              </div>
              <div className="mt-8 flex items-baseline justify-between border-t border-fn-line pt-5">
                <span className="tabular font-display text-2xl font-black text-fn-ink">
                  {p.price}
                </span>
                <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-fn-accent-deep underline underline-offset-4">
                  {p.availableForSale ? "Sign up →" : "Sold out"}
                </span>
              </div>
            </a>
          ))}
        </div>
        <RegistrationFailed message="Checkout couldn't be started. Please try again, or reach out and we'll get you signed up." />
      </div>
    </section>
  );
}
