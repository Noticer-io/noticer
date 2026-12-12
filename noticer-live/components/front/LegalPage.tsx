// Shared frame for the Terms and Privacy pages: same look as the docs page.
import Link from "next/link";

export const CONTACT = "hello@noticer.io";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <Link href="/" className="text-[22px] font-extrabold">NOTICER</Link>
        <p className="mt-8 rounded-lg border border-[#E8D9A8] bg-[#FBF5E3] px-4 py-3 text-[14px] text-[#6B5414]">
          Draft. This page is waiting for the owner&apos;s review and may change.
        </p>
        <h1 className="mt-6 text-[32px] font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-[14px] text-[#64748B]">Last updated {updated}</p>
        <div className="legal mt-6 space-y-4 text-[16px] leading-relaxed text-[#334155] [&_h2]:mt-8 [&_h2]:text-[19px] [&_h2]:font-bold [&_h2]:text-[#0F172A] [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_a]:underline">
          {children}
        </div>
        <p className="mt-12 text-[15px]">
          Questions: <a className="underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> · <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link>
        </p>
      </main>
    </div>
  );
}
