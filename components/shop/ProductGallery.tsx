"use client";

import Image from "next/image";
import { useRef, useState } from "react";

/**
 * Product photos. On phones, a swipeable strip with a position indicator; from
 * `lg` up, every photo laid out in a column beside the sticky buy box, which
 * is how you look at a garment front and back without clicking through
 * thumbnails. Photos are multiplied onto the panel, like the cards. On desktop,
 * hovering a photo magnifies it around the cursor.
 */
export function ProductGallery({
  images,
  title,
}: {
  images: { url: string; alt: string }[];
  title: string;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-4/5 items-center justify-center rounded-3xl bg-fn-panel font-display text-xl font-bold uppercase tracking-widest text-fn-ink/30">
        FN3P
      </div>
    );
  }

  const onScroll = () => {
    const el = strip.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <>
      {/* Phones and tablets */}
      <div className="relative lg:hidden">
        <div
          ref={strip}
          onScroll={onScroll}
          className="-mx-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:mx-0 [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, i) => (
            <div
              key={img.url}
              className="relative aspect-4/5 w-full shrink-0 snap-center bg-fn-panel sm:rounded-3xl"
            >
              <Image
                src={img.url}
                alt={img.alt || `${title}, photo ${i + 1}`}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-contain p-[8%] mix-blend-multiply"
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-4 flex justify-center gap-2" aria-hidden>
            {images.map((img, i) => (
              <span
                key={img.url}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-fn-ink" : "w-1.5 bg-fn-ink/25"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className={`hidden gap-4 lg:grid ${images.length > 1 ? "grid-cols-2" : ""}`}>
        {images.map((img, i) => (
          <div
            key={img.url}
            className={`relative aspect-4/5 overflow-hidden rounded-3xl bg-fn-panel ${
              // An odd count leads with one big photo, so the column ends square.
              images.length > 1 && images.length % 2 === 1 && i === 0 ? "col-span-2" : ""
            }`}
          >
            <ZoomImage
              src={img.url}
              alt={img.alt || `${title}, photo ${i + 1}`}
              priority={i === 0}
              sizes={images.length > 1 && !(images.length % 2 === 1 && i === 0) ? "30vw" : "60vw"}
            />
          </div>
        ))}
      </div>
    </>
  );
}

const ZOOM = 2.5;

/**
 * A photo that magnifies under the mouse. The tile keeps its normal-size
 * image; the first hover mounts a copy requested at the zoomed width, so the
 * magnified view is sharp without making every visitor download it up front.
 * The cursor position is written straight to CSS variables rather than state,
 * so tracking the mouse doesn't re-render.
 */
function ZoomImage({
  src,
  alt,
  priority,
  sizes,
}: {
  src: string;
  alt: string;
  priority: boolean;
  sizes: string;
}) {
  const tile = useRef<HTMLDivElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [sharp, setSharp] = useState(false);

  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tile.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const zoomSizes = sizes.replace(/(\d+)vw/, (_, n) => `${Math.min(Number(n) * ZOOM, 200)}vw`);
  const imageClass = "object-contain p-[8%] mix-blend-multiply";

  return (
    <div
      ref={tile}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        track(e);
        setWanted(true);
        setZoomed(true);
      }}
      onPointerMove={(e) => e.pointerType === "mouse" && track(e)}
      onPointerLeave={() => setZoomed(false)}
      className="absolute inset-0 cursor-zoom-in"
    >
      <div
        className="absolute inset-0 bg-fn-panel transition-transform duration-200 ease-out"
        style={{
          transformOrigin: "var(--zx, 50%) var(--zy, 50%)",
          transform: zoomed ? `scale(${ZOOM})` : "scale(1)",
        }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className={`${imageClass} ${zoomed && sharp ? "opacity-0" : ""}`}
        />
        {wanted && (
          <Image
            src={src}
            alt=""
            aria-hidden
            fill
            sizes={zoomSizes}
            onLoad={() => setSharp(true)}
            className={`${imageClass} ${zoomed && sharp ? "" : "opacity-0"}`}
          />
        )}
      </div>
    </div>
  );
}
