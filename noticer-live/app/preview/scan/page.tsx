// Review only: the free scan screens with SYNTHETIC data, so they can be looked at without an
// account. Not linked from the site and kept out of search. No data here is real.
import type { Metadata } from "next";
import { ScanPreview } from "./ScanPreview";

export const metadata: Metadata = { title: "Noticer free scan preview (SYNTHETIC)", robots: { index: false, follow: false } };

export default function Page() {
  return <ScanPreview />;
}
