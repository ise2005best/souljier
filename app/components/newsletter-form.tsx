"use client";
import { useState } from "react";

type Status = "idle" | "loading" | "success" | "error";

const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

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

      // 409 = already on the list, which is a success from the visitor's point of view
      const isSignedUp = data.success || res.status === 409;
      setStatus(isSignedUp ? "success" : "error");
      setMessage(isSignedUp ? "YOU'RE ON THE LIST" : data.message);
      if (isSignedUp) setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="w-full md:max-w-md">
      <p className="text-[10px] md:text-xs tracking-widest mb-3">SUBSCRIBE TO OUR NEWSLETTER</p>
      <form onSubmit={handleSubmit} className="flex">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          required
          placeholder="EMAIL"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === "loading"}
          className="flex-1 min-w-0 border border-primary px-3 py-3 text-[10px] md:text-xs tracking-widest placeholder:text-primary/50 outline-none focus:border-secondary"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="bg-secondary text-white px-6 md:px-8 text-[10px] md:text-xs tracking-widest hover:bg-primary transition-colors disabled:opacity-60 cursor-pointer"
        >
          {status === "loading" ? "..." : "JOIN"}
        </button>
      </form>
      {message && (
        <p
          role="status"
          className={`mt-2 text-[9px] md:text-[10px] tracking-widest uppercase ${
            status === "error" ? "text-secondary" : "text-primary/70"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default NewsletterForm;
