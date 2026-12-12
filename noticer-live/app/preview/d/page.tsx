// Review only: the clickable dashboard is the hero. Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroDemo } from "@/components/front/Heroes";

export const metadata: Metadata = { title: "Noticer hero preview: Dashboard first", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroDemo />} hc demo={false} />;
}
