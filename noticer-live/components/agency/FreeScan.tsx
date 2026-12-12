"use client";
// The free scan and the Silent Failure Report (Dec 2026 offer).
//   1. Connect n8n.  2. Connect HubSpot.  3. Noticer judges the last 7 days of runs through the
//   same fixed rules as every run, and the scan shows the counts and one full DISPROVED receipt.
//   The rest of the receipts, and the report link for the client, come with the paid report.
// Nothing here decides a verdict: it only counts and shows what the claims path already judged.
import { useState } from "react";
import { api } from "@/components/watch/client";
import { ConnectN8n } from "./ConnectN8n";

type Verdict = "PROVED" | "DISPROVED" | "INCONCLUSIVE";

export interface ScanClaim {
  id: string;
  kind: "run" | "missed";
  claimed_count: number | null;
  record_id: string | null;
  verdict: Verdict;
  finding: string;
  receipt_id: string | null;
  public_id?: string | null;
  workflow?: string | null;
  client?: string | null;
  created_at: string;
}

export interface Offer {
  reports: string[];
  watching: string[];
  scan_days: number;
  report_price: number;
  watch_price: number;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.toTimeString().slice(0, 5)}`;
};

const card = "rounded-xl border border-[var(--nt-line)] bg-white";
const btn = "cursor-pointer rounded-lg bg-[var(--nt-ink)] px-5 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60";
const quiet = "cursor-pointer rounded-lg border border-[var(--nt-line)] bg-white px-4 py-2 text-[14px] text-[var(--nt-ink)] transition-colors hover:border-[var(--nt-ink)] disabled:opacity-60";
const kicker = "text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--nt-ink-3)]";

function Step({ n, done, title, children }: { n: number; done: boolean; title: string; children?: React.ReactNode }) {
  return (
    <li className={`${card} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[14px] font-medium ${done ? "bg-[var(--nt-proved-bg)] text-[var(--nt-proved)]" : "border border-[var(--nt-line)] text-[var(--nt-ink-2)]"}`}
        >
          {done ? "✓" : n}
        </span>
        <h2 className="text-[18px] font-medium">
          {title}
          {done && <span className="sr-only"> (done)</span>}
        </h2>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </li>
  );
}

/** Where a checkout button leads. Tells the agency plainly when checkout is not open yet. */
export function useOfferCheckout(setNotice: (s: string) => void) {
  const [busy, setBusy] = useState<"" | "report" | "watch">("");
  const go = async (what: "report" | "watch", client: string) => {
    setBusy(what);
    const r = await api<{ url?: string; not_ready?: boolean }>("/api/agency/offer-checkout", { body: { what, client } });
    setBusy("");
    if (r.ok && r.data.url) return window.location.assign(r.data.url);
    setNotice(r.data.error ?? "Checkout could not be started. Please try again in a minute.");
  };
  return { busy, go };
}

export function FreeScan(props: {
  offer: Offer;
  claims: ScanClaim[];
  client: string;
  n8nConnected: boolean;
  hubspotConnected: boolean;
  hubBusy: boolean;
  onConnectHubspot: () => void;
  onConnected: () => void;
  setNotice: (s: string) => void;
}) {
  const { offer, claims, client, n8nConnected, hubspotConnected } = props;
  const { busy, go } = useOfferCheckout(props.setNotice);
  // The window the counts cover: the scan's days, up to the newest check.
  const newest = claims.reduce((m, c) => Math.max(m, Date.parse(c.created_at) || 0), 0);
  const since = newest - offer.scan_days * 86_400_000;
  const runs = claims.filter((c) => c.kind === "run" && Date.parse(c.created_at) >= since);
  const count = (v: Verdict) => runs.filter((c) => c.verdict === v).length;
  const misses = runs.filter((c) => c.verdict === "DISPROVED");
  const first = misses[misses.length - 1] ?? null; // oldest miss: the first one found
  const locked = misses.filter((c) => c !== first);
  const hubspotChecked = runs.some((c) => c.record_id);
  const scanning = n8nConnected && runs.length === 0;

  return (
    <section aria-labelledby="scan-title">
      <p className={kicker}>Free scan</p>
      <h1 id="scan-title" className="nt-display mt-3 max-w-[20em] text-[36px] leading-[1.08] sm:text-[48px]">
        Find the n8n runs that said success but never reached HubSpot.
      </h1>
      <p className="mt-4 max-w-[38em] text-[17px] leading-relaxed text-[var(--nt-ink-2)]">
        Noticer checks each run from the last {offer.scan_days} days against the real HubSpot record and signs a receipt for every miss. Free for one client. Read only: nothing in your n8n or HubSpot changes.
      </p>

      <ol className="mt-8 grid gap-4">
        <Step n={1} done={n8nConnected} title={n8nConnected ? "n8n connected" : "Connect n8n"}>
          {!n8nConnected && <ConnectN8n bare onDone={props.onConnected} />}
        </Step>
        <Step n={2} done={hubspotConnected} title={hubspotConnected ? "HubSpot connected" : "Connect HubSpot"}>
          {!hubspotConnected && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-[var(--nt-ink-2)]">One approval on HubSpot&rsquo;s own screen. Noticer only reads whether a contact exists.</p>
              <button type="button" className={btn} disabled={props.hubBusy} onClick={props.onConnectHubspot}>
                {props.hubBusy ? "Opening HubSpot…" : "Connect HubSpot"}
              </button>
            </div>
          )}
        </Step>
        <Step n={3} done={runs.length > 0} title="See what was missed">
          {!n8nConnected ? (
            <p className="text-[15px] text-[var(--nt-ink-2)]">Your results show here after step 1.</p>
          ) : scanning ? (
            <p role="status" className="text-[15px] text-[var(--nt-ink-2)]">
              Checking your runs now. Results show here within about 5 minutes, and this page updates by itself.
              {!hubspotConnected && " Connect HubSpot so each contact a run claims can be looked up."}
            </p>
          ) : null}
        </Step>
      </ol>

      {runs.length > 0 && (
        <div className="mt-10">
          <h2 className="nt-display text-[30px]">Last {offer.scan_days} days for {client}</h2>
          <dl className="mt-4 grid grid-cols-3 gap-3">
            {([
              ["DISPROVED", "Missed", "text-[var(--nt-problem)]"],
              ["PROVED", "Proved", "text-[var(--nt-proved)]"],
              ["INCONCLUSIVE", "Not certified", "text-[var(--nt-caution)]"],
            ] as const).map(([v, word, tone]) => (
              <div key={v} className={`${card} p-4 sm:p-5`}>
                <dt className="text-[13px] text-[var(--nt-ink-2)]">{word}</dt>
                <dd className={`nt-display mt-1 text-[36px] leading-none sm:text-[44px] ${tone}`}>{count(v)}</dd>
              </div>
            ))}
          </dl>
          {!hubspotChecked && (
            <p className="mt-3 text-[14px] text-[var(--nt-ink-2)]">
              None of these runs named a HubSpot contact, so the counts come from run results and timing only.
            </p>
          )}

          {first ? (
            <article className={`${card} mt-6 p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-[var(--nt-problem-bg)] px-2.5 py-0.5 text-[13px] font-medium text-[var(--nt-problem)]">Missed</span>
                <span className="text-[13px] text-[var(--nt-ink-2)]">Checked {when(first.created_at)}</span>
              </div>
              <p className="mt-4 text-[17px] font-medium">{first.workflow ?? "Workflow"}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--nt-ink-2)]">{first.finding}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {first.public_id && (
                  <a href={`/r/${first.public_id}`} target="_blank" rel="noreferrer" className={btn}>
                    Open this receipt
                  </a>
                )}
                {first.receipt_id && (
                  <a href={`/receipts/${first.receipt_id}`} target="_blank" rel="noreferrer" className={quiet}>
                    Signed record
                  </a>
                )}
              </div>
            </article>
          ) : (
            <p className={`${card} mt-6 p-6 text-[16px]`}>No misses in the last {offer.scan_days} days. Every run that named a result was checked.</p>
          )}

          {locked.length > 0 && (
            <div className={`${card} mt-4 overflow-hidden`}>
              <p className="border-b border-[var(--nt-line-2)] px-5 py-3 text-[14px] text-[var(--nt-ink-2)]">
                {locked.length} more miss{locked.length === 1 ? "" : "es"}, each with a signed receipt, in the full report
              </p>
              <ul>
                {locked.slice(0, 5).map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 border-b border-[var(--nt-line-2)] px-5 py-3 last:border-b-0">
                    <span className="truncate">{c.workflow ?? "Workflow"}</span>
                    <span className="shrink-0 text-[13px] text-[var(--nt-ink-3)]">{when(c.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {misses.length > 0 ? (
            <div className="mt-8 flex flex-col gap-6 rounded-xl bg-[var(--nt-ink)] p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
              <div className="max-w-[34em]">
                <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#A29F97]">Silent Failure Report</p>
                <p className="nt-display mt-3 text-[30px] leading-[1.1] sm:text-[36px]">${offer.report_price} for {client}, one time</p>
                <p className="mt-3 text-[15px] leading-relaxed text-[#C9C6BE]">
                  Every miss with its signed receipt, and a report link in your name to forward to your client. Refunded in full if the report shows no misses.
                </p>
              </div>
              <button type="button" className="shrink-0 cursor-pointer rounded-lg bg-white px-6 py-3 text-[16px] font-medium text-[var(--nt-ink)] transition-opacity hover:opacity-90 disabled:opacity-60" disabled={busy === "report"} onClick={() => go("report", client)}>
                {busy === "report" ? "Opening…" : "Unlock the full report"}
              </button>
            </div>
          ) : (
            <WatchOffer offer={offer} client={client} busy={busy === "watch"} onGo={() => go("watch", client)} />
          )}
        </div>
      )}
    </section>
  );
}

export function WatchOffer({ offer, client, busy, onGo }: { offer: Offer; client: string; busy: boolean; onGo: () => void }) {
  return (
    <div className={`${card} mt-8 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8`}>
      <div className="max-w-[34em]">
        <p className={kicker}>Keep Watching</p>
        <p className="mt-2 text-[20px] font-medium">Catch the next miss the day it happens</p>
        <p className="mt-1 text-[15px] text-[var(--nt-ink-2)]">
          Every new run of {client} checked as it happens, an alert on the first miss, and a signed monthly report for the client. ${offer.watch_price} a month. Cancel any time.
        </p>
      </div>
      <button type="button" className={btn} disabled={busy} onClick={onGo}>
        {busy ? "Opening…" : `Keep watching, $${offer.watch_price} a month`}
      </button>
    </div>
  );
}
