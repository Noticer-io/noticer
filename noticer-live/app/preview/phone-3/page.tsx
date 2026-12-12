// Review only: phone hero direction 3, "Short receipt log". Desktop is unchanged. Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroDemo } from "@/components/front/Heroes";
import { PhoneLog } from "@/components/front/PhoneHeroes";

export const metadata: Metadata = { title: "Noticer phone hero preview: Short receipt log", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroDemo phone={<PhoneLog />} />} hc demo={false} />;
}
