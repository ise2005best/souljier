"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Minus, Plus } from "lucide-react";
import { ProductDetail, ProductVariant } from "@/app/lib/shopify-queries/get-product";
import { shopifyImage } from "@/app/lib/shopify-image";
import { useCartStore } from "@/app/store/cart.store";
import { useCartUIStore } from "@/app/store/cart-ui.store";
import { SHIPPING } from "./product-copy";
import { PRE_ORDER_MESSAGE, PRE_ORDER_TITLE } from "@/app/lib/pre-order";

const LOW_STOCK_THRESHOLD = 5;
const UNTRACKED_MAX_QUANTITY = 10;

const MOBILE_QUERY = "(max-width: 767px)";
const subscribeToViewport = (onChange: () => void) => {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
// null on the server (viewport unknown), true/false in the browser
const useIsMobile = () =>
  useSyncExternalStore<boolean | null>(
    subscribeToViewport,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => null,
  );

const isInStock = (v: ProductVariant) =>
  v.availableForSale && (v.inventoryQuantity === null || v.inventoryQuantity > 0);

const InfoList = ({ label, items }: { label: string; items: string[] }) => (
  <details className="group border-t border-primary/15">
    <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-[10px] md:text-[11px] tracking-widest [&::-webkit-details-marker]:hidden">
      {label}
      <Plus className="w-3 h-3 text-secondary transition-transform duration-200 group-open:rotate-45" />
    </summary>
    <ul className="pb-4 list-disc list-inside space-y-1 text-[10px] md:text-[11px] leading-relaxed tracking-wide text-primary/70">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </details>
);

const PurchaseBar = ({ product }: { product: ProductDetail }) => {
  const { variants, currencyCode } = product;
  const hasSizes = variants.length > 1;

  // Sizes are tucked away, so never pre-pick one the shopper might not notice
  const [variantId, setVariantId] = useState<string | null>(hasSizes ? null : variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  // Open by default on mobile, closed on desktop. userOpen stays null until the shopper toggles it.
  // On the server isMobile is null, and CSS draws that state per breakpoint so there's no flash on load.
  const isMobile = useIsMobile();
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const isOpen = userOpen ?? isMobile;
  const [needsSize, setNeedsSize] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const addToCart = useCartStore((s) => s.addToCart);
  const openCart = useCartUIStore((s) => s.openCart);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setUserOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const selected = variants.find((v) => v.id === variantId) ?? null;
  // Before a size is picked, show the first variant's price (sizes share a price here)
  const priced = selected ?? variants[0];
  if (!priced) return null;

  const anyInStock = variants.some(isInStock);
  const canBuy = selected ? isInStock(selected) : anyInStock;
  const maxQuantity = selected?.inventoryQuantity ?? UNTRACKED_MAX_QUANTITY;
  const lowStockCount =
    selected?.inventoryQuantity != null &&
    selected.inventoryQuantity > 0 &&
    selected.inventoryQuantity < LOW_STOCK_THRESHOLD
      ? selected.inventoryQuantity
      : null;
  const isOnSale = priced.compareAtPrice !== null && priced.compareAtPrice > priced.price;

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency: currencyCode }).format(amount);

  const selectVariant = (id: string) => {
    setVariantId(id);
    setQuantity(1);
    setNeedsSize(false);
  };

  const handleAddToBag = () => {
    if (!selected) {
      setUserOpen(true);
      setNeedsSize(true);
      // On mobile the size row can be scrolled out of view above the pinned button
      sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    addToCart({
      id: product.id,
      productId: product.id,
      productName: product.title,
      vendor: product.vendor,
      currencyCode,
      price: selected.price,
      quantity,
      variant: selected.title,
      variantId: selected.id,
      // Small CDN-resized thumbnail so the cart drawer doesn't pull the full-size original
      imageUrl: product.images[0] ? shopifyImage(product.images[0].url, 400) : "",
    });
    // Desktop tucks the panel away again; mobile keeps it open since it's part of the page there
    if (!isMobile) setUserOpen(false);
    openCart();
  };

  return (
    // Desktop: a floating box stuck to the bottom of the viewport.
    // Mobile: flows under the carousel (name row first, panel open) with only ADD TO BAG pinned.
    <div className="relative md:sticky md:bottom-6 z-30 md:flex md:justify-center md:pointer-events-none">
      <div className="flex flex-col pointer-events-auto w-full md:max-w-md bg-white md:border border-primary/15 md:shadow-[0_8px_30px_rgba(0,0,0,0.12)] font-primary text-primary">
        {/* Tucked-away panel: on desktop it grows upward from the bar */}
        <div
          id="purchase-panel"
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            isOpen === null
              ? "grid-rows-[1fr] md:grid-rows-[0fr]"
              : isOpen
                ? "grid-rows-[1fr]"
                : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden" inert={isOpen === false}>
            <div className="md:max-h-[60vh] md:overflow-y-auto px-4 md:px-5 pt-5 pb-5 md:pb-0 space-y-5">
              {product.isPreOrder && (
                <p className="text-[10px] md:text-[11px] tracking-widest text-secondary uppercase">
                  {PRE_ORDER_TITLE} · {PRE_ORDER_MESSAGE}
                </p>
              )}

              {product.description && (
                <p className="text-[10px] md:text-[11px] leading-relaxed tracking-wide">
                  {product.description}
                </p>
              )}

              {hasSizes && (
                <div ref={sizesRef} className="scroll-mt-24">
                  <p
                    className={`mb-2 text-[10px] md:text-[11px] tracking-widest ${
                      needsSize ? "text-secondary" : ""
                    }`}
                  >
                    {needsSize ? "PLEASE SELECT A SIZE" : "SIZE"}
                  </p>
                  <div role="radiogroup" aria-label="Size" className="flex flex-wrap gap-1.5">
                    {variants.map((v) => {
                      const isSelected = v.id === variantId;
                      const available = isInStock(v);
                      return (
                        <button
                          key={v.id}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          aria-label={available ? v.title : `${v.title}, sold out`}
                          disabled={!available}
                          onClick={() => selectVariant(v.id)}
                          className={`min-w-10 px-2 py-2 border text-[10px] md:text-[11px] tracking-widest transition-colors cursor-pointer disabled:cursor-not-allowed disabled:line-through disabled:opacity-30 ${
                            isSelected
                              ? "bg-secondary text-white border-secondary"
                              : `bg-white hover:border-secondary ${needsSize ? "border-secondary" : "border-primary/30"}`
                          }`}
                        >
                          {v.title}
                        </button>
                      );
                    })}
                  </div>
                  {lowStockCount !== null && (
                    <p className="mt-2 text-[9px] md:text-[10px] tracking-widest text-secondary">
                      ONLY {lowStockCount} LEFT
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between">
                <p className="text-[10px] md:text-[11px] tracking-widest">QUANTITY</p>
                <div className="flex items-center border border-secondary text-secondary">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || !canBuy}
                    aria-label="Decrease quantity"
                    className="p-2 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span aria-live="polite" className="w-6 text-center text-[11px]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                    disabled={quantity >= maxQuantity || !canBuy}
                    aria-label="Increase quantity"
                    className="p-2 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div>
                {product.details.length > 0 && <InfoList label="DETAILS" items={product.details} />}
                {product.careGuide.length > 0 && <InfoList label="PRODUCT CARE" items={product.careGuide} />}
                {/* <InfoList label="SHIPPING" items={SHIPPING} /> */}
              </div>
            </div>
          </div>
        </div>

        {/* Always-visible row: tap to reveal description, size and quantity */}
        <button
          type="button"
          onClick={() => setUserOpen(!isOpen)}
          aria-expanded={isOpen ?? undefined}
          aria-controls="purchase-panel"
          className="order-first md:order-0 w-full flex items-center justify-between gap-4 px-4 md:px-5 py-3.5 border-y md:border-b-0 border-primary/10 text-left cursor-pointer"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Plus
              className={`w-3 h-3 shrink-0 text-secondary transition-transform duration-200 ${
                isOpen === null ? "rotate-45 md:rotate-0" : isOpen ? "rotate-45" : ""
              }`}
            />
            <span className="text-[10px] md:text-xs font-black tracking-wide uppercase truncate">
              {product.title}
              {selected && hasSizes && <span className="text-primary/50"> · {selected.title}</span>}
            </span>
          </span>
          <span className="flex items-baseline gap-2 shrink-0 text-[10px] md:text-xs font-black tracking-wide">
            {isOnSale && (
              <span className="line-through opacity-50">{formatPrice(priced.compareAtPrice!)}</span>
            )}
            <span>{formatPrice(priced.price)}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={handleAddToBag}
          disabled={!canBuy}
          // Pinned to the bottom of the screen on mobile while the bar is in view
          className="sticky bottom-0 md:static w-full bg-black text-white py-3.5 font-primary font-bold text-[10px] md:text-xs tracking-widest hover:bg-secondary transition-colors cursor-pointer disabled:bg-primary/40 disabled:cursor-not-allowed"
        >
          {canBuy ? "ADD TO BAG" : "SOLD OUT"}
        </button>
      </div>
    </div>
  );
};

export default PurchaseBar;
