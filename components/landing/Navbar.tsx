"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "#top" },
  { label: "Platform", href: "#platform" },
  { label: "Workflow", href: "#workflow" },
  { label: "Garments", href: "#garments" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#111114]/85 backdrop-blur-xl border-b border-white/10 py-3.5"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Brand Mark */}
        <Link href="#top" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-white text-[#111114] flex items-center justify-center font-bold tracking-tighter text-lg transition-transform duration-300 group-hover:rotate-6">
            N
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">
            nexora
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 border border-white/10">
            Studio 1.0
          </span>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-zinc-400 hover:text-white transition-colors relative py-1 group"
            >
              {item.label}
              <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-[#A78BFA] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* Right Actions (Matching your UI sample) */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-200 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 transition-all"
          >
            View dashboard
          </Link>
          <Link
            href="/editor"
            className="px-4 py-2 rounded-lg text-sm font-semibold text-[#111114] bg-[#A78BFA] hover:bg-[#b79fff] transition-all inline-flex items-center gap-1.5 shadow-[0_0_25px_rgba(167,139,250,0.3)]"
          >
            Start designing
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-zinc-300 hover:bg-white/10"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="md:hidden bg-[#141418] border-b border-white/10 px-6 py-5 space-y-4"
        >
          <div className="flex flex-col space-y-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm text-zinc-300 hover:text-white py-1"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            <Link
              href="/dashboard"
              className="w-full text-center py-2.5 rounded-lg text-sm font-medium text-white border border-white/15"
            >
              View dashboard
            </Link>
            <Link
              href="/editor"
              className="w-full text-center py-2.5 rounded-lg text-sm font-semibold text-[#111114] bg-[#A78BFA]"
            >
              Start designing
            </Link>
          </div>
        </motion.div>
      )}
    </motion.header>
  );
}