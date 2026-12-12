"use client";
// The agency dashboard: one place to add the proof step, see each client's workflows,
// and share each client's monthly proof report.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, supabase } from "@/components/watch/client";
import { ConnectN8n } from "./ConnectN8n";
import { FreeScan, WatchOffer, useOfferCheckout, type Offer, type ScanClaim } from "./FreeScan";
import { n8nTemplate } from "./n8n";
import { makeBlueprint } from "./make";
import { Wordmark } from "@/components/brand/Wordmark";

type Verdict = "PROVED" | "DISPROVED" | "INCONCLUSIVE";

interface Feed {
  plan: "free" | "solo" | "agency" | "scale";
  plan_until: string | null;
  /** End of the free Agency trial, while it runs. */
  trial_until?: string | null;
  brand_name: string | null;
  brand_logo_url?: string | null;
  alerts?: { slack_set: boolean; slack_hint: string | null; email_on: boolean; email: string; alert_email?: string | null; alert_email_ready?: boolean };
  limits: { clients: number; workflows: number; checks: number; history_days: number; report_months: number; sweep_minutes: number; white_label: boolean };
  usage?: { month: string; checks: number };
  keys: { id: string; prefix: string; created_at: string; last_used_at: string | null }[];
  clients: { id: string; name: string; share_token: string }[];
  flows: { id: string; client_id: string; name: string; expected_every_minutes: number | null; last_claim_at: string | null; last_verdict: Verdict | null }[];
  claims: (ScanClaim & { flow_id: string })[];
  /** The Silent Failure Report offer: what this account has bought. */
  offer?: Offer;
}

const NO_OFFER: Offer = { reports: [], watching: [], scan_days: 7, report_price: 149, watch_price: 49 };

const PLAN_NAME = { free: "Free", solo: "Solo", agency: "Agency", scale: "Scale" } as const;
/** Where a buyer can write for setup help. Hidden when not set. */
const SUPPORT = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@noticer.io";
const WORD: Record<Verdict, string> = { PROVED: "Verified", DISPROVED: "Problem", INCONCLUSIVE: "Not certified" };
const PILL: Record<Verdict, string> = {
  PROVED: "bg-[var(--nt-proved-bg)] text-[var(--nt-proved)]",
  DISPROVED: "bg-[var(--nt-problem-bg)] text-[var(--nt-problem)]",
  INCONCLUSIVE: "bg-[var(--nt-caution-bg)] text-[var(--nt-caution)]",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (iso: string) => {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.toTimeString().slice(0, 5)}`;
};
const every = (m: number | null) => (m === null ? "no schedule set" : m < 60 ? `every ${m} min` : m % 1440 === 0 ? `every ${m / 1440} day${m === 1440 ? "" : "s"}` : `every ${Math.round(m / 60)} h`);

function Pill({ v }: { v: Verdict | null }) {
  if (!v) return <span className="rounded-full bg-[var(--nt-line-2)] px-2.5 py-0.5 text-[13px] text-[var(--nt-ink-2)]">No runs yet</span>;
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${PILL[v]}`}>{WORD[v]}</span>;
}

/** Checks used this month against the plan. Going over never stops anything. */
function UsageMeter({ used, limit }: { used: number; limit: number }) {
  const pct = limit > 0 ? used / limit : 0;
  const color = pct >= 1 ? "var(--nt-problem)" : pct >= 0.8 ? "var(--nt-caution)" : "var(--nt-ink)";
  return (
    <div className="mt-4">
      <div className="flex justify-between text-[13px] text-[var(--nt-ink-2)]">
        <span>Checks this month</span>
        <span>{used.toLocaleString("en-US")} of {limit.toLocaleString("en-US")}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--nt-line-2)]" role="progressbar" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-label="Checks used this month">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct * 100)}%`, background: color }} />
      </div>
      {pct >= 1 ? (
        <p className="mt-2 text-[13px] text-[var(--nt-problem)]">You have used this month&apos;s checks. Nothing stops: checking carries on, and you can move up a plan for next month.</p>
      ) : pct >= 0.8 ? (
        <p className="mt-2 text-[13px] text-[var(--nt-caution)]">You have used {Math.floor(pct * 100)}% of this month&apos;s checks. Nothing stops if you go over.</p>
      ) : null}
    </div>
  );
}

