// The pricing section of the front door, also the whole of /pricing.
// The Silent Failure Report offer (Dec 2026): a free scan, a one time report per client, and an
// optional monthly watch per client.
import { OFFER } from "@/lib/offer";
import { QueryNotice } from "./FrontEffects";

export const SIGNUP = "/login?mode=signup&next=/app/agency";

const TIERS = [
  {
    id: "scan",
    name: "Free scan",
    price: "$0",
    per: "",
    hl: "",
    covers: `Last ${OFFER.scanDays} days of one client's n8n runs`,
    lines: ["Counts of proved, missed and not certified runs", "One missed run shown in full, with its signed receipt", "Read only access to n8n and HubSpot"],
    cta: "Run a free scan",
  },
  {
    id: "report",
    name: "Silent Failure Report",
    price: `$${OFFER.reportPrice}`,
    per: " one time",
    hl: "Per client",
    covers: "Every run n8n still holds for that client",
    lines: ["Every miss with its signed receipt", "Which workflow, which run, what was missing", "A report link in your name to forward to the client", "Refunded in full if it shows no misses"],
    cta: "Start with the free scan",
  },
  {
    id: "watch",
    name: "Keep Watching",
    price: `$${OFFER.watchPrice}`,
    per: " /mo",
    hl: "Per client",
    covers: "Every new run of that client, checked as it happens",
    lines: ["An alert on the first miss", "A signed monthly report for the client", "Cancel any time"],
    cta: "Start with the free scan",
  },
] as const;

export function PricingSection({ heading = "h2" }: { heading?: "h1" | "h2" }) {
  const H = heading;
  return (
    <section className="soft" id="price">
      <div className="wrap rv">
        <p className="kick">Pricing</p>
        <H className="h2" style={{ marginTop: 10 }}>See the misses first. Pay only to keep the proof.</H>
        <p style={{ marginTop: 10 }}>The scan is free for one client and needs no card. The report and the watch are priced per client.</p>
      </div>
      <QueryNotice />
      <div className="tiers t3 rv">
        {TIERS.map((t) => (
          <div className={`tier${t.id === "report" ? " hi" : ""}`} key={t.id}>
            <span className="hl">{t.hl}</span>
            <span className="tn">{t.name}</span>
            <span className="tp">{t.price}<small>{t.per}</small></span>
            <p className="tw">{t.covers}</p>
            <ul className="tl tl-plain">
              {t.lines.map((l) => <li key={l}><span>{l}</span></li>)}
            </ul>
            <a className="tb" href={SIGNUP}>{t.cta}</a>
          </div>
        ))}
      </div>
      <div className="pnotes rv">
        <p className="all">Works today with n8n workflows that create or update HubSpot contacts. Prices in US dollars.</p>
      </div>
    </section>
  );
}
