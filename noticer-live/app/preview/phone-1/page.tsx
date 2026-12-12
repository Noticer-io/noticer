// Review only: phone hero direction 1, "Run the check". Desktop is unchanged. Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroDemo } from "@/components/front/Heroes";
import { PhoneCheck } from "@/components/front/PhoneHeroes";

export const metadata: Metadata = { title: "Noticer phone hero preview: Run the check", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroDemo phone={<PhoneCheck />} />} hc demo={false} />;
}
