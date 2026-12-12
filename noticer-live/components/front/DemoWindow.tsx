"use client";
// The dashboard inside the computer on the front door. A visitor can click any notice and see its
// detail, and open the raw record. Sample data only: nothing here calls the backend.
import { useRef, useState } from "react";

type V = "ok" | "mid" | "bad";
type Note = [string, string];
type Notice = {
  v: V; workflow: string; client: string; time: string; result: string; ref: string;
  said: number; found: number | null; extra?: string; notes: Note[];
};

const RED = "#FF3B30", BLUE = "#007AFF", GREEN = "#34C759", ORANGE = "#FF9500";

const NOTICES: Notice[] = [
  { v: "bad", workflow: "Lead capture to CRM", client: "Brightline Dental", time: "11:00", result: "0 of 14", ref: "R-73143", said: 14, found: 0, extra: "Slack alert sent",
    notes: [[RED, "n8n said 14 leads were added. The CRM had 0."], [BLUE, "11:01 Slack alert sent to #client-alerts."], [GREEN, "Fixed 11:22, before the client noticed."]] },
  { v: "ok", workflow: "Invoice to QuickBooks", client: "Harbor Physio", time: "10:50", result: "6 of 6", ref: "R-73139", said: 6, found: 6,
    notes: [[GREEN, "Make said 6 invoices were created. QuickBooks had all 6."]] },
  { v: "ok", workflow: "Shopify order sync", client: "Juniper & Oak", time: "10:45", result: "38 of 38", ref: "R-73131", said: 38, found: 38,
    notes: [[GREEN, "Zapier said 38 orders were synced. The sheet had all 38."]] },
  { v: "mid", workflow: "Weekly client report", client: "Fieldstone Realty", time: "09:00", result: "Not confirmed", ref: "R-73102", said: 1, found: null,
    notes: [[ORANGE, "The report was sent, but delivery could not be confirmed yet."], [BLUE, "Noticer will check again on the next run."]] },
  { v: "ok", workflow: "Appointment reminders", client: "Harbor Physio", time: "08:15", result: "64 of 64", ref: "R-73088", said: 64, found: 64,
    notes: [[GREEN, "n8n said 64 reminders went out. All 64 were delivered."]] },
  { v: "ok", workflow: "Lead capture to CRM", client: "Brightline Dental", time: "08:00", result: "9 of 9", ref: "R-73081", said: 9, found: 9,
    notes: [[GREEN, "n8n said 9 leads were added. The CRM had all 9."]] },
  { v: "ok", workflow: "New client onboarding", client: "Fieldstone Realty", time: "07:30", result: "1 of 1", ref: "R-73064", said: 1, found: 1,
    notes: [[GREEN, "The welcome pack and folder were both found."]] },
];

const HEAD: Record<V, [string, string]> = {
  ok: ["Proved", "The claimed result was found."],
  mid: ["Inconclusive", "The result could not be confirmed yet."],
  bad: ["Disproved", "The claimed result was not found."],
};

function Mark({ v }: { v: V }) {
  if (v === "mid")
    return <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={ORANGE} /><path d="M8 14h12" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
  if (v === "ok")
    return <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={GREEN} /><path d="M8.2 14.4l3.8 3.8 7.8-8.2" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  return <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill={RED} /><path d="M9.5 9.5l9 9M18.5 9.5l-9 9" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>;
}

function raw(n: Notice) {
  return JSON.stringify({
    reference: n.ref, sample: true, workflow: n.workflow, client: n.client, time: `today ${n.time}`,
    claimed: n.said, found: n.found, verdict: HEAD[n.v][0].toLowerCase(), signed: n.v !== "mid",
  }, null, 2);
}

