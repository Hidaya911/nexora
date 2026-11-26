"use client";

import React from "react";
import { motion } from "framer-motion";
import { Box, Sparkles, FileCheck2, ArrowUpRight } from "lucide-react";

const pillars = [
  {
    icon: Box,
    accent: "text-[#7C3AED] bg-[#7C3AED]/10",
    tag: "2D ↔ 3D SYNC",
    title: "Visualize in 2D & 3D",
    description:
      "Place artwork on front, back, sleeves, hood, or neck labels with live mm/cm/inch measurements while inspecting folds in real-time 3D.",
    metric: "Sub-second UV texture sync",
  },
  {
    icon: Sparkles,
    accent: "text-[#0D9488] bg-[#0D9488]/10",
    tag: "CONTROLLED AI",
    title: "Ideate with AI assistance",
    description:
      "Remove backgrounds, upscale raster graphics, vectorize logos cleanly, or test colorway variations without distorting your original print.",
    metric: "Non-destructive layer stack",
  },
  {
    icon: FileCheck2,
    accent: "text-[#111114] bg-[#111114]/10",
    tag: "FACTORY READY",
    title: "Prepare for production",
    description:
      "Export separate 300 DPI panel PNGs in a structured ZIP alongside an auto-generated PDF specification sheet for your print shop or factory.",
    metric: "DTF, DTG, Screen & Sublimation",
  },
];

const realGarmentShots = [
  {
    src: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    caption: "Classic Crewneck Tee",
  },
  {
    src: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=900&q=80",
    caption: "Studio Black Print Base",
  },
  {
    src: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
    caption: "Fleece & Streetwear Fit",
  },
];

export default function ProcessBento() {
  return (
    <section
      id="platform"
      className="bg-process-editorial text-[#111114] py-20 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Centered Editorial Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto space-y-4"
        >
          <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-500">
            A Connected Creative Process
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#111114]">
            More clarity at every stage.
          </h2>
          <p className="text-zinc-600 text-sm sm:text-base lg:text-lg">
            Everything around the apparel design and production workflow,
            thoughtfully unified in one browser workspace.
          </p>
        </motion.div>

        {/* 3 Elevated White Cards */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: idx * 0.12 }}
                whileHover={{ y: -6 }}
                className="group rounded-3xl bg-white p-6 sm:p-8 border border-black/[0.06] shadow-[0_12px_40px_rgba(17,17,20,0.04)] hover:shadow-[0_24px_60px_rgba(17,17,20,0.09)] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6 sm:mb-8">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold tracking-tight text-[#111114] mb-3 flex items-center justify-between">
                    {item.title}
                    <ArrowUpRight className="w-4 h-4 text-zinc-300 group-hover:text-[#111114] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </h3>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs font-mono text-zinc-500">
                  <span>{item.metric}</span>
                  <span className="w-2 h-2 rounded-full bg-[#2DD4BF]" />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Real T-Shirt & Apparel Photography Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {realGarmentShots.map((shot) => (
            <div
              key={shot.caption}
              className="group relative rounded-2xl overflow-hidden aspect-[16/10] bg-zinc-200 shadow-xs"
            >
              <img
                src={shot.src}
                alt={shot.caption}
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end p-4">
                <span className="text-xs font-medium text-white tracking-wide">
                  {shot.caption}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}