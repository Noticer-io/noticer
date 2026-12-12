// Review only: hero direction "Audit statement". Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroStatement } from "@/components/front/Heroes";

export const metadata: Metadata = { title: "Noticer hero preview: Audit statement", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroStatement />} hc />;
}
