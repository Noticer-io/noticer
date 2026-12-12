// DRAFT for John's review before release. Lists only what the code collects today.
import type { Metadata } from "next";
import { CONTACT, LegalPage } from "@/components/front/LegalPage";

export const metadata: Metadata = { title: "Privacy · Noticer" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="December 12, 2026">
      <p>This policy says what Noticer collects, why, and who else handles it. Noticer does not sell personal data and does not use advertising or analytics trackers on noticer.io.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Your account:</b> your email address and your password, which is stored only as a one way hash.</li>
        <li><b>What your workflows send:</b> client and workflow labels you choose, counts, record ids, and any target address you give. The API refuses other fields, so personal data is not accepted by mistake.</li>
        <li><b>The optional HubSpot check:</b> each form&apos;s email address. Noticer keeps it encrypted until the check runs, then deletes it and keeps only a one way fingerprint.</li>
        <li><b>Settings you enter:</b> your agency name and logo link, your alert webhook link, and an alert email address if you add one.</li>
        <li><b>API keys:</b> stored only as a fingerprint. The full key is shown to you once.</li>
        <li><b>Abuse protection:</b> a one way fingerprint of your network address, used to limit how many accounts or checks can come from one place.</li>
        <li><b>Billing:</b> Polar handles your card and payment details. We receive your email, your plan and your subscription status from Polar, never your card number.</li>
      </ul>

      <h2>Why</h2>
      <p>To run checks, sign receipts, show your dashboard and client reports, send the alerts you set up, keep your plan in force, and stop abuse.</p>

      <h2>Who else handles it</h2>
      <ul>
        <li><b>Vercel:</b> hosts the website and keeps request logs.</li>
        <li><b>Supabase:</b> stores accounts and check records.</li>
        <li><b>Polar:</b> merchant of record for payments, invoices and tax.</li>
        <li><b>Slack or the webhook you choose:</b> receives your alerts when you add a link.</li>
        <li><b>An email delivery provider:</b> only once email alerts are switched on, to send them to the address you add.</li>
      </ul>

      <h2>Client reports</h2>
      <p>Each client report has a private link. Anyone with the link can open it, so share it only with the client it is for.</p>

      <h2>Keeping and deleting</h2>
      <p>Your dashboard shows check history for your plan&apos;s history period. To delete your account and its data, or to get a copy, write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a> from the email on the account.</p>

      <h2>Contact</h2>
      <p>Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </LegalPage>
  );
}
