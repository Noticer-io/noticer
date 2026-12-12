// Review only: hero direction "Receipt first". Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroReceipt } from "@/components/front/Heroes";

export const metadata: Metadata = { title: "Noticer hero preview: Receipt first", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroReceipt />} hc />;
}
