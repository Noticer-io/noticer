"use client";
// Three phone hero directions for review (2026-12-12). Each one shows on screens 699px wide and under,
// in place of the long tap-through list. Sample data only: nothing here calls the backend.
import { useEffect, useRef, useState } from "react";
// Same address as SIGNUP in ./Pricing, which is server only.
const SIGNUP = "/login?mode=signup&next=/app/agency";
import "./phone-heroes.css";

const RED = "#FF3B30", BLUE = "#007AFF", GREEN = "#34C759", ORANGE = "#FF9500";

function Mark({ v, size = 28 }: { v: "ok" | "mid" | "bad"; size?: number }) {
  const s = { width: size, height: size, display: "block", flex: "none" } as const;
  if (v === "mid")
    return <svg style={s} viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={ORANGE} /><path d="M8 14h12" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
  if (v === "ok")
    return <svg style={s} viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={GREEN} /><path d="M8.2 14.4l3.8 3.8 7.8-8.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return <svg style={s} viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={RED} /><path d="M9.5 9.5l9 9M18.5 9.5l-9 9" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
}

function PhoneCtas() {
  return (
    <div className="ph-ctas">
      <a className="ph-btn" href={SIGNUP}>Start free pilot</a>
      <a className="ph-link" href="/live">See the live public audit</a>
    </div>
  );
}

/* 1. Run the check: one card, one big button. The visitor runs the check and sees 14 become 0. */
export function PhoneCheck() {
  const [stage, setStage] = useState<0 | 1 | 2>(0); // 0 ready, 1 checking, 2 caught
  const [n, setN] = useState(14);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const run = () => {
    if (stage === 1) return;
    if (stage === 2) { setStage(0); setN(14); return; }
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setN(0); setStage(2); return; }
    setStage(1); let k = 14;
    timer.current = setInterval(() => {
      k -= 1; setN(k);
      if (k <= 0) { if (timer.current) clearInterval(timer.current); setStage(2); }
    }, 70);
  };
  return (
    <div className="ph ph-1">
      <div className="ph-card" aria-live="polite">
        <p className="ph-cap"><span>Lead capture to CRM</span><span className="ph-chip">Sample</span></p>
        <div className="ph-vs">
          <div>
            <p className="ph-lab">n8n said</p>
            <p className="ph-num">14</p>
            <p className="ph-unit">leads added</p>
            <p className="ph-ok">✓ Success</p>
          </div>
          <div className={stage === 2 ? "bad" : undefined}>
            <p className="ph-lab">The CRM had</p>
            <p className="ph-num">{stage === 0 ? "?" : n}</p>
            <p className="ph-unit">new leads</p>
            <p className={stage === 2 ? "ph-no" : "ph-wait"}>{stage === 2 ? "✕ Disproved" : stage === 1 ? "Checking" : "Not checked"}</p>
          </div>
        </div>
        {stage === 2 && (
          <ul className="ph-steps">
            <li><i style={{ background: RED }} /><b>11:00</b> Noticer found 0 of 14.</li>
            <li><i style={{ background: BLUE }} /><b>11:01</b> Slack alert sent to the team.</li>
            <li><i style={{ background: GREEN }} /><b>11:22</b> Fixed. The client never knew.</li>
          </ul>
        )}
        <button type="button" className={`ph-run${stage === 2 ? " again" : ""}`} onClick={run} disabled={stage === 1}>
          {stage === 0 ? "Check where the leads landed" : stage === 1 ? "Checking the CRM" : "Run it again"}
        </button>
      </div>
      <PhoneCtas />
    </div>
  );
}

