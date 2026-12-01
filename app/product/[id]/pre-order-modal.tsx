"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { PRE_ORDER_MESSAGE, PRE_ORDER_TITLE } from "@/app/lib/pre-order";

// Shown every time a pre-order product page is opened, so nobody buys expecting it to ship straight away
const PreOrderModal = () => {
  const [isOpen, setIsOpen] = useState(true);
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    continueRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 px-6"
      onClick={() => setIsOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pre-order-title"
        aria-describedby="pre-order-message"
        className="relative w-full max-w-sm bg-white px-6 pt-8 pb-6 text-center font-primary text-primary shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close"
          className="absolute top-3 right-3 p-1 text-primary/60 hover:text-primary cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h2 id="pre-order-title" className="text-sm md:text-base tracking-widest uppercase text-secondary">
          {PRE_ORDER_TITLE}
        </h2>
        <p id="pre-order-message" className="mt-3 text-[11px] md:text-xs tracking-wide leading-relaxed">
          {PRE_ORDER_MESSAGE}
        </p>

        <button
          ref={continueRef}
          type="button"
          onClick={() => setIsOpen(false)}
          className="mt-6 w-full bg-black py-3 text-[11px] md:text-xs font-bold tracking-widest text-white hover:bg-secondary transition-colors cursor-pointer"
        >
          CONTINUE
        </button>
      </div>
    </div>
  );
};

export default PreOrderModal;
