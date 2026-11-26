"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shirt, PenTool, Camera, PackageCheck } from "lucide-react";

const steps = [
  {
    num: "01",
    tag: "SELECT",
    title: "Choose your garment",
    shortDesc: "Begin with a calibrated 3D silhouette and UV panel template.",
    detailTitle: "True sewing panels, zero 3D setup",
    detailText:
      "Pick from heavyweight tees, hoodies, polos, or jerseys. Every model arrives with pre-mapped UV regions for chest, back, sleeves, hood, and woven neck labels.",
    specs: ["Front, Back & Sleeve Panels", "mm / cm / inch Rulers", "9 Realistic Fabric Weaves"],
    icon: Shirt,
  },
  {
    num: "02",
    tag: "DESIGN",
    title: "Place artwork on panels",
    shortDesc: "Position vector shapes, typography, and high-res graphics.",
    detailTitle: "Live 2D precision synced to 3D folds",
    detailText:
      "Snap artwork to safe print zones, adjust exact dimensions in centimeters, customize fabric dyes or gradients, and orbit the garment in real time.",
    specs: ["Non-Destructive Layers", "Safe-Area & Bleed Guides", "Custom Pantone/HEX Dyes"],
    icon: PenTool,
  },
  {
    num: "03",
    tag: "RENDER",
    title: "Stage studio visuals",
    shortDesc: "Generate photoreal storefront shots without a photoshoot.",
    detailTitle: "Physical lighting, shadows & studio backdrops",
    detailText:
      "Switch between flat-lay, draped, or hanger presentation. Adjust studio key lights, window shadows, and backdrop tones to match your brand lookbook.",
    specs: ["Up to 4K Cloud Renders", "Window & Softbox Lighting", "Instant Colorway Variants"],
    icon: Camera,
  },
  {
    num: "04",
    tag: "PRODUCE",
    title: "Export print & tech pack",
    shortDesc: "Download 300 DPI print files and factory spec sheets.",
    detailTitle: "Handoff to print shops with zero guesswork",
    detailText:
      "One click packages individual 300 DPI panel PNGs alongside a structured PDF specification sheet detailing exact print coordinates and dimensions.",
    specs: ["300 DPI Panel ZIP", "Auto-Scaled Shirt Widths", "Factory PDF Spec Sheet"],
    icon: PackageCheck,
  },
];

export default function InteractiveWorkflow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = steps[activeIndex];
  const ActiveIcon = current.icon;

  return (
    <section
      id="workflow"
      className="bg-[#111114] text-white py-24 lg:py-32 border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-14">
          <div className="space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#2DD4BF]">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">
              From blank canvas to clear direction.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-sm">
            A streamlined four-stage path that takes your garment from initial
            placement to factory production.
          </p>
        </div>

        {/* 4 Interactive Step Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {steps.map((step, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={step.num}
                onClick={() => setActiveIndex(idx)}
                className={`text-left rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden ${
                  isActive
                    ? "bg-[#1B1B22] border-[#A78BFA]/70 shadow-[0_0_35px_rgba(167,139,250,0.12)]"
                    : "bg-[#151519] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between mb-6">
                  <span
                    className={`text-xs font-mono tracking-wider ${
                      isActive ? "text-[#2DD4BF]" : "text-zinc-500"
                    }`}
                  >
                    {step.num} / {step.tag}
                  </span>
                  {isActive && (
                    <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
                  )}
                </div>

                <h3 className="text-lg font-semibold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {step.shortDesc}
                </p>

                {isActive && (
                  <motion.div
                    layoutId="activeStepBar"
                    className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#A78BFA] to-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Expanded Stage Inspector Panel */}
        <div className="mt-8 rounded-3xl bg-[#16161B] border border-white/10 p-6 sm:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="grid lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.05] text-xs font-mono text-[#A78BFA]">
                  <ActiveIcon className="w-4 h-4" />
                  STAGE {current.num} · {current.tag}
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {current.detailTitle}
                </h3>
                <p className="text-zinc-400 leading-relaxed max-w-2xl">
                  {current.detailText}
                </p>
              </div>

              <div className="lg:col-span-5 bg-[#111114] rounded-2xl p-6 border border-white/10 space-y-3">
                <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500">
                  Included Capabilities
                </p>
                {current.specs.map((spec) => (
                  <div
                    key={spec}
                    className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-zinc-200"
                  >
                    <span>{spec}</span>
                    <span className="text-xs font-mono text-[#2DD4BF]">
                      READY
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}