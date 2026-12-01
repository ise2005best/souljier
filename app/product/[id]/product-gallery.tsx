/* eslint-disable @next/next/no-img-element -- images come straight from Shopify's CDN; next/image optimisation timed out on the large source PNGs */
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/app/lib/shopify-queries/get-product";
import { shopifyImage, shopifySrcSet } from "@/app/lib/shopify-image";

// Media in Shopify is ordered product, model, product, model…
// Model shots (odd slots, portrait) fill the frame; everything else is shown whole on white
// so flat-lays and square accessory shots never get cropped.
const fillsFrame = (image: ProductImage, index: number) =>
  index % 2 === 1 && image.height / image.width >= 1.3;

const AUTOPLAY_MS = 3000;
// After a swipe, drag or arrow press, hold off auto-advancing so it doesn't yank the image away mid-look
const RESUME_AFTER_INTERACTION_MS = 6000;

const ProductGallery = ({ images, title }: { images: ProductImage[]; title: string }) => {
  // Desktop: ~40%-wide full-height slides aligned to the left edge, so it opens on the front product
  // shot with its model shot beside it and the next image peeking in. Loops, so "prev" wraps to the end.
  // Mobile: one full-width slide at a time.
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const [current, setCurrent] = useState(0);
  const lastInteractionRef = useRef(0);
  const count = images.length;

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setCurrent(emblaApi.selectedScrollSnap());
    const onPointerDown = () => {
      lastInteractionRef.current = Date.now();
    };
    emblaApi.on("select", onSelect).on("pointerDown", onPointerDown);
    return () => {
      emblaApi.off("select", onSelect).off("pointerDown", onPointerDown);
    };
  }, [emblaApi]);

  // Mobile-only autoplay; desktop is browsed manually
  useEffect(() => {
    if (!emblaApi || count < 2) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = setInterval(() => {
      if (!mobile.matches || reducedMotion.matches || document.hidden) return;
      if (Date.now() - lastInteractionRef.current < RESUME_AFTER_INTERACTION_MS) return;
      emblaApi.scrollNext();
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [emblaApi, count]);

  const go = useCallback(
    (direction: "prev" | "next") => {
      lastInteractionRef.current = Date.now();
      if (direction === "prev") emblaApi?.scrollPrev();
      else emblaApi?.scrollNext();
    },
    [emblaApi],
  );

  if (count === 0) return null;

  // First pair plus the image peeking in on the right
  const isAboveFold = (index: number) => index <= 2;

  return (
    <section
      aria-label={`${title} images`}
      aria-roledescription="carousel"
      className="relative bg-white"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go("prev");
        if (e.key === "ArrowRight") go("next");
      }}
    >
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {images.map((image, index) => (
            <div
              key={image.url}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              className="relative min-w-0 flex-[0_0_100%] md:flex-[0_0_40%] aspect-2/3 md:aspect-auto md:h-[calc(100vh-8rem)] md:min-h-120 bg-white"
            >
              <img
                src={shopifyImage(image.url, 1000)}
                srcSet={shopifySrcSet(image.url)}
                sizes="(max-width: 767px) 100vw, 40vw"
                alt={image.alt}
                loading={isAboveFold(index) ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
                draggable={false}
                className={`absolute inset-0 h-full w-full select-none ${
                  // Anchor model shots to the top: any overflow is trimmed from the feet, never the head
                  fillsFrame(image, index) ? "object-cover object-top" : "object-contain"
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go("prev")}
            aria-label="Previous image"
            className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-1.5 md:p-2 bg-white/70 text-primary hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => go("next")}
            aria-label="Next image"
            className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-1.5 md:p-2 bg-white/70 text-primary hover:bg-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" strokeWidth={1.5} />
          </button>
          <p
            aria-live="polite"
            className="absolute bottom-3 left-3 md:bottom-6 md:left-6 font-primary text-[10px] md:text-xs tracking-widest text-primary bg-white/80 px-2 py-1"
          >
            {current + 1} / {count}
          </p>
        </>
      )}
    </section>
  );
};

export default ProductGallery;
