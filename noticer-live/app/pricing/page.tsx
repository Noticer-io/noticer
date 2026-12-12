// Pricing: the same three offers as the front door (Silent Failure Report, Dec 2026).
import type { Metadata } from "next";
import { Footer, Nav } from "@/components/front/FrontDoor";
import { FrontEffects } from "@/components/front/FrontEffects";
import { PricingSection } from "@/components/front/Pricing";
import "@/components/front/front.css";

export const metadata: Metadata = {
  title: "Pricing · Noticer",
  description: "A free scan of one client's n8n runs. The Silent Failure Report is $149 one time per client. Keep Watching is $49 a month per client.",
};

export default function PricingPage() {
  return (
    <div className="fd">
      <Nav />
      <main>
        <PricingSection heading="h1" />
      </main>
      <Footer />
      <FrontEffects />
    </div>
  );
}
