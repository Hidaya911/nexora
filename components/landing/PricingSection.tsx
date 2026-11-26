"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sparkles, Building2, Globe2 } from "lucide-react";

const plans = [
  {
    name: "Free",
    badge: "No card needed",
    monthly: 0,
    annual: 0,
    description: "Explore the 2D/3D workspace and test garment placement.",
    cta: "Start free",
    href: "/editor",
    featured: false,
    features: [
      "Classic T-shirt 3D template",
      "Up to 3 artwork layers per project",
      "30 starter credits (Vectorize & Upscale)",
      "3 preview exports (watermarked)",
      "1 saved cloud project",
    ],
  },
  {
    name: "Starter",
    badge: "For creators",
    monthly: 12,
    annual: 9,
    description: "Essential tools for independent apparel designers.",
    cta: "Choose Starter",
    href: "/signup?plan=starter",
    featured: false,
    features: [
      "T-shirts, long sleeves & polos",
      "Up to 15 layers per project",
      "250 monthly render & AI credits",
      "30 watermark-free exports / mo",
      "10 saved cloud projects",
    ],
  },
  {
    name: "Professional",
    badge: "Most popular",
    monthly: 29,
    annual: 22,
    description: "Full 3D garment library, studio renders & 300 DPI tech packs.",
    cta: "Choose Professional",
    href: "/signup?plan=pro",
    featured: true,
    features: [
      "All garments incl. hoodies & jerseys",
      "2,000 monthly credits (up to 4K renders)",
      "150 production ZIP + PDF spec sheets / mo",
      "AI background removal, upscale & vectorize",
      "60 saved projects & version history",
    ],
  },
  {
    name: "Business",
    badge: "Print shops & teams",
    monthly: 79,
    annual: 63,
    description: "Multi-seat collaboration, client approvals & shared libraries.",
    cta: "Choose Business",
    href: "/signup?plan=business",
    featured: false,
    features: [
      "5 team seats with role permissions",
      "8,000 shared monthly render credits",
      "Unlimited 300 DPI exports & spec sheets",
      "Shareable client proof & approval links",
      "Shared brand assets & priority support",
    ],
  },
];

export default function PricingSection() {
  const [annual, setAnnual] = useState(true);

  return (
    <section
      id="pricing"
      className="bg-[#111114] text-white py-20 sm:py-24 lg:py-32 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header & Billing Toggle */}
        <div className="text-center max-w-2xl mx-auto space-y-5">
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#A78BFA]">
            Flexible Plans
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">
            Find the right fit for your workflow.
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Start free in your browser. Upgrade when you need full-size 300 DPI
            production files, 4K studio renders, and team approvals.
          </p>

          <div className="pt-2 inline-flex items-center gap-2 bg-[#18181E] p-1.5 rounded-full border border-white/10">
            <button
              onClick={() => setAnnual(false)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                !annual
                  ? "bg-white text-[#111114]"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
                annual
                  ? "bg-[#A78BFA] text-[#111114] font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Yearly
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/20">
                Save 25%
              </span>
            </button>
          </div>
        </div>

        {/* 4 Pricing Tiers */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan, idx) => {
            const price = annual ? plan.annual : plan.monthly;
            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`rounded-3xl p-6 sm:p-7 flex flex-col justify-between relative transition-all ${
                  plan.featured
                    ? "bg-[#1B1B23] border-2 border-[#A78BFA] shadow-[0_20px_60px_rgba(167,139,250,0.16)]"
                    : "bg-[#16161B] border border-white/10 hover:border-white/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h3 className="text-lg font-semibold text-white">
                      {plan.name}
                    </h3>
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full ${
                        plan.featured
                          ? "bg-[#A78BFA] text-[#111114] font-bold"
                          : "bg-white/[0.06] text-zinc-300"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1 my-4">
                    <span className="text-4xl font-bold tracking-tight">
                      ${price}
                    </span>
                    <span className="text-sm text-zinc-400">/ month</span>
                  </div>
                  {annual && plan.monthly > 0 && (
                    <p className="text-xs text-[#2DD4BF] mb-3">
                      Billed annually (${price * 12}/yr)
                    </p>
                  )}

                  <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                    {plan.description}
                  </p>

                  <ul className="space-y-3 border-t border-white/10 pt-5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-xs text-zinc-300"
                      >
                        <Check className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={plan.href}
                  className={`mt-8 w-full py-3 rounded-xl text-center text-sm font-semibold transition-all ${
                    plan.featured
                      ? "bg-[#A78BFA] hover:bg-[#b89fff] text-[#111114]"
                      : "bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/10"
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Enterprise & Regional Payment Strip */}
        <div className="mt-10 rounded-2xl bg-[#16161B] border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#A78BFA]/15 text-[#A78BFA] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-semibold text-white">
                Enterprise, Fashion Schools &amp; Custom Print Factories
              </h4>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  Custom seats, dedicated GPU render queues &amp; private garment
                  templates.
                </span>
                <span className="inline-flex items-center gap-1 text-[#2DD4BF]">
                  <Globe2 className="w-3.5 h-3.5" /> International cards &amp;
                  local Lebanon payment workflows supported.
                </span>
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl text-sm font-medium bg-white text-[#111114] hover:bg-zinc-200 transition-colors shrink-0 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Contact sales
          </Link>
        </div>
      </div>
    </section>
  );
}