export function AgencyDashboard() {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [clientLabel, setClientLabel] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [brand, setBrand] = useState("");
  const [logo, setLogo] = useState("");
  const [slack, setSlack] = useState("");
  const [alertTo, setAlertTo] = useState("");
  const [busy, setBusy] = useState("");
  const [copied, setCopied] = useState("");
  const [origin, setOrigin] = useState("https://noticer.io");
  const [want, setWant] = useState<string | null>(null);
  const [view, setView] = useState<"home" | "plans" | "account">("home");
  const [conns, setConns] = useState<{ id: string; provider: string; label: string; last_ok_at: string | null }[] | null>(null);
  const [hubBusy, setHubBusy] = useState(false);
  const offerCheckout = useOfferCheckout(setNotice);

  const load = useCallback(async () => {
    const r = await api<Feed>("/api/agency/feed");
    if (r.status === 401) {
      window.location.replace("/login?next=/app/agency");
      return;
    }
    if (!r.ok) {
      setNotice(r.data.error ?? "The dashboard could not be loaded.");
      return;
    }
    setFeed(r.data);
    setBrand((b) => b || r.data.brand_name || "");
    setLogo((l) => l || r.data.brand_logo_url || "");
  }, []);

  const loadConns = useCallback(async () => {
    const r = await api<{ connections?: { id: string; provider: string; label: string; last_ok_at: string | null }[] }>("/api/v1/connections");
    if (r.ok) setConns(r.data.connections ?? []);
  }, []);

  useEffect(() => {
    setOrigin(window.location.origin);
    (async () => {
      const { data } = await supabase().auth.getSession();
      if (!data.session) {
        window.location.replace("/login?next=/app/agency");
        return;
      }
      setEmail(data.session.user.email ?? "");
      const p = new URLSearchParams(window.location.search);
      if (p.get("upgraded")) setNotice("Thank you. Your plan is being switched on; it can take a few seconds to show here.");
      if (p.get("report")) setNotice("Thank you. Your full report is being unlocked; it can take a few seconds to show here.");
      if (p.get("watching")) setNotice("Thank you. Keep Watching is being switched on; it can take a few seconds to show here.");
      const hs = p.get("hubspot");
      if (hs) setNotice(hs === "connected" ? "HubSpot connected. Each contact a run claims is now looked up." : hs === "cancelled" ? "HubSpot was not connected. You can try again any time." : "HubSpot could not be connected. Please try again.");
      const w = p.get("want");
      if (w && /^(solo|agency|scale)$/.test(w)) {
        setWant(w);
        setView("plans");
      }
      if (p.size) window.history.replaceState(null, "", "/app/agency");
      await Promise.all([load(), loadConns()]);
    })();
    const t = setInterval(() => document.visibilityState === "visible" && void load(), 30_000);
    return () => clearInterval(t);
  }, [load, loadConns]);

  // Until the first run arrives, look often so the first receipt (or the free scan) shows right away.
  const n8nConnected = Boolean(conns?.some((c) => c.provider === "n8n"));
  const waiting = Boolean(feed && feed.claims.length === 0 && (newKey || feed.keys.length > 0 || n8nConnected));
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(() => document.visibilityState === "visible" && void load(), 10_000);
    return () => clearInterval(t);
  }, [waiting, load]);


  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const go = (v: "home" | "plans" | "account") => {
    setView(v);
    if (v === "account") void loadConns();
    window.scrollTo?.(0, 0);
  };
  // One click: HubSpot's own sign-in and approve screen. Same route as the Gates page.
  const connectHubspot = async () => {
    setHubBusy(true);
    const r = await api<{ url?: string }>("/api/v1/connections/hubspot/start", { method: "POST" });
    if (!r.ok || !r.data.url) {
      setHubBusy(false);
      return setNotice(r.data.error ?? "HubSpot could not be opened. Try again in a minute.");
    }
    window.location.assign(r.data.url);
  };

  const createKey = async () => {
    setBusy("key");
    const r = await api<{ key?: string }>("/api/agency/keys", { body: { action: "create" } });
    setBusy("");
    if (!r.ok || !r.data.key) return setNotice(r.data.error ?? "The key could not be created.");
    setNewKey(r.data.key);
    await load();
  };
  const disableKey = async (id: string, prefix: string) => {
    if (!window.confirm(`Turn off the key starting ${prefix}? Workflows using it will stop being checked.`)) return;
    await api("/api/agency/keys", { body: { action: "disable", id } });
    await load();
  };
  const saveBrand = async () => {
    setBusy("brand");
    const r = await api("/api/agency/brand", { body: { brand, logo } });
    setBusy("");
    setNotice(r.ok ? "Saved. Your name now appears on your clients' reports." : r.data.error ?? "That did not save.");
    await load();
  };
  const saveSlack = async (value: string) => {
    setBusy("slack");
    const r = await api<{ warning?: string }>("/api/agency/alerts", { body: { slack: value, test: Boolean(value) } });
    setBusy("");
    setNotice(!r.ok ? r.data.error ?? "That did not save." : r.data.warning ?? (value ? "Saved. A test message was sent to your alert link." : "Alerts to your link are turned off."));
    if (r.ok) setSlack("");
    await load();
  };
  const saveAlertEmail = async (value: string) => {
    setBusy("alert-email");
    const r = await api<{ sending?: boolean }>("/api/agency/alerts", { body: { email: value } });
    setBusy("");
    setNotice(
      !r.ok
        ? r.data.error ?? "That did not save."
        : !value
        ? "Email alerts turned off."
        : r.data.sending
        ? `Saved. Alerts will also go to ${value}.`
        : `Saved. Email sending is not switched on yet, so nothing goes to ${value} until it is.`,
    );
    if (r.ok) setAlertTo("");
    await load();
  };
  const openPortal = async () => {
    setBusy("portal");
    const r = await api<{ url?: string }>("/api/billing/portal", { body: {} });
    setBusy("");
    if (r.ok && r.data.url) window.location.assign(r.data.url);
    else setNotice(r.data.error ?? "The billing page could not be opened. Try again in a minute.");
  };

  const download = (key?: string, tool: "n8n" | "make" = "n8n") => {
    const o = { key, client: clientLabel.trim() || undefined, site: origin };
    const data = JSON.stringify(tool === "make" ? makeBlueprint(o) : n8nTemplate(o), null, 2);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = tool === "make" ? "noticer-proof-step.blueprint.json" : "noticer-proof-step.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const claims = useMemo(() => {
    if (!feed) return [];
    if (!selected) return feed.claims;
    const ids = new Set(feed.flows.filter((f) => f.client_id === selected).map((f) => f.id));
    return feed.claims.filter((c) => ids.has(c.flow_id));
  }, [feed, selected]);

  if (!feed) {
    return (
      <div className="nt-page min-h-screen px-6 py-24 text-center text-[var(--nt-ink-2)]">
        {notice || "Loading your dashboard…"}
      </div>
    );
  }

  const flowById = new Map(feed.flows.map((f) => [f.id, f]));
  const clientById = new Map(feed.clients.map((c) => [c.id, c]));
  const noRuns = feed.claims.length === 0;
  const curl = `curl -X POST ${origin}/api/v1/claims \\
  -H "Authorization: Bearer ${newKey ?? "nk_YOUR_KEY"}" \\
  -H "content-type: application/json" \\
  -d '{"client":"${clientLabel.trim() || "Acme Dental"}","workflow":"New leads to CRM","count":14,"expected_every_minutes":60}'`;

  const offer = feed.offer ?? NO_OFFER;
  const scanClient = feed.clients[0]?.name ?? "your client";
  // Accounts on an old paid plan keep everything they had. Everyone else starts with the free scan.
  const paidPlan = feed.plan !== "free" && !feed.trial_until;
  const unlocked = paidPlan || offer.reports.length > 0;
  const watching = paidPlan || offer.watching.length > 0;
  const badge = paidPlan ? PLAN_NAME[feed.plan] : watching ? "Watching" : unlocked ? "Report unlocked" : "Free scan";

  const card = "rounded-xl border border-[var(--nt-line)] bg-white";
  const btn = "cursor-pointer rounded-lg bg-[var(--nt-ink)] px-5 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60";
  const quiet = "cursor-pointer rounded-lg border border-[var(--nt-line)] bg-white px-4 py-2 text-[14px] text-[var(--nt-ink)] transition-colors hover:border-[var(--nt-ink)] disabled:opacity-60";
  const field = "min-w-0 rounded-lg border border-[var(--nt-line)] bg-white px-4 py-2.5 text-[15px] outline-none focus:border-[var(--nt-ink)]";
  const kicker = "text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--nt-ink-3)]";
  const hubspot = conns?.find((c) => c.provider === "hubspot");
  const n8nConns = conns?.filter((c) => c.provider === "n8n") ?? [];
  const tab = (v: "home" | "plans" | "account", label: string) => (
    <button
      type="button"
      onClick={() => go(v)}
      aria-current={view === v ? "page" : undefined}
      className={`cursor-pointer border-b-2 px-1 pb-3 pt-1 text-[15px] transition-colors ${view === v ? "border-[var(--nt-ink)] text-[var(--nt-ink)]" : "border-transparent text-[var(--nt-ink-2)] hover:text-[var(--nt-ink)]"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="nt-page board-page min-h-screen">
      <header className="border-b border-[var(--nt-line)] bg-[var(--nt-paper)]">
        <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-3 px-5 pt-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[var(--nt-ink)]" aria-label="Noticer home"><Wordmark size={24} /></Link>
            <span className="rounded-full border border-[var(--nt-line)] px-2.5 py-0.5 text-[12px] text-[var(--nt-ink-2)]">{badge}</span>
          </div>
          <div className="flex items-center gap-4 text-[14px] text-[var(--nt-ink-2)]">
            <span className="hidden md:inline">{email}</span>
            <button
              type="button"
              className="cursor-pointer hover:text-[var(--nt-ink)]"
              onClick={async () => {
                await supabase().auth.signOut();
                window.location.assign("/");
              }}
            >
              Sign out
            </button>
          </div>
        </div>
        <nav aria-label="Dashboard" className="mx-auto mt-4 flex w-full max-w-[1080px] gap-6 px-5 sm:px-8">
          {tab("home", "Overview")}
          {tab("plans", "Pricing")}
          {tab("account", "Account")}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1080px] space-y-10 px-5 py-10 sm:px-8 sm:py-14">
        {notice && (
          <p role="status" className="rounded-lg border border-[var(--nt-line)] bg-white px-4 py-3 text-[15px] text-[var(--nt-ink)]">
            {notice} <button type="button" className="ml-2 cursor-pointer text-[var(--nt-ink-2)] underline underline-offset-4" onClick={() => setNotice("")}>Dismiss</button>
          </p>
        )}

        {view === "home" && !unlocked && (
          <FreeScan
            offer={offer}
            claims={feed.claims}
            client={scanClient}
            n8nConnected={n8nConnected}
            hubspotConnected={Boolean(hubspot)}
            hubBusy={hubBusy}
            onConnectHubspot={connectHubspot}
            onConnected={() => { void load(); void loadConns(); }}
            setNotice={setNotice}
          />
        )}

        {view === "home" && unlocked && (
          <>
            {!paidPlan && feed.clients.length > 0 && (
              <section className={`${card} p-6`}>
                <p className="nt-display text-[28px]">Your Silent Failure Report is ready.</p>
                <p className="mt-2 text-[15px] text-[var(--nt-ink-2)]">
                  Every check has its signed receipt below. Open the report from the client card and copy its link to forward to your client.
                </p>
              </section>
            )}
            {!watching && feed.clients.length > 0 && (
              <WatchOffer offer={offer} client={scanClient} busy={offerCheckout.busy === "watch"} onGo={() => offerCheckout.go("watch", scanClient)} />
            )}

            {feed.claims.length > 0 && feed.claims.length <= 3 && feed.claims[feed.claims.length - 1].receipt_id && (
              <section className={`${card} p-6`}>
                <p className="nt-display text-[28px]">Your first check is in.</p>
                <p className="mt-2 text-[15px] text-[var(--nt-ink-2)]">
                  Every run from now on gets a verdict and a signed receipt like this one. Share the client report link below with your client whenever you like.
                </p>
                <a href={`/receipts/${feed.claims[feed.claims.length - 1].receipt_id}`} target="_blank" rel="noreferrer" className={`${btn} mt-4 inline-block`}>Open your first receipt</a>
              </section>
            )}

            {noRuns && (
              <section>
                <p className={kicker}>Welcome</p>
                <h1 className="nt-display mt-3 max-w-[18em] text-[40px] leading-[1.08] sm:text-[52px]">Your automations say they worked. Noticer checks.</h1>
                <p className="mt-4 max-w-[36em] text-[17px] leading-relaxed text-[var(--nt-ink-2)]">
                  Each time a workflow runs, Noticer looks where the work should have landed and gives a plain verdict with a signed receipt. Here is what one looks like.
                </p>

                <div className="mt-10 grid gap-4 md:grid-cols-2">
                  {([
                    { v: "PROVED" as const, word: "Proved", line: "The work is there.", workflow: "Invoice to QuickBooks", client: "Harbor Physio", said: "6 invoices", found: "6 of 6 found", at: "10:50" },
                    { v: "DISPROVED" as const, word: "Disproved", line: "The run said success. The work is missing.", workflow: "Lead capture to CRM", client: "Brightline Dental", said: "14 leads added", found: "0 of 14 found", at: "11:00" },
                  ]).map((r) => (
                    <article key={r.v} className={`${card} p-6`}>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-medium ${PILL[r.v]}`}>{r.word}</span>
                        <span className="rounded border border-[var(--nt-line)] px-1.5 py-0.5 font-mono text-[11px] tracking-[0.08em] text-[var(--nt-ink-3)]">SYNTHETIC</span>
                      </div>
                      <p className="mt-5 text-[17px] font-medium">{r.line}</p>
                      <dl className="mt-5 divide-y divide-[var(--nt-line-2)] border-t border-[var(--nt-line-2)] text-[14px]">
                        {([["Workflow", r.workflow], ["Client", r.client], ["The run said", r.said], ["Noticer found", r.found], ["Time", r.at]] as const).map(([k, val]) => (
                          <div key={k} className="flex justify-between gap-4 py-2.5">
                            <dt className="text-[var(--nt-ink-2)]">{k}</dt>
                            <dd className={k === "Noticer found" && r.v === "DISPROVED" ? "text-[var(--nt-problem)]" : ""}>{val}</dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  ))}
                </div>
                <p className="mt-3 text-[13px] text-[var(--nt-ink-3)]">Sample data, made up to show the format. Your own receipts appear here once a workflow runs.</p>

                <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button type="button" className={`${btn} px-6 py-3 text-[16px]`} onClick={() => go("account")}>Connect your tools</button>
                  <button type="button" className="cursor-pointer text-[15px] text-[var(--nt-ink)] underline decoration-[var(--nt-line)] underline-offset-4 hover:decoration-[var(--nt-ink)]" onClick={() => go("plans")}>See plans and pricing</button>
                </div>
                <p className="mt-3 text-[14px] text-[var(--nt-ink-3)]">Connect when you are ready. n8n and HubSpot each take one step.</p>
                {waiting && (
                  <p role="status" className="mt-6 rounded-lg border border-[var(--nt-line)] bg-white px-4 py-3 text-[15px] text-[var(--nt-ink-2)]">
                    Waiting for your first run. Run the workflow once; this page updates by itself within a few seconds.
                  </p>
                )}
              </section>
            )}

            {/* Clients */}
            {feed.clients.length > 0 && (
              <section>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="nt-display text-[30px]">Clients</h2>
                  <p className="text-[14px] text-[var(--nt-ink-2)]">{feed.clients.length} of {feed.limits.clients} client{feed.limits.clients === 1 ? "" : "s"} · {feed.flows.length} workflow{feed.flows.length === 1 ? "" : "s"}</p>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {feed.clients.map((c) => {
                    const flows = feed.flows.filter((f) => f.client_id === c.id);
                    const link = `${origin}/report/${c.share_token}`;
                    const bad = flows.filter((f) => f.last_verdict === "DISPROVED").length;
                    return (
                      <article key={c.id} className={`${card} p-5 ${selected === c.id ? "ring-1 ring-[var(--nt-ink)]" : ""}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="text-[18px] font-medium">{c.name}</h3>
                            <p className={`text-[14px] ${bad ? "text-[var(--nt-problem)]" : "text-[var(--nt-ink-2)]"}`}>{bad ? `${bad} workflow${bad === 1 ? "" : "s"} need attention` : "All workflows look right"}</p>
                          </div>
                          <button type="button" className="cursor-pointer text-[14px] text-[var(--nt-ink-2)] underline underline-offset-4" onClick={() => setSelected(selected === c.id ? null : c.id)}>
                            {selected === c.id ? "Show all runs" : "Show runs"}
                          </button>
                        </div>
                        <ul className="mt-4 divide-y divide-[var(--nt-line-2)]">
                          {flows.map((f) => (
                            <li key={f.id} className="flex items-center justify-between gap-3 py-2.5">
                              <div className="min-w-0">
                                <p className="truncate">{f.name}</p>
                                <p className="text-[13px] text-[var(--nt-ink-2)]">{every(f.expected_every_minutes)}{f.last_claim_at ? ` · last run ${when(f.last_claim_at)}` : ""}</p>
                              </div>
                              <Pill v={f.last_verdict} />
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--nt-line-2)] pt-4">
                          <a href={link} target="_blank" rel="noreferrer" className={quiet}>Open this month&rsquo;s proof report</a>
                          <button type="button" className={quiet} onClick={() => copy(link, c.id)}>{copied === c.id ? "Link copied ✓" : "Copy link for the client"}</button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Runs */}
            {feed.claims.length > 0 && (
              <section>
                <h2 className="nt-display text-[30px]">{selected ? `Runs for ${clientById.get(selected)?.name ?? "this client"}` : "Latest runs"}</h2>
                <div className={`${card} mt-4 overflow-hidden`}>
                  {claims.slice(0, 100).map((c) => {
                    const f = flowById.get(c.flow_id);
                    return (
                      <div key={c.id} className="border-b border-[var(--nt-line-2)] px-5 py-4 last:border-b-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-medium">
                            {f?.name ?? "Workflow"} <span className="font-normal text-[var(--nt-ink-2)]">· {f ? clientById.get(f.client_id)?.name : ""}</span>
                          </p>
                          <div className="flex items-center gap-3">
                            <span className="text-[13px] text-[var(--nt-ink-2)]">{when(c.created_at)}</span>
                            <Pill v={c.verdict} />
                          </div>
                        </div>
                        <p className="mt-1 text-[15px] text-[var(--nt-ink-2)]">
                          {c.kind === "missed" || c.verdict === "PROVED" ? "" : c.claimed_count !== null ? `Claimed ${c.claimed_count} item${Number(c.claimed_count) === 1 ? "" : "s"}${c.record_id ? `, record ${c.record_id}` : ""}. ` : c.record_id ? `Claimed record ${c.record_id}. ` : ""}
                          {c.finding}
                          {c.receipt_id && <> <a href={`/receipts/${c.receipt_id}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">receipt</a></>}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {!noRuns && (
              <p className="text-[14px] text-[var(--nt-ink-3)]">
                Add a client or a tool in <button type="button" className="cursor-pointer underline underline-offset-4 hover:text-[var(--nt-ink)]" onClick={() => go("account")}>Account</button>.
              </p>
            )}
          </>
        )}

        {view === "plans" && (
          <section id="plan" className="scroll-mt-6">
            <p className={kicker}>Pricing</p>
            <h1 className="nt-display mt-3 text-[40px] leading-[1.08] sm:text-[48px]">See the misses first. Pay only to keep the proof.</h1>
            <p className="mt-3 max-w-[38em] text-[16px] text-[var(--nt-ink-2)]">
              {paidPlan
                ? `You are on the ${PLAN_NAME[feed.plan]} plan: ${feed.limits.clients} client${feed.limits.clients === 1 ? "" : "s"}${feed.plan_until ? `, paid until ${when(feed.plan_until).split(",")[0]} ${new Date(feed.plan_until).getFullYear()}` : ""}. It stays as it is.`
                : "The scan is free for one client. The report and the watch are priced per client."}
            </p>
            {(paidPlan || watching) && (
              <button type="button" className={`${quiet} mt-5`} disabled={busy === "portal"} onClick={openPortal}>
                {busy === "portal" ? "Opening…" : "Invoices, card, or cancel"}
              </button>
            )}

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {([
                ["scan", "Free scan", "$0", "", `Last ${offer.scan_days} days of one client's n8n runs`, ["Counts of proved, missed and not certified runs", "One missed run shown in full, with its receipt", "Read only access"]],
                ["report", "Silent Failure Report", `$${offer.report_price}`, "one time, per client", "Every run n8n still holds for that client", ["Every miss with its signed receipt", "Which workflow, which run, what was missing", "A report link in your name for the client", "Refunded in full if it shows no misses"]],
                ["watch", "Keep Watching", `$${offer.watch_price}`, "a month, per client", "Every new run, checked as it happens", ["An alert on the first miss", "A signed monthly report for the client", "Cancel any time"]],
              ] as const).map(([id, name, price, per, covers, lines]) => {
                const rec = id === "report";
                const have = id === "scan" ? true : id === "report" ? unlocked : watching;
                return (
                  <article key={id} className={`flex flex-col rounded-xl bg-white p-6 ${rec ? "border-2 border-[var(--nt-ink)]" : "border border-[var(--nt-line)]"}`}>
                    <h2 className="text-[20px] font-medium">{name}</h2>
                    <p className="mt-2"><span className="nt-display text-[44px] leading-none">{price}</span>{per && <span className="text-[15px] text-[var(--nt-ink-2)]"> {per}</span>}</p>
                    <p className="mt-2 text-[14px] text-[var(--nt-ink-2)]">{covers}</p>
                    <ul className="mt-5 flex-1 space-y-2.5 border-t border-[var(--nt-line-2)] pt-5 text-[15px]">
                      {lines.map((l) => <li key={l}>{l}</li>)}
                    </ul>
                    {id === "scan" ? (
                      <button type="button" className={`${quiet} mt-6 py-2.5 text-[15px]`} onClick={() => go("home")}>{have && feed.claims.length ? "See your scan" : "Start the free scan"}</button>
                    ) : have ? (
                      <p className="mt-6 text-center text-[15px] text-[var(--nt-proved)]">{id === "report" ? "Unlocked" : "On"}</p>
                    ) : (
                      <button
                        type="button"
                        className={`${rec ? btn : quiet + " py-2.5 text-[15px]"} mt-6`}
                        disabled={offerCheckout.busy === id || !feed.clients.length}
                        onClick={() => offerCheckout.go(id, scanClient)}
                      >
                        {offerCheckout.busy === id ? "Opening…" : !feed.clients.length ? "Run the free scan first" : id === "report" ? `Unlock for ${scanClient}` : `Watch ${scanClient}`}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
            <p className="mt-5 text-[14px] text-[var(--nt-ink-3)]">Prices in US dollars. Works today with n8n and HubSpot contacts. <Link href="/pricing" className="underline underline-offset-4">How it works</Link></p>
          </section>
        )}

        {view === "account" && (
          <>
            <section>
              <p className={kicker}>Account</p>
              <h1 className="nt-display mt-3 text-[40px] leading-[1.08] sm:text-[48px]">Connect your tools</h1>
              <p className="mt-3 max-w-[38em] text-[16px] text-[var(--nt-ink-2)]">Connect once. Noticer reads what it needs and changes nothing in your accounts.</p>
            </section>

            <section className="grid gap-4">
              <ConnectN8n onDone={() => { void load(); void loadConns(); }} />
              {n8nConns.length > 0 && (
                <p className="-mt-1 text-[14px] text-[var(--nt-ink-2)]">Connected n8n: {n8nConns.map((c) => c.label).join(", ")}</p>
              )}
              <div className={`${card} flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8`}>
                <div>
                  <h2 className="text-[20px] font-medium">HubSpot</h2>
                  <p className="mt-1 text-[15px] text-[var(--nt-ink-2)]">
                    {hubspot ? `Connected: ${hubspot.label}. Noticer can check that the contacts a run claims are really there.` : "One click with HubSpot's own sign in. Noticer checks that the contacts a run claims are really there."}
                  </p>
                </div>
                <button type="button" className={hubspot ? quiet : btn} disabled={hubBusy} onClick={connectHubspot}>{hubBusy ? "Opening HubSpot…" : hubspot ? "Reconnect HubSpot" : "Connect HubSpot"}</button>
              </div>
            </section>

            <section className={`${card} p-6 sm:p-8`}>
              <h2 className="text-[20px] font-medium">Your name and logo on client reports</h2>
              <p className="mt-1 text-[14px] text-[var(--nt-ink-2)]">{feed.limits.white_label ? "Shown at the top of every client's proof report." : "Shown on reports with the Agency or Scale plan."}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <input value={brand} onChange={(e) => setBrand(e.target.value)} maxLength={80} placeholder="Your agency" className={`${field} flex-1`} />
                <button type="button" className={btn} disabled={busy === "brand"} onClick={saveBrand}>Save</button>
              </div>
              <input value={logo} onChange={(e) => setLogo(e.target.value)} maxLength={400} placeholder="Link to your logo image (https://…)" className={`${field} mt-2 w-full`} />
            </section>

            <section className={`${card} p-6 sm:p-8`}>
              <h2 className="text-[20px] font-medium">Alerts</h2>
              <h3 className="mt-5 text-[15px] font-medium">Slack or any webhook</h3>
              <p className="mt-1 text-[14px] text-[var(--nt-ink-2)]">
                {feed.alerts?.slack_set ? `On: problems go to your alert link ending …${feed.alerts.slack_hint}.` : "Paste a Slack incoming-webhook link, or any https webhook address (n8n, Make, Zapier, Discord or your own service). You get a message when a workflow goes wrong, and when it works again."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input value={slack} onChange={(e) => setSlack(e.target.value)} placeholder="https://hooks.slack.com/services/… or any https webhook" className={`${field} flex-1`} />
                <button type="button" className={btn} disabled={busy === "slack" || !slack.trim()} onClick={() => saveSlack(slack.trim())}>Save and test</button>
              </div>
              {feed.alerts?.slack_set && (
                <button type="button" className="mt-2 cursor-pointer text-[14px] text-[var(--nt-problem)] underline underline-offset-4" onClick={() => saveSlack("")}>Turn off alerts to this link</button>
              )}
              <p className="mt-2 text-[13px] text-[var(--nt-ink-3)]">
                <a href="https://api.slack.com/messaging/webhooks" target="_blank" rel="noreferrer" className="underline">How to get a Slack webhook link</a> (about 2 minutes).
              </p>

              <h3 className="mt-7 text-[15px] font-medium">Email</h3>
              <p className="mt-1 text-[14px] text-[var(--nt-ink-2)]">
                {feed.alerts?.alert_email_ready === false
                  ? "Email alerts are not switched on yet. Slack alerts work now."
                  : feed.alerts?.alert_email
                  ? `On: problems also go to ${feed.alerts.alert_email}.`
                  : "Off. Add an address to get an email when a workflow goes wrong, and when it works again. It can be different from your sign-in email."}
              </p>
              {feed.alerts?.alert_email_ready !== false && (
                <>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <input type="email" value={alertTo} onChange={(e) => setAlertTo(e.target.value)} maxLength={254} placeholder="alerts@youragency.com" className={`${field} flex-1`} />
                    <button type="button" className={btn} disabled={busy === "alert-email" || !alertTo.trim()} onClick={() => saveAlertEmail(alertTo.trim())}>Save</button>
                  </div>
                  {feed.alerts?.alert_email && (
                    <button type="button" className="mt-2 cursor-pointer text-[14px] text-[var(--nt-problem)] underline underline-offset-4" onClick={() => saveAlertEmail("")}>Turn off email alerts</button>
                  )}
                </>
              )}
            </section>

            <details className={`${card} group p-6 sm:p-8`}>
              <summary className="flex cursor-pointer items-center justify-between gap-3">
                <span>
                  <span className="block text-[20px] font-medium">Advanced setup</span>
                  <span className="mt-1 block text-[14px] text-[var(--nt-ink-2)]">API key, a step by hand for n8n, Make, Zapier or any tool, and AI agents.</span>
                </span>
                <span aria-hidden="true" className="text-[22px] text-[var(--nt-ink-3)] transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="mt-6 border-t border-[var(--nt-line-2)] pt-6">
                <p className="text-[15px] text-[var(--nt-ink-2)]">For Make, Zapier or any tool. It sends counts and ids only, and this way Noticer never connects to your account.</p>
                <ol className="mt-6 space-y-6">
                  <li>
                    <p className="font-medium">1. Name the client (as you want it on their report)</p>
                    <input value={clientLabel} onChange={(e) => setClientLabel(e.target.value)} placeholder="Acme Dental" maxLength={80} className={`${field} mt-2 w-full max-w-sm`} />
                  </li>
                  <li>
                    <p className="font-medium">2. Get the step for n8n or Make</p>
                    {newKey ? (
                      <div className="mt-2 space-y-3">
                        <p className="text-[15px] text-[var(--nt-ink-2)]">Your new API key. Copy it now: it is shown only once.</p>
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="max-w-full break-all rounded-lg bg-[var(--nt-ink)] px-3 py-2 font-mono text-[13px] text-[#ECEAE4]">{newKey}</code>
                          <button type="button" className={quiet} onClick={() => copy(newKey, "key")}>{copied === "key" ? "Copied ✓" : "Copy"}</button>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <button type="button" className={btn} onClick={() => download(newKey)}>Download the n8n step (key included)</button>
                          <button type="button" className={btn} onClick={() => download(newKey, "make")}>Download the Make step (key included)</button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <button type="button" className={btn} disabled={busy === "key"} onClick={createKey}>{busy === "key" ? "Creating…" : "Create an API key and the step"}</button>
                        <button type="button" className={quiet} onClick={() => download()}>n8n step without a key</button>
                        <button type="button" className={quiet} onClick={() => download(undefined, "make")}>Make step without a key</button>
                      </div>
                    )}
                  </li>
                  <li>
                    <p className="font-medium">3. Import the file and put it after the workflow&rsquo;s last step</p>
                    <p className="mt-1 text-[15px] text-[var(--nt-ink-2)]">
                      In n8n, paste or import it, then connect it after the last step. In Make, use Import Blueprint in the scenario editor, then copy the Noticer module to the end of the client scenario. Run the workflow once. The result appears on Overview within seconds. Zapier or anything else: send the same request from a webhook or HTTP step.
                    </p>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-[14px] font-medium text-[var(--nt-ink-2)]">Show the request</summary>
                      <div className="mt-2 flex items-start gap-2">
                        <pre className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-[var(--nt-ink)] p-4 font-mono text-[12.5px] leading-relaxed text-[#ECEAE4]">{curl}</pre>
                        <button type="button" className={quiet} onClick={() => copy(curl, "curl")}>{copied === "curl" ? "Copied ✓" : "Copy"}</button>
                      </div>
                      <p className="mt-2 text-[14px] text-[var(--nt-ink-2)]">
                        Optional fields: <code>record_id</code>, <code>target_url</code> with <code>target_contains</code> (a page or API where the result can be read from outside), <code>expected_min</code>, <code>expected_max</code>. See <Link href="/docs#claims" className="underline">the docs</Link>.
                      </p>
                    </details>
                  </li>
                </ol>
                {feed.keys.length > 0 && (
                  <>
                    <h3 className="mt-8 text-[15px] font-medium">API keys</h3>
                    <ul className="mt-2 space-y-2 text-[14px]">
                      {feed.keys.map((k) => (
                        <li key={k.id} className="flex items-center justify-between gap-3">
                          <span><code className="font-mono">{k.prefix}…</code> <span className="text-[var(--nt-ink-2)]">{k.last_used_at ? `used ${when(k.last_used_at)}` : "not used yet"}</span></span>
                          <button type="button" className="cursor-pointer text-[var(--nt-problem)] underline underline-offset-4" onClick={() => disableKey(k.id, k.prefix)}>Turn off</button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="mt-8 text-[14px] text-[var(--nt-ink-2)]">
                  Using an AI agent or Claude? Connect it to <code>{origin}/api/mcp</code> with the same key. Other tools and every field are in <Link href="/docs" className="underline">the docs</Link>. Site checks are on the <Link href="/app" className="underline">site checks page</Link>.
                </p>
              </div>
            </details>

            {SUPPORT && (
              <p className="text-[14px] text-[var(--nt-ink-2)]">
                Rather we set it up for you? Email <a className="underline" href={`mailto:${SUPPORT}?subject=${encodeURIComponent("Noticer setup help")}`}>{SUPPORT}</a> with the workflow and we will write the step for you.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
