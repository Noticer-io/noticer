"use client";
// SYNTHETIC: made up runs, to show each state of the free scan. Nothing here is real.
import { useState } from "react";
import { FreeScan, WatchOffer, type Offer, type ScanClaim } from "@/components/agency/FreeScan";

const OFFER: Offer = { reports: [], watching: [], scan_days: 7, report_price: 149, watch_price: 49 };
const BASE = Date.parse("2026-12-12T20:00:00Z");
const ago = (h: number) => new Date(BASE - h * 3_600_000).toISOString();
const claim = (i: number, verdict: ScanClaim["verdict"], workflow: string, finding: string, h: number): ScanClaim => ({
  id: `s${i}`, kind: "run", claimed_count: 1, record_id: String(9000 + i), verdict, finding, receipt_id: null, public_id: null, workflow, client: "Acme Dental", created_at: ago(h),
});
const CLAIMS: ScanClaim[] = [
  claim(1, "PROVED", "New leads to HubSpot", "Verified: 1 item claimed; record 9001 confirmed in HubSpot.", 1),
  claim(2, "DISPROVED", "Webinar signups to HubSpot", "HubSpot has no record 9002, so the claimed result never landed.", 2),
  claim(3, "PROVED", "New leads to HubSpot", "Verified: 1 item claimed; record 9003 confirmed in HubSpot.", 3),
  claim(4, "INCONCLUSIVE", "Demo requests to HubSpot", "HubSpot could not be read (HubSpot asked Noticer to slow down), so the record was not checked. Missing evidence is never counted as success.", 4),
  claim(5, "DISPROVED", "New leads to HubSpot", "HubSpot has no record 9005, so the claimed result never landed.", 5),
  claim(6, "DISPROVED", "Webinar signups to HubSpot", "HubSpot has no record 9006, so the claimed result never landed.", 6),
];

export function ScanPreview() {
  const [state, setState] = useState<"start" | "scanning" | "results" | "clean">("results");
  const [notice, setNotice] = useState("");
  const tabs = [["start", "Before connecting"], ["scanning", "Scanning"], ["results", "Misses found"], ["clean", "No misses"]] as const;
  return (
    <div className="nt-page board-page min-h-screen">
      <div className="border-b border-[var(--nt-line)] bg-white px-5 py-3 text-[14px]">
        <b>SYNTHETIC preview.</b> Made up runs to show each screen. Buttons here do nothing real.
        <div className="mt-2 flex flex-wrap gap-2">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" onClick={() => setState(id)} className={`cursor-pointer rounded-full border px-3 py-1 ${state === id ? "border-[var(--nt-ink)] bg-[var(--nt-ink)] text-white" : "border-[var(--nt-line)]"}`}>{label}</button>
          ))}
        </div>
      </div>
      <main className="mx-auto w-full max-w-[1080px] space-y-10 px-5 py-10 sm:px-8 sm:py-14">
        {notice && <p role="status" className="rounded-lg border border-[var(--nt-line)] bg-white px-4 py-3 text-[15px]">{notice}</p>}
        <FreeScan
          offer={OFFER}
          claims={state === "results" ? CLAIMS : state === "clean" ? CLAIMS.filter((c) => c.verdict !== "DISPROVED") : []}
          client="Acme Dental"
          n8nConnected={state !== "start"}
          hubspotConnected={state === "results" || state === "clean"}
          hubBusy={false}
          onConnectHubspot={() => setNotice("Preview: this would open HubSpot's own approval screen.")}
          onConnected={() => setState("scanning")}
          setNotice={setNotice}
        />
        {state === "results" && <WatchOffer offer={OFFER} client="Acme Dental" busy={false} onGo={() => setNotice("Preview: this would open checkout.")} />}
      </main>
    </div>
  );
}
