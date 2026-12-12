// Three hero directions for review (2026-12-12). Not linked from the site. Each one leads with the
// real signed receipt, uses dark text only, and keeps the live page's system font and blue.
import type { ReactNode } from "react";
import { Slip } from "@/components/receipt/Slip";
import { SAMPLE } from "@/lib/receipt/model";
import { SIGNUP } from "./Pricing";
import { DemoWindow, PhoneDemo } from "./DemoWindow";
import "./heroes.css";

function Ctas() {
  return (
    <div className="hx-ctas">
      <a className="hx-btn" href={SIGNUP}>Start free pilot</a>
      <a className="hx-link" href="/live">See the live public audit</a>
    </div>
  );
}

/* A: the receipt is the hero. Words on the left, the signed slip on the right. */
export function HeroReceipt() {
  return (
    <section className="hx hx-a">
      <div className="hx-in">
        <div className="hx-copy">
          <p className="hx-for">For automation agencies on n8n, Make and Zapier</p>
          <h1 className="hx-h">Every run checked. Every failure signed for.</h1>
          <p className="hx-sub">
            Your workflow says success. Noticer looks in the CRM, the inbox or the sheet to see if the work really
            arrived. When it did not, your team gets a signed receipt in Slack before your client notices.
          </p>
          <Ctas />
          <dl className="hx-facts">
            <div><dt>Caught</dt><dd>11:00</dd></div>
            <div><dt>Team told</dt><dd>11:01</dd></div>
            <div><dt>Fixed</dt><dd>11:22</dd></div>
          </dl>
        </div>
        <div className="hx-paper">
          <Slip s={SAMPLE} tz="UTC" sample />
        </div>
      </div>
    </section>
  );
}

const LEDGER: [string, string, string, string, "ok" | "bad" | "mid"][] = [
  ["Lead capture to CRM", "Brightline Dental", "14", "0", "bad"],
  ["Invoice to QuickBooks", "Harbor Physio", "6", "6", "ok"],
  ["Shopify order sync", "Juniper and Oak", "38", "38", "ok"],
  ["Appointment reminders", "Harbor Physio", "64", "64", "ok"],
  ["New client onboarding", "Fieldstone Realty", "1", "1", "ok"],
];
const VERDICT = { ok: "Proved", bad: "Caught", mid: "Not confirmed" };

/* B: an audit statement. The hero is the document you hand a client. */
export function HeroStatement() {
  return (
    <section className="hx hx-b">
      <div className="hx-in">
        <div className="hx-copy">
          <h1 className="hx-h">Hand your clients a statement, not a promise.</h1>
          <p className="hx-sub">
            Noticer checks every n8n, Make and Zapier run against the real destination and signs the result. You
            hear about failures first. Your clients get proof every month.
          </p>
          <Ctas />
        </div>
        <div className="hx-sheet" role="img" aria-label="Sample verification statement: 186 runs reported success, 185 confirmed, 1 failure caught and fixed in 22 minutes">
          <div className="hx-sh-top">
            <span className="hx-sh-brand">
              <svg viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="6" fill="#0066CC" /><path d="M7.5 13.4l3.6 3.6 7.4-7.8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Verification statement
            </span>
            <span>Sample</span>
          </div>
          <p className="hx-sh-who">Northpeak Automation<br /><span>Thursday 11 December 2026</span></p>
          <div className="hx-sh-sum">
            <div><b>186</b><span>runs reported success</span></div>
            <div><b>185</b><span>confirmed where the work lands</span></div>
            <div className="bad"><b>1</b><span>caught and fixed in 22 minutes</span></div>
          </div>
          <table className="hx-sh-tab">
            <thead><tr><th>Workflow</th><th className="cl">Client</th><th className="n">Said</th><th className="n">Found</th><th>Result</th></tr></thead>
            <tbody>
              {LEDGER.map(([w, c, s, f, v]) => (
                <tr key={w + c} className={v}>
                  <td>{w}</td><td className="cl">{c}</td><td className="n">{s}</td><td className="n">{f}</td><td className="v">{VERDICT[v]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="hx-sh-sig">Signed by Noticer. Every line links to its own receipt.</p>
          <div className="hx-sh-slip"><Slip s={SAMPLE} tz="UTC" sample /></div>
        </div>
      </div>
    </section>
  );
}

/* C: said versus found. The failure itself is the headline. */
export function HeroVersus() {
  return (
    <section className="hx hx-c">
      <div className="hx-in">
        <div className="hx-copy">
          <p className="hx-for">Thursday, 11:00, Brightline Dental</p>
          <h1 className="hx-h hx-vs">
            <span>n8n said 14 leads were added.</span>
            <span className="zero">HubSpot had 0.</span>
          </h1>
          <p className="hx-sub">
            Noticer caught it in the same minute, told the team in Slack at 11:01, and confirmed the fix at 11:22. The
            client never knew. That is what we do for every run you send us.
          </p>
          <Ctas />
        </div>
        <div className="hx-paper">
          <Slip s={SAMPLE} tz="UTC" sample />
        </div>
      </div>
    </section>
  );
}

/* D: the dashboard is the hero. A short line on top, then the working sample dashboard.
   Desktop gets the full window; phones get the full screen version they can tap through. */
export function HeroDemo({ phone }: { phone?: ReactNode } = {}) {
  return (
    <section className={`hx hx-d${phone ? " hx-d-alt" : ""}`}>
      <div className="hx-d-top">
        <h1 className="hx-d-h">See what really landed.</h1>
        <p className="hx-d-sub">Noticer checks every n8n, Make and Zapier run where the work should arrive.</p>
        <div className="hx-d-ctas"><Ctas /></div>
      </div>
      <p className="hx-d-try">
        <span className="hx-d-dot" aria-hidden="true" />
        <b>Try the interactive interface</b>
        <span className="hx-d-how hx-d-how-d">Click any notice to open its receipt. Sample data.</span>
        <span className="hx-d-how hx-d-how-m">Tap any notice to open its receipt.</span>
      </p>
      <div className="hx-d-win"><DemoWindow /></div>
      {phone ?? (
        <>
          <PhoneDemo />
          <div className="hx-d-ctas-m"><Ctas /></div>
        </>
      )}
    </section>
  );
}
