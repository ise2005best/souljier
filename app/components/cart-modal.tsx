"use client";
/* eslint-disable @next/next/no-img-element -- thumbnails come straight from Shopify's CDN, resized there */
import { useEffect, useState } from "react";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCartStore } from "../store/cart.store";
import { useCartUIStore } from "../store/cart-ui.store";
import { shopifyImage } from "../lib/shopify-image";

interface CheckoutItem {
  VariantId: string;
  quantity: number;
}

// Older cart entries may hold a full-size or empty image URL; always ask the CDN for a small one
const thumbnail = (url: string) => {
  try {
    return shopifyImage(url, 240);
  } catch {
    return "";
  }
};

const CartModal = () => {
  const [agreed, setAgreed] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const cart = useCartStore((state) => state.cartItems);
  const clearCart = useCartStore((state) => state.clearCart);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateItemQuantity = useCartStore((state) => state.updateItemQuantity);
  const { isCartOpen, closeCart } = useCartUIStore();

  const itemCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * (item.quantity || 1), 0);
  const currencyCode = cart[0]?.currencyCode ?? "GBP";
  const formatPrice = (amount: number, currency = currencyCode) =>
    new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(amount);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  const checkout = async () => {
    const items: CheckoutItem[] = cart.map((item) => ({
      VariantId: item.variantId,
      quantity: item.quantity || 1,
    }));
    setIsCheckingOut(true);
    setCheckoutError("");
    try {
      const response = await fetch("/api/shopify/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data: { checkoutUrl?: string } = await response.json();
      if (!response.ok || !data.checkoutUrl) throw new Error("No checkout URL");
      window.location.href = data.checkoutUrl;
      // clear cart after rerouting
      clearCart();
    } catch {
      setCheckoutError("Something went wrong. Please try again.");
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity duration-300 ${
          isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        inert={!isCartOpen}
        className={`fixed top-0 right-0 z-50 flex h-full w-[90%] md:w-[375px] flex-col bg-white font-primary text-primary shadow-xl transition-transform duration-300 ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
          <h2 className="text-sm tracking-widest">
            BAG{itemCount > 0 && <span className="text-primary/50"> ({itemCount})</span>}
          </h2>
          <button type="button" onClick={closeCart} aria-label="Close bag" className="-mr-1 p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-5 text-center">
            <p className="text-xs tracking-widest text-primary/60">YOUR BAG IS EMPTY</p>
            <button
              type="button"
              onClick={closeCart}
              className="border border-primary px-6 py-3 text-[11px] tracking-widest hover:bg-primary hover:text-white transition-colors cursor-pointer"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        ) : (
          <>
            {/* Items */}
            <ul className="flex-1 overflow-y-auto divide-y divide-primary/10 px-5">
              {cart.map((item) => {
                const quantity = item.quantity || 1;
                const src = thumbnail(item.imageUrl);
                return (
                  <li key={item.variantId} className="flex gap-4 py-5">
                    <div className="relative h-30 w-24 shrink-0 bg-[#f4f4f2]">
                      {src && (
                        <img
                          src={src}
                          alt={item.productName}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-contain"
                        />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      {/* Primary: what it is and what it costs */}
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs md:text-[13px] leading-snug tracking-wide uppercase">
                          {item.productName}
                        </p>
                        <p className="shrink-0 text-xs md:text-[13px] tracking-wide">
                          {formatPrice(item.price * quantity, item.currencyCode)}
                        </p>
                      </div>

                      {/* Secondary: which one */}
                      <p className="mt-1.5 text-[11px] tracking-widest text-primary/50">
                        SIZE {item.variant}
                        {quantity > 1 && ` · ${formatPrice(item.price, item.currencyCode)} EACH`}
                      </p>

                      {/* Actions */}
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-secondary text-secondary">
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(item.variantId, quantity - 1)}
                            disabled={quantity <= 1}
                            aria-label={`Decrease quantity of ${item.productName}`}
                            className="p-2 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span aria-live="polite" className="w-6 text-center text-xs">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateItemQuantity(item.variantId, quantity + 1)}
                            aria-label={`Increase quantity of ${item.productName}`}
                            className="p-2 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          aria-label={`Remove ${item.productName} from bag`}
                          className="-mr-1 p-1 text-primary/50 hover:text-secondary transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Summary + checkout */}
            <div className="border-t border-primary/10 px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-xs tracking-widest">SUBTOTAL</span>
                <span className="text-base tracking-wide">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[10px] tracking-widest text-primary/50">
                SHIPPING & TAXES CALCULATED AT CHECKOUT
              </p>

              <label className="mt-4 flex cursor-pointer items-start gap-2 text-[11px] tracking-wide">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-px h-3.5 w-3.5 accent-secondary cursor-pointer"
                />
                <span>
                  I agree to the{" "}
                  <a
                    href="/terms-of-service"
                    target="_blank"
                    className="underline underline-offset-2 hover:text-secondary transition-colors"
                  >
                    Terms of Sale
                  </a>
                </span>
              </label>

              <button
                type="button"
                onClick={checkout}
                disabled={!agreed || isCheckingOut}
                className="mt-4 w-full bg-black py-3 text-[11px] md:text-xs font-bold tracking-widest text-white hover:bg-secondary transition-colors cursor-pointer disabled:bg-primary/30 disabled:cursor-not-allowed"
              >
                {isCheckingOut ? "REDIRECTING…" : "CHECKOUT"}
              </button>
              {checkoutError && (
                <p role="alert" className="mt-2 text-[11px] tracking-wide text-secondary">
                  {checkoutError}
                </p>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
};

export default CartModal;
