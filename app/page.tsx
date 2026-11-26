import Navbar from "@/components/landing/Navbar";
import HeroWorkspace from "@/components/landing/HeroWorkspace";
import ProcessBento from "@/components/landing/ProcessBento";
import InteractiveWorkflow from "@/components/landing/InteractiveWorkflow";
import GarmentShowcase from "@/components/landing/GarmentShowcase";
import ProductionAndAi from "@/components/landing/ProductionAndAi";
import PricingSection from "@/components/landing/PricingSection";
import Footer from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#111114] text-white">
      <Navbar />
      <HeroWorkspace />
      <ProcessBento />
      <InteractiveWorkflow />
      <GarmentShowcase />
      <ProductionAndAi />
      <PricingSection />
      <Footer />
    </main>
  );
}