// Review only: hero direction "Said versus found". Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroVersus } from "@/components/front/Heroes";

export const metadata: Metadata = { title: "Noticer hero preview: Said versus found", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroVersus />} hc />;
}