export function DemoWindow() {
  const [i, setI] = useState(0);
  const [showRaw, setShowRaw] = useState(false);
  const n = NOTICES[i];
  const pick = (k: number) => { setI(k); setShowRaw(false); };
  return (
    <div className="win demo">
      <div className="wbar"><span>Noticer Receipt Log</span><i /><i /><i /></div>
      <div className="wbody">
        <div className="wlist">
          <div className="wh"><b>Notices</b><span className="spill">Sample</span></div>
          <p className="wsub">Northpeak Automation · 186 checked today</p>
          <div className="wg">Today</div>
          <div role="listbox" aria-label="Sample notices" onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); pick(Math.min(i + 1, NOTICES.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); pick(Math.max(i - 1, 0)); }
          }}>
            {NOTICES.map((x, k) => (
              <button type="button" role="option" aria-selected={k === i} key={k} className={`r${k === i ? " sel" : ""}`} onClick={() => pick(k)}>
                <span className="m"><Mark v={x.v} /></span>
                <span><b>{x.workflow}</b><small>{x.client} · {x.time}{x.extra ? ` · ${x.extra}` : ""}</small></span>
                <em className={x.v === "bad" ? "bad" : undefined}>{x.result}</em>
              </button>
            ))}
          </div>
          <p className="whint">Click any notice to open it</p>
        </div>
        <div className="wrc" aria-live="polite">
          <div className="wrh"><Mark v={n.v} /><h3>{HEAD[n.v][0]}</h3><p>{HEAD[n.v][1]}</p></div>
          {showRaw ? (
            <pre className="wjson" aria-label="Raw record, sample">{raw(n)}</pre>
          ) : (
            <div className="wkv">
              <div><span>Reference</span><span>{n.ref}</span></div>
              <div><span>Result</span><span>{n.found === null ? "Not confirmed" : `${n.found} of ${n.said} found`}</span></div>
              <div><span>Time</span><span>Today, {n.time}</span></div>
              <div><span>Workflow</span><span>{n.workflow}</span></div>
              <div><span>Client</span><span>{n.client}</span></div>
              <div className="wn"><span>Note</span><ul>{n.notes.map(([c, t]) => <li key={t}><i style={{ background: c }} />{t}</li>)}</ul></div>
              <div><span>Signature</span><span className={n.v === "mid" ? "nsig" : "sig"}>{n.v === "mid" ? "Waiting for evidence" : "Valid"}</span></div>
            </div>
          )}
          <button type="button" className="wraw" aria-pressed={showRaw} onClick={() => setShowRaw((s) => !s)}>
            {showRaw ? "Back to details" : "View raw JSON"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The same sample dashboard as a full phone screen: tap a notice, read it, tap back. */
export function PhoneDemo() {
  const [i, setI] = useState<number | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const n = i === null ? null : NOTICES[i];
  const go = (k: number | null) => {
    setI(k); setShowRaw(false);
    const el = box.current;
    if (el && el.getBoundingClientRect().top < 48) el.scrollIntoView({ block: "start" });
  };
  return (
    <div className="pdemo">
      <div className="pd-screen" ref={box} style={{ scrollMarginTop: 48 }}>
        <p className="pd-app">Noticer Receipt Log</p>
        {n === null ? (
          <>
            <div className="pd-top"><b>Notices</b><span className="spill">Sample</span></div>
            <p className="pd-sub">Northpeak Automation · 186 checked today</p>
            <div className="pd-list">
              {NOTICES.map((x, k) => (
                <button type="button" key={k} className="pd-row" onClick={() => go(k)}>
                  <span className="m"><Mark v={x.v} /></span>
                  <span className="t"><b>{x.workflow}</b><small>{x.client} · {x.time}</small></span>
                  <em className={x.v === "bad" ? "bad" : undefined}>{x.result}</em>
                  <span className="chev" aria-hidden="true">›</span>
                </button>
              ))}
            </div>
            <p className="pd-hint">Tap any notice to open it</p>
          </>
        ) : (
          <>
            <button type="button" className="pd-back" onClick={() => go(null)}>‹ Notices</button>
            <div className="pd-head"><Mark v={n.v} /><h3>{HEAD[n.v][0]}</h3><p>{HEAD[n.v][1]}</p></div>
            {showRaw ? (
              <pre className="pd-json" aria-label="Raw record, sample">{raw(n)}</pre>
            ) : (
              <dl className="pd-kv">
                <div><dt>Result</dt><dd>{n.found === null ? "Not confirmed" : `${n.found} of ${n.said} found`}</dd></div>
                <div><dt>Workflow</dt><dd>{n.workflow}</dd></div>
                <div><dt>Client</dt><dd>{n.client}</dd></div>
                <div><dt>Time</dt><dd>Today, {n.time}</dd></div>
                <div><dt>Reference</dt><dd>{n.ref}</dd></div>
                <div className="pd-note"><dt>Note</dt><dd><ul>{n.notes.map(([c, t]) => <li key={t}><i style={{ background: c }} />{t}</li>)}</ul></dd></div>
                <div><dt>Signature</dt><dd className={n.v === "mid" ? "nsig" : "sig"}>{n.v === "mid" ? "Waiting for evidence" : "Valid"}</dd></div>
              </dl>
            )}
            <button type="button" className="pd-raw" aria-pressed={showRaw} onClick={() => setShowRaw((s) => !s)}>
              {showRaw ? "Back to details" : "View raw JSON"}
            </button>
          </>
        )}
      </div>
      <p className="pd-more" aria-hidden="true">Keep scrolling <span>⌄</span></p>
    </div>
  );
}
