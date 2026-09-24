"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IoClose } from "react-icons/io5";

type Status = "idle" | "loading" | "success" | "error";

// "signedUp" or "dismissed" — either one stops the banner from showing again
const COOKIE_NAME = "emailSignupStatus";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
const SHOW_DELAY_MS = 1500;
const CLOSE_AFTER_SUCCESS_MS = 2500;

const getCookie = (name: string) =>
  document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1];

const setCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; max-age=${COOKIE_MAX_AGE}; path=/; SameSite=Lax`;
};

// Don't overwrite "signedUp" if they close the success message
const markDismissed = () => {
  if (!getCookie(COOKIE_NAME)) setCookie(COOKIE_NAME, "dismissed");
};

const EmailSignupBanner = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (getCookie(COOKIE_NAME)) return;
    const timer = setTimeout(() => setIsOpen(true), SHOW_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      markDismissed();
      setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    markDismissed();
    setIsOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/email-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data: { success: boolean; message: string } = await res.json();

      // 409 means the email is already registered, so treat it as signed up too
      const isSignedUp = data.success || res.status === 409;
      setStatus(isSignedUp ? "success" : "error");
      setMessage(data.message);

      if (isSignedUp) {
        setCookie(COOKIE_NAME, "signedUp");
        setEmail("");
        setTimeout(() => setIsOpen(false), CLOSE_AFTER_SUCCESS_MS);
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signup-title"
            className="relative w-full max-w-lg bg-primary text-white font-primary rounded-md px-3 py-5 md:px-6 md:py-8 text-center"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="absolute top-3 right-3 p-1 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <IoClose className="w-5 h-5" />
            </button>

            <h2
              id="signup-title"
              className="text-base md:text-xl font-black tracking-wide uppercase"
            >
              Join the Souljier list
            </h2>
            <p className="mt-2 text-xs md:text-sm tracking-wide text-white/70 uppercase">
              Be the first to know about new drops and restocks
            </p>

            {status !== "success" && (
              <form
                onSubmit={handleSubmit}
                className="mt-4 flex flex-col gap-2"
              >
                <label htmlFor="signup-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="EMAIL ADDRESS"
                  disabled={status === "loading"}
                  className="bg-white text-black text-xs md:text-sm px-2 py-3 rounded-md outline-none focus:ring-2 focus:ring-secondary placeholder:text-black/40 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="bg-secondary text-white text-xs md:text-sm font-semibold uppercase px-4 py-2.5 mt-2 rounded-md hover:bg-black transition-colors duration-200 disabled:opacity-60 cursor-pointer"
                >
                  {status === "loading" ? "Signing up..." : "Sign up"}
                </button>
              </form>
            )}

            {status === "success" ||
              (status === "error" && (
                <div>
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-3 min-h-4 text-[10px] md:text-xs uppercase tracking-wide ${
                      status === "error" ? "text-red-400" : "text-white/80"
                    }`}
                  >
                    {message}
                  </p>
                </div>
              ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EmailSignupBanner;
