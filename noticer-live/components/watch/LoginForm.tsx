"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, readTrial, supabase } from "./client";
import { Wordmark } from "@/components/brand/Wordmark";

export function LoginForm() {
  const [mode, setMode] = useState<"signup" | "signin">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [next, setNext] = useState("/");
  const [hasTrial, setHasTrial] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("mode") === "signup") setMode("signup");
    const plan = p.get("plan");
    if (plan && /^(starter|pro|agency)$/.test(plan)) setNext(`/pricing?plan=${plan}`);
    const nx = p.get("next");
    const target = nx && /^\/(app(\/agency)?)?$/.test(nx) ? nx : null;
    const want = p.get("want");
    const wanted = want && /^(solo|agency|scale)$/.test(want) ? want : null;
    if (target) setNext(target === "/app/agency" && wanted ? `/app/agency?want=${wanted}` : target);
    else if (p.get("mode") === "signup") setNext(wanted ? `/app/agency?want=${wanted}` : "/app/agency");
    setHasTrial(Boolean(readTrial()));
    supabase().auth.getSession().then(({ data }) => {
      if (data.session) window.location.replace(target ?? "/");
    });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    if (mode === "signup") {
      const r = await api("/api/auth/signup", { body: { email, password }, auth: false });
      if (!r.ok) {
        setError(r.data.error ?? "The account could not be created.");
        setBusy(false);
        return;
      }
    }
    const { error: signInError } = await supabase().auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (signInError) {
      setError(mode === "signin" ? "That email and password do not match an account." : "Your account was created, but signing in failed. Try signing in.");
      setBusy(false);
      return;
    }
    window.location.assign(next);
  };

  const field = "w-full rounded-lg border border-[var(--nt-line)] bg-white px-4 py-3 text-[16px] text-[var(--nt-ink)] placeholder:text-[var(--nt-ink-3)] transition-colors focus:border-[var(--nt-ink)] focus:outline-none";
  const signup = mode === "signup";
  return (
    <div className="nt-page fixed inset-0 overflow-auto">
      <div className="grid min-h-full lg:grid-cols-[1fr_minmax(420px,44%)]">
        <main className="flex min-h-full flex-col px-6 py-8 sm:px-10">
          <Link href="/" className="self-start text-[var(--nt-ink)]" aria-label="Noticer home"><Wordmark size={26} /></Link>
          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
            <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-[var(--nt-ink-3)]">{signup ? "Free account" : "Welcome back"}</p>
            <h1 className="nt-display mt-3 text-[44px] leading-[1.05] sm:text-[52px]">{signup ? "Start free" : "Sign in"}</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-[var(--nt-ink-2)]">
              {signup
                ? next.startsWith("/app/agency")
                  ? "The Agency plan free for 14 days, then Free for one client. No card. Your first signed receipt comes the first time your workflow runs."
                  : hasTrial
                  ? "Your trial dashboard moves into your account and keeps running every hour."
                  : "Free for one client and 1,000 checks a month. No card."
                : "Welcome back. Your notices are waiting."}
            </p>
            <form onSubmit={submit} className="mt-9 flex flex-col gap-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-[var(--nt-ink-2)]">Email</label>
                <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@agency.com" />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-[13px] font-medium text-[var(--nt-ink-2)]">Password</label>
                <input id="password" type="password" required minLength={8} maxLength={72} autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={field} placeholder={signup ? "At least 8 characters" : ""} />
              </div>
              {error && <p role="alert" className="rounded-lg bg-[var(--nt-problem-bg)] px-4 py-3 text-[15px] text-[var(--nt-problem)]">{error}</p>}
              <button type="submit" disabled={busy} className="mt-1 cursor-pointer rounded-lg bg-[var(--nt-ink)] px-5 py-3.5 text-[16px] font-medium text-white transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-60">
                {busy ? "One moment…" : signup ? "Create free account" : "Sign in"}
              </button>
            </form>
            <p className="mt-6 text-[15px] text-[var(--nt-ink-2)]">
              {signup ? "Already have an account? " : "New to Noticer? "}
              <button type="button" onClick={() => { setMode(signup ? "signin" : "signup"); setError(""); }} className="cursor-pointer font-medium text-[var(--nt-ink)] underline decoration-[var(--nt-line)] underline-offset-4 hover:decoration-[var(--nt-ink)]">
                {signup ? "Sign in" : "Start free"}
              </button>
            </p>
          </div>
          <p className="mx-auto w-full max-w-[400px] text-[13px] leading-relaxed text-[var(--nt-ink-3)]">
            One free account per person. Use Noticer only on workflows and sites you run or are allowed to check. <Link href="/pricing" className="underline underline-offset-2 hover:text-[var(--nt-ink)]">Plans and pricing</Link> · <Link href="/terms" className="underline underline-offset-2 hover:text-[var(--nt-ink)]">Terms</Link> · <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--nt-ink)]">Privacy</Link>
          </p>
        </main>
        <aside className="hidden flex-col justify-between bg-[var(--nt-ink)] p-12 text-[#ECEAE4] lg:flex" aria-label="What you get">
          <p className="text-[13px] uppercase tracking-[0.14em] text-[#8F8C85]">What Noticer does</p>
          <div>
            <p className="nt-display text-[40px] leading-[1.1] text-white">Your workflow says it worked. Noticer checks that it did.</p>
            <ul className="mt-10 space-y-5 text-[15px] leading-relaxed text-[#BDBAB2]">
              <li className="border-t border-white/10 pt-5"><span className="text-white">Every run checked</span> where the work should land.</li>
              <li className="border-t border-white/10 pt-5"><span className="text-white">A signed receipt</span> for every verdict.</li>
              <li className="border-t border-white/10 pt-5"><span className="text-white">A monthly proof report</span> for each client.</li>
            </ul>
          </div>
          <p className="text-[13px] text-[#8F8C85]">No card to start.</p>
        </aside>
      </div>
    </div>
  );
}
