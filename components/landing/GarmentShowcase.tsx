"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Layers } from "lucide-react";

const garments = [
  {
    name: "Boxy Heavyweight Tee",
    category: "T-shirts",
    panels: "Front · Back · Sleeves · Neck Label",
    gsm: "280 GSM Cotton",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Drop-Shoulder Hoodie",
    category: "Hoodies",
    panels: "Chest · Back · Hood · Kangaroo Pocket",
    gsm: "440 GSM French Terry",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Structured Outerwear",
    category: "Outerwear",
    panels: "Panels · Pocket · Collar · Back Yoke",
    gsm: "Heavy Woven Canvas",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80",
  },
  {
    name: "Fabric & Weave Library",
    category: "Materials & more",
    panels: "Cotton · Piqué · Waffle · Fleece · Mesh",
    gsm: "Knit & Texture Maps",
    image:
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80",
  },
];

export default function GarmentShowcase() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <section
      id="garments"
      className="bg-[#F4F2EE] text-[#111114] pt-20 pb-14 sm:pt-24 lg:pt-32"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-zinc-500">
              Garment Library
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em]">
              Find your starting point.
            </h2>
          </div>

          <Link
            href="/editor"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C3AED] hover:text-[#5B21B6] transition-colors group"
          >
            Explore all garments
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Responsive Garment Photo Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {garments.map((item, idx) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              onMouseEnter={() => setHovered(item.name)}
              onMouseLeave={() => setHovered(null)}
              className="group relative rounded-3xl overflow-hidden aspect-[4/4.6] flex flex-col justify-between p-5 sm:p-6 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 bg-zinc-900"
            >
              {/* Real Garment Photograph */}
              <img
                src={item.image}
                alt={item.category}
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />

              {/* Subtle Editorial Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/25" />

              {/* Top Tag */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-white border border-white/10">
                  {item.gsm}
                </span>
                <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Layers className="w-4 h-4" />
                </span>
              </div>

              {/* Bottom Title & Panel Metadata */}
              <div className="relative z-10 text-white">
                <h3 className="text-xl font-semibold tracking-tight">
                  {item.category}
                </h3>
                <p
                  className={`text-xs text-white/80 mt-1 transition-all duration-300 ${
                    hovered === item.name
                      ? "opacity-100 translate-y-0"
                      : "opacity-80"
                  }`}
                >
                  {item.panels}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}