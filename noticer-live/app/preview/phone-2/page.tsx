// Review only: phone hero direction 2, "The Slack alert". Desktop is unchanged. Not linked from the site and kept out of search.
import type { Metadata } from "next";
import { FrontDoor } from "@/components/front/FrontDoor";
import { HeroDemo } from "@/components/front/Heroes";
import { PhoneAlert } from "@/components/front/PhoneHeroes";

export const metadata: Metadata = { title: "Noticer phone hero preview: The Slack alert", robots: { index: false, follow: false } };

export default function Page() {
  return <FrontDoor hero={<HeroDemo phone={<PhoneAlert />} />} hc demo={false} />;
}
