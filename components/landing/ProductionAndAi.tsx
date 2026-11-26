"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Wand2,
  Palette,
  RefreshCw,
  FileArchive,
  FileText,
  CheckCircle2,
} from "lucide-react";

const aiFeatures = [
  {
    icon: Wand2,
    title: "Background removal & clean vectorization",
    desc: "Convert raster logos into crisp SVG paths or isolate complex artwork before mapping to panels.",
  },
  {
    icon: Palette,
    title: "Colorway & gradient exploration",
    desc: "Test up to 5-stop vertical fabric blends and seasonal palette drops in one click.",
  },
  {
    icon: RefreshCw,
    title: "Non-destructive iteration history",
    desc: "Every AI suggestion requires your approval and keeps your original 300 DPI source files untouched.",
  },
];

export default function ProductionAndAi() {
  return (
    <section className="bg-[#F4F2EE] text-[#111114] py-16 sm:py-20 lg:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Visual Card: Real Apparel Photography + Production Export Bundle */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 relative rounded-3xl overflow-hidden p-5 sm:p-8 lg:p-10 shadow-lg min-h-[380px] flex items-center"
          >
            <img
              src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80"
              alt="Apparel fabric and garment studio surface"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[#111114]/45 backdrop-blur-[1px]" />

            <div className="relative z-10 w-full rounded-2xl bg-[#111114]/95 text-white p-5 sm:p-6 shadow-2xl border border-white/10 space-y-4 sm:space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-[#2DD4BF]">
                    Production Handoff Bundle
                  </p>
                  <h4 className="text-sm sm:text-base font-semibold mt-0.5 truncate">
                    nexora-tee-v2-production.zip
                  </h4>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[#2DD4BF]/15 text-[#2DD4BF] text-xs font-mono shrink-0">
                  VERIFIED
                </span>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                {[
                  {
                    file: "front-chest_26.2x32.7cm.png",
                    meta: "300 DPI",
                    icon: FileArchive,
                  },
                  {
                    file: "sleeve-left_13.0x2.3cm.png",
                    meta: "300 DPI",
                    icon: FileArchive,
                  },
                  {
                    file: "neck-label-inside_8.0x1.4cm.png",
                    meta: "Woven Tag",
                    icon: FileArchive,
                  },
                  {
                    file: "nexora-tee_spec-sheet.pdf",
                    meta: "Spec PDF",
                    icon: FileText,
                  },
                ].map((row) => {
                  const RowIcon = row.icon;
                  return (
                    <div
                      key={row.file}
                      className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <RowIcon className="w-4 h-4 text-[#A78BFA] shrink-0" />
                        <span className="truncate text-zinc-200">
                          {row.file}
                        </span>
                      </div>
                      <span className="text-[11px] text-zinc-400 shrink-0 ml-2">
                        {row.meta}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-1 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> Dimensions &amp;
                  print check passed
                </span>
                <span>14.8 MB</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Creative Assistance Copy */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-500">
              Creative Assistance &amp; Precision
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]">
              Make room for the unexpected.
            </h2>
            <p className="text-zinc-600 text-sm sm:text-base leading-relaxed">
              Use AI-assisted tools as a creative companion—not a replacement
              for your point of view. Unlike generative mockups that warp your
              logo, Nexora keeps every vector sharp and locked to true garment
              coordinates.
            </p>

            <div className="space-y-5 pt-2">
              {aiFeatures.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0 shadow-xs">
                      <Icon className="w-4 h-4 text-[#111114]" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[#111114]">
                        {feat.title}
                      </h3>
                      <p className="text-sm text-zinc-600 mt-0.5">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}