/* 2. The Slack alert: the visitor sees what an agency sees on its own phone, and taps it open. */
export function PhoneAlert() {
  const [open, setOpen] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className="ph ph-2">
      <p className="ph-say">This is the alert your team gets when a run lies.</p>
      <div className="ph-lock">
        <button type="button" className="ph-note-card" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <span className="ph-note-top"><span className="ph-app"><Mark v="bad" size={22} /> Noticer</span><span>now</span></span>
          <b>Lead capture to CRM failed quietly</b>
          <span className="ph-note-body">n8n said 14 leads were added. The CRM had 0. Brightline Dental.</span>
          <span className="ph-note-tap">Tap to open the receipt</span>
        </button>
        <div className="ph-note-card quiet" aria-hidden="true">
          <span className="ph-note-top"><span className="ph-app"><Mark v="ok" size={22} /> Noticer</span><span>10:50</span></span>
          <b>Invoice to QuickBooks proved</b>
          <span className="ph-note-body">6 of 6 found. Harbor Physio.</span>
        </div>
        <p className="ph-chip-line"><span className="ph-chip">Sample</span></p>
      </div>
      <PhoneCtas />
      {open && (
        <div className="ph-sheet-bg" onClick={() => setOpen(false)}>
          <div className="ph-sheet" role="dialog" aria-modal="true" aria-label="Sample receipt" onClick={(e) => e.stopPropagation()}>
            <div className="ph-grab" aria-hidden="true" />
            <button type="button" className="ph-close" ref={close} onClick={() => setOpen(false)}>Done</button>
            <div className="ph-rh"><Mark v="bad" size={56} /><h3>Disproved</h3><p>The claimed result was not found.</p></div>
            <dl className="ph-kv">
              <div><dt>Result</dt><dd>0 of 14 found</dd></div>
              <div><dt>Workflow</dt><dd>Lead capture to CRM</dd></div>
              <div><dt>Client</dt><dd>Brightline Dental</dd></div>
              <div><dt>Time</dt><dd>Today, 11:00</dd></div>
              <div><dt>Signature</dt><dd className="sig">Valid</dd></div>
            </dl>
            <ul className="ph-steps">
              <li><i style={{ background: RED }} /><b>11:00</b> n8n said 14. The CRM had 0.</li>
              <li><i style={{ background: BLUE }} /><b>11:01</b> This alert went to Slack.</li>
              <li><i style={{ background: GREEN }} /><b>11:22</b> Fixed. The client never knew.</li>
            </ul>
            <a className="ph-btn" href={SIGNUP}>Start free pilot</a>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3. Short receipt log: three rows in a framed card. Rows open in place, so nothing jumps. */
const ROWS = [
  { v: "bad" as const, w: "Lead capture to CRM", c: "Brightline Dental · 11:00", r: "0 of 14", said: "n8n said 14 leads were added.", found: "The CRM had 0. Slack alert sent 11:01. Fixed 11:22." },
  { v: "mid" as const, w: "Weekly client report", c: "Fieldstone Realty · 09:00", r: "Not confirmed", said: "The report was sent.", found: "Delivery could not be confirmed yet. Noticer checks again next run." },
  { v: "ok" as const, w: "Invoice to QuickBooks", c: "Harbor Physio · 10:50", r: "6 of 6", said: "Make said 6 invoices were created.", found: "QuickBooks had all 6. Signed receipt saved." },
];
const VERDICT = { ok: "Proved", mid: "Inconclusive", bad: "Disproved" };

export function PhoneLog() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="ph ph-3">
      <div className="ph-log">
        <p className="ph-log-bar"><span>Noticer Receipt Log</span><span className="ph-chip">Sample</span></p>
        {ROWS.map((x, k) => {
          const on = open === k;
          return (
            <div key={k} className={`ph-row${on ? " on" : ""}`}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : k)}>
                <Mark v={x.v} />
                <span className="t"><b>{x.w}</b><small>{x.c}</small></span>
                <em className={x.v === "bad" ? "bad" : undefined}>{x.r}</em>
                <span className="chev" aria-hidden="true">{on ? "⌃" : "⌄"}</span>
              </button>
              {on && (
                <div className="ph-open">
                  <p className={`ph-verdict ${x.v}`}>{VERDICT[x.v]}</p>
                  <p>{x.said}</p>
                  <p>{x.found}</p>
                </div>
              )}
            </div>
          );
        })}
        <p className="ph-log-hint">Tap a row to open or close it.</p>
      </div>
      <PhoneCtas />
    </div>
  );
}
