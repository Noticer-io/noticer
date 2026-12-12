// DRAFT for John's review before release. Plain terms that match how Noticer works today.
import type { Metadata } from "next";
import { CONTACT, LegalPage } from "@/components/front/LegalPage";

export const metadata: Metadata = { title: "Terms · Noticer" };

export default function Terms() {
  return (
    <LegalPage title="Terms of service" updated="December 12, 2026">
      <p>These terms cover your use of Noticer at noticer.io. By creating an account or using the API you agree to them. If you use Noticer for a company, you agree for that company.</p>

      <h2>What Noticer does</h2>
      <p>Noticer receives what your workflows say they did (counts, record ids and the labels you choose), checks it where the result should be, and gives each check a verdict of PROVED, DISPROVED or INCONCLUSIVE with a signed receipt. When Noticer cannot reach a target or cannot finish a check, the verdict is INCONCLUSIVE, never PROVED.</p>
      <p>Noticer is a second check, not a guarantee that your workflows work. It can miss a problem, and it can be unavailable. Keep your own monitoring for anything critical.</p>

      <h2>Your account</h2>
      <ul>
        <li>One free account per person. Keep your password and API keys private; anything done with your key counts as done by you.</li>
        <li>Use Noticer only on workflows, systems and sites you run or are allowed to check.</li>
        <li>Send counts and ids only. Do not send names, emails or other personal data in claims, except the optional HubSpot check, which works as described in the <a href="/privacy">privacy policy</a>.</li>
        <li>Do not use Noticer to attack, overload or probe systems you do not own, or to break any law.</li>
      </ul>

      <h2>Plans and payment</h2>
      <p>Paid plans are sold through Polar (polar.sh), which acts as the merchant of record and handles payment, invoices, tax and refunds. Polar&apos;s <a href="https://polar.sh/legal/checkout-buyer-terms">buyer terms</a> apply to your purchase. Monthly and yearly plans renew until you cancel. You can cancel at any time from your dashboard with Invoices, card, or cancel; your plan stays on until the end of the period you paid for. The founding offer is a one time payment for one year and does not renew by itself.</p>
      <p>New accounts get the Agency plan free for 14 days with no card. After that the account moves to the Free plan by itself.</p>
      <p>Going over a plan&apos;s monthly checks does not stop checking. We may ask you to move to a plan that fits.</p>

      <h2>Your data</h2>
      <p>Your workflow data stays yours. We use it only to run the checks, show your dashboard and reports, and send the alerts you set up. See the <a href="/privacy">privacy policy</a>.</p>

      <h2>Changes and ending</h2>
      <p>We may change Noticer or these terms. For a change that matters to paying customers we will say so on the site or by email before it applies. You can stop using Noticer at any time. We may suspend an account that breaks these terms.</p>

      <h2>Liability</h2>
      <p>Noticer is provided as is. As far as the law allows, we are not liable for indirect or lost profit damages, and our total liability is limited to what you paid us in the 12 months before the claim.</p>

      <h2>Contact</h2>
      <p>Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p>
    </LegalPage>
  );
}
