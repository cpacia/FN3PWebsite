"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ProductCard as ProductCardData } from "@/lib/shopify";

type Tab = { key: string; label: string; products: ProductCardData[]; link: { href: string; label: string } };

/**
 * The current drop, with a second tab for marked-down gear when anything is on
 * sale. Tabs rather than a rotating carousel: the grid never moves out from
 * under someone reading it, and the "Garage Sale" label says there's a sale
 * without anyone having to wait for a slide. The sale tab wears the cards'
 * orange "Sale" colour, with a pulsing dot until it's first opened. With one non-empty shelf there
 * are no tabs at all, so outside a sale the section is just the drop.
 *
 * A horizontal scroller on mobile and a grid from `sm` up — the rail must
 * scroll inside itself, never take the page sideways with it. Renders nothing
 * when both shelves are empty, rather than showing an empty shelf.
 */
export function DropRail({
  drop,
  sale,
}: {
  drop: { title: string; products: ProductCardData[] };
  sale: ProductCardData[];
}) {
  const tabs = (
    [
      {
        key: "drop",
        label: drop.title || "New arrivals",
        products: drop.products,
        link: { href: "/shop/drop", label: "Shop all →" },
      },
      {
        key: "sale",
        label: "Garage Sale",
        products: sale,
        link: { href: "/shop/sale", label: "Shop the sale →" },
      },
    ] satisfies Tab[]
  ).filter((t) => t.products.length > 0);

  const [activeKey, setActiveKey] = useState("drop");
  const [sawSale, setSawSale] = useState(false);
  const select = (key: string) => {
    setActiveKey(key);
    if (key === "sale") setSawSale(true);
  };
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  if (tabs.length === 0) return null;
  const active = tabs.find((t) => t.key === activeKey) ?? tabs[0];

  // Arrow keys move between tabs, as the ARIA tabs pattern expects.
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (i + step + tabs.length) % tabs.length;
    select(tabs[next].key);
    buttons.current[next]?.focus();
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
      <SectionHeading eyebrow="New gear" title="The Drop" link={active.link}>
        {tabs.length > 1 && (
          <div role="tablist" aria-label="The Drop" className="mt-5 flex flex-wrap gap-2">
            {tabs.map((t, i) => {
              const on = t.key === active.key;
              return (
                <button
                  key={t.key}
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  id={`drop-tab-${t.key}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls={`drop-panel-${t.key}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(t.key)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className={`relative cursor-pointer rounded-full border-2 border-fn-ink px-4 py-1.5 font-display text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                    t.key === "sale"
                      ? on
                        ? "bg-fn-ink text-fn-marg"
                        : "bg-fn-marg text-fn-ink hover:brightness-95"
                      : on
                        ? "bg-fn-ink text-fn-paper"
                        : "text-fn-ink hover:bg-fn-ink/5"
                  }`}
                >
                  {t.label}
                  {t.key === "sale" && !sawSale && (
                    // A beacon on the sale tab until it's been opened once.
                    <span aria-hidden className="absolute -right-1 -top-1 flex size-3">
                      <span className="absolute inset-0 rounded-full bg-fn-ink/60 motion-safe:animate-ping" />
                      <span className="relative size-3 rounded-full border-2 border-fn-paper bg-fn-ink" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </SectionHeading>
      {tabs.map((t) => (
        <div
          key={t.key}
          id={`drop-panel-${t.key}`}
          role={tabs.length > 1 ? "tabpanel" : undefined}
          aria-labelledby={tabs.length > 1 ? `drop-tab-${t.key}` : undefined}
          hidden={t.key !== active.key}
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 lg:grid-cols-4"
        >
          {t.products.map((p) => (
            <div key={p.handle} className="w-[68vw] shrink-0 snap-start sm:w-auto">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
