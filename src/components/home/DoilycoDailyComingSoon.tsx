"use client";

import { useState } from "react";
import {
  BellRing,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  Clock,
} from "lucide-react";
import { useShopStore } from "@/store/useShopStore";

const UPCOMING_HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: "Everyday Daily Essentials",
    desc: "Curated personal care, wellness & daily routine favorites.",
  },
  {
    icon: Clock,
    title: "Express Doorstep Delivery",
    desc: "Same 30-second guest ordering & fast dispatch you love on doilyco home.",
  },
  {
    icon: ShoppingBag,
    title: "One Shared Doilyco Bag",
    desc: "Combine doilyco home & doilyco daily items in a single order.",
  },
];

export function DoilycoDailyComingSoon() {
  const setActiveStore = useShopStore((s) => s.setActiveStore);
  const [contact, setContact] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact }),
      });
      if (res.ok) {
        setSubmitted(true);
        setContact("");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-3.5 sm:px-6 pt-5 pb-16 space-y-5">
      {/* Official Brand Card Showcase */}
      <div className="rounded-3xl bg-white border border-[#E8E1D5] p-6 sm:p-10 text-center space-y-5 shadow-sm">
        {/* Official doilyco daily Logo */}
        <div className="w-56 sm:w-64 mx-auto py-4 px-6 rounded-2xl bg-[#F9F6EF] border border-[#E8E1D5]">
          <img
            src="/logos/doilyco-daily.png"
            alt="doilyco daily"
            className="w-full h-auto object-contain mx-auto"
          />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#1D2A49] text-[#F9F6EF] text-[11px] font-extrabold uppercase tracking-[0.18em]">
          <span>COMING SOON</span>
        </div>

        <div className="space-y-2 max-w-md mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1D2A49] tracking-tight">
            doilyco daily is launching soon.
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6478] leading-relaxed">
            Right now we are live with our{" "}
            <strong className="text-[#1D2A49]">
              doilyco home Kitchen Utensils
            </strong>{" "}
            collection. Drop your WhatsApp number or email below for early
            launch access to <strong className="text-[#1D2A49]">doilyco daily</strong>.
          </p>
        </div>

        {/* Early-Access Notify Form */}
        <div className="max-w-md mx-auto pt-1">
          {submitted ? (
            <div className="rounded-2xl bg-[#EBF7EE] border border-[#BBE5C5] p-4 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-[#166534]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                You&apos;re on the list! We&apos;ll notify you as soon as
                doilyco daily goes live.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleJoin}
              className="flex flex-col sm:flex-row gap-2 bg-[#F9F6EF] p-1.5 rounded-2xl border border-[#E8E1D5]"
            >
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Enter WhatsApp number or email..."
                className="flex-1 h-11 px-3.5 rounded-xl bg-white border border-[#E8E1D5] text-[#1D2A49] placeholder:text-[#8A93A6] text-xs sm:text-sm focus:outline-none focus:border-[#1D2A49]"
              />
              <button
                type="submit"
                disabled={loading}
                className="h-11 px-5 rounded-xl bg-[#1D2A49] hover:bg-[#131C33] text-[#F9F6EF] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shrink-0 active:scale-97 transition"
              >
                <BellRing className="w-4 h-4 text-[#D8C7B3]" />
                <span>{loading ? "Saving..." : "Notify Me"}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Upcoming Highlights */}
      <div className="grid sm:grid-cols-3 gap-3">
        {UPCOMING_HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-white border border-[#E8E1D5] p-4 space-y-2"
            >
              <div className="w-9 h-9 rounded-xl bg-[#F9F6EF] border border-[#E8E1D5] text-[#1D2A49] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <h2 className="font-bold text-xs sm:text-sm text-[#1D2A49]">
                {item.title}
              </h2>
              <p className="text-[11px] text-[#5B6478] leading-relaxed">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* 1-Tap Return to doilyco home */}
      <button
        type="button"
        onClick={() => {
          setActiveStore("homes");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        className="w-full h-13 px-5 rounded-2xl bg-[#1D2A49] hover:bg-[#131C33] text-[#F9F6EF] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md active:scale-[0.99] transition"
      >
        <ArrowLeft className="w-4 h-4 text-[#D8C7B3]" />
        <span>Back to doilyco home — Shop Kitchen Utensils</span>
      </button>
    </div>
  );
}
