"use client";

import { FormEvent, useState } from "react";

interface NewsletterCardProps {
  compact?: boolean;
}

export function NewsletterCard({ compact = false }: NewsletterCardProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setFeedback("");

    try {
      const res = await fetch("/api/subscribers.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setStatus("error");
        setFeedback("Subscription endpoint requires PHP hosting (active on Hostinger).");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Unable to subscribe.");
        return;
      }
      setStatus("success");
      setFeedback(data.message || "Subscribed to dispatches.");
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error while subscribing.");
    }
  }

  return (
    <div
      className={`bg-[#ffffff] border border-[rgba(28,32,38,0.14)] ${
        compact ? "p-5" : "p-6"
      }`}
    >
      <p className="text-[0.7rem] uppercase tracking-[0.14em] font-bold text-[#8a2940] mb-1.5">
        Editorial Dispatch
      </p>
      <h3 className="font-display text-xl font-bold text-[#1c2026] leading-snug mb-2">
        Subscribe to receive new articles
      </h3>
      <p className="text-sm text-[#4a515a] mb-4 leading-relaxed">
        Get new parliamentary, constitutional, and regional history essays delivered straight to your inbox.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          aria-label="Email address"
          className="flex-1 h-10 px-3 bg-[#f5f5eb] border border-[rgba(28,32,38,0.2)] text-sm text-[#1c2026] focus:outline-none focus:border-[#8a2940]"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="h-10 px-5 bg-[#8a2940] hover:bg-[#701f32] text-white text-sm font-semibold rounded-[4px] transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === "submitting" ? "Saving..." : "Subscribe"}
        </button>
      </form>

      {feedback && (
        <p
          className={`mt-2.5 text-xs font-medium ${
            status === "error" ? "text-[#8a2940]" : "text-[#26523c]"
          }`}
        >
          {feedback}
        </p>
      )}
    </div>
  );
}
