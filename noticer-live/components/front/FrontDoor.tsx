// The Noticer front door. Dec 2026 offer: the Silent Failure Report. Hero, prices right under it,
// then the proof. One call to action throughout: run a free scan. Every name and number in the
// product shots is labelled sample data.
import { FrontEffects } from "./FrontEffects";
import { DemoWindow, PhoneDemo } from "./DemoWindow";
import { PricingSection, SIGNUP } from "./Pricing";
import { OFFER } from "@/lib/offer";
import { Slip } from "@/components/receipt/Slip";
import { SAMPLE } from "@/lib/receipt/model";
import "./front.css";

export function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <div className="in">
        <a className="brand" href="/">
          <svg viewBox="0 0 26 26" aria-hidden="true"><rect width="26" height="26" rx="7" fill="#0071E3" /><path d="M7.5 13.4l3.6 3.6 7.4-7.8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Noticer
        </a>
        <a className="l" href="/#price">Pricing</a>
        <a className="l" href="/#how">How it works</a>
        <a className="l" href="/#receipts">Receipts</a>
        <a className="l" href="/#faq">Questions</a>
        <a className="si" href="/login?next=/app/agency">Sign in</a>
        <a className="pill" href={SIGNUP}>Run a free scan</a>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer>
      <div className="in">
        <span>Noticer. Product pictures on this page use sample data.</span>
        <nav aria-label="Footer">
          <a href="/live">Live public audit</a>
          <a href="/pricing">Pricing</a>
          <a href="/docs">API docs</a>
          <a href="/login?next=/app/agency">Sign in</a>
          <a href="/terms">Terms</a>
          <a href="/privacy">Privacy</a>
          <a href="mailto:hello@noticer.io">hello@noticer.io</a>
        </nav>
        <span>Noticer reads n8n run history and checks whether each HubSpot contact a run names exists. It keeps counts, record ids and verdicts, never contact details.</span>
      </div>
    </footer>
  );
}

export function Showcase() {
  return (
    <>
  <div className="shot" id="shot">
    <div className="scene" id="scene">
      <div className="floor" />
      <div className="mon">
        <div className="mscr">
          <DemoWindow />
        </div>
        <div className="chin" />
      </div>
      <div className="neck" /><div className="foot" />
      <div className="dev hdev" id="heroDev">
        <div className="scr">
          <div className="isl" />
          <div className="sb"><span>11:01</span><i /></div>
          <div className="note" id="note">
            <span className="ic">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#36C5F0" d="M9 3a2 2 0 100 4h2V5a2 2 0 00-2-2zm0 5H4a2 2 0 100 4h5a2 2 0 100-4z" /><path fill="#2EB67D" d="M21 9a2 2 0 10-4 0v2h2a2 2 0 002-2zm-5 0V4a2 2 0 10-4 0v5a2 2 0 104 0z" /><path fill="#ECB22E" d="M15 21a2 2 0 100-4h-2v2a2 2 0 002 2zm0-5h5a2 2 0 100-4h-5a2 2 0 100 4z" /><path fill="#E01E5A" d="M3 15a2 2 0 104 0v-2H5a2 2 0 00-2 2zm5 0v5a2 2 0 104 0v-5a2 2 0 10-4 0z" /></svg>
            </span>
            <div><b>#client-alerts<span>now</span></b><p>Noticer: Lead capture to CRM said 14 leads. Brightline Dental&apos;s CRM has 0.</p></div>
          </div>
          <div className="pnav"><span>‹ Notices</span><b>Receipt</b><span /></div>
          <div className="prc"><Slip s={SAMPLE} tz="UTC" sample /></div>
        </div>
      </div>
    </div>
  </div>
  <p className="shotcap">The ledger on your desk. The receipt in your pocket. Sample data. <a href="/live">See the live public audit</a></p>
    </>
  );
}

export function FrontDoor({ hero, hc, demo = true }: { hero?: React.ReactNode; hc?: boolean; demo?: boolean } = {}) {
  return (
    <div className={`fd home${hc ? " hc" : ""}`}>
      <Nav />
      <main id="top">
        {hero ?? (<section className="hero">
          <div className="wrap">
            <p className="name">For agencies that run n8n for clients</p>
            <h1 className="h">Find the n8n runs that said success <span>but never reached HubSpot.</span></h1>
            <p className="sub">Noticer checks each run against the real HubSpot record and signs a receipt for every miss. Free scan for one client.</p>
            <div className="ctas"><a className="btn" href={SIGNUP}>Run a free scan</a><a className="more" href="#price">See prices</a></div>
            <p className="live" style={{ marginTop: 14 }}>Read only. Nothing in your n8n or HubSpot changes.</p>
          </div>
          <Showcase />
        </section>)}
        {hero && demo && (
          <section className="hx-demo" id="demo">
            <div className="wrap">
              <h2 className="h2">Try the dashboard.</h2>
              <p className="sub">Open any notice to see what Noticer found and why. Everything here is sample data.</p>
            </div>
            <div className="hx-desk"><Showcase /></div>
            <PhoneDemo />
          </section>
        )}

        <PricingSection />

        <section className="dark" id="catch">
          <div className="wrap rv">
            <p className="kick">It catches the silent failure.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Green isn&apos;t the same as done.</h2>
            <div className="versus">
              <div className="vs ok"><p className="lab">The workflow said</p><p className="big">14</p><p className="cap">leads added</p><span className="chip">✓ Success</span></div>
              <div className="vs no"><p className="lab">The CRM had</p><p className="big">0</p><p className="cap">new leads</p><span className="chip">✕ Disproved</span></div>
            </div>
            <p className="after">The run finished green. The contact was never created. Sample data.</p>
          </div>
        </section>

        <section id="why">
          <div className="wrap rv">
            <p className="kick">Why your alerts stay quiet.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Error alerts only fire on errors.</h2>
            <div className="quotes">
              <p>n8n&rsquo;s own docs: the Error Trigger &ldquo;only runs when an automatic workflow errors.&rdquo; <a href="https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger" target="_blank" rel="noreferrer">Source</a></p>
              <p>Zapier emails you when a Zap &ldquo;errors 95% of the time it runs and has run more than 20 times in the past 7 days.&rdquo; <a href="https://help.zapier.com/hc/en-us/articles/19532291509901-More-time-to-fix-Zaps-that-error" target="_blank" rel="noreferrer">Source</a></p>
              <p>A run that ends green without creating the contact trips neither. Noticer looks the contact up.</p>
            </div>
          </div>
        </section>

        <section id="receipts" className="rsec">
          <div className="wrap rv">
            <p className="kick">Every catch comes with a receipt.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>The receipt is the proof.</h2>
            <p className="sub">Made by itself the moment Noticer catches a failure, and sent with the alert. Said versus found, every timestamp, the fix, and a signature no one can quietly edit.</p>
          </div>
          <div className="trio rv">
            <figure className="t-pdf">
              <div className="pdfpage">
                <div className="lh"><b><i>N</i>Northpeak Automation</b><span>Proof of work</span></div>
                <h4>Prepared for Brightline Dental</h4>
                <p className="pp">On 11 December one run reported success but delivered nothing. We caught it and fixed it within 22 minutes.</p>
                <Slip s={SAMPLE} tz="UTC" />
                <div className="ft"><span>Sample PDF</span><span>Page 1 of 1</span></div>
              </div>
              <figcaption>As a PDF for the client</figcaption>
            </figure>
            <figure className="t-main"><Slip s={SAMPLE} tz="UTC" sample /><figcaption>As an image, ready to screenshot</figcaption></figure>
            <figure className="t-link">
              <div className="chat">
                <p className="who">Message to Brightline Dental</p>
                <p className="bub">Heads up: we caught a lead sync problem this morning and fixed it before it affected you.</p>
                <div className="lp"><div className="img"><Slip s={SAMPLE} tz="UTC" /></div><div className="meta"><b>Failure caught and fixed in 22 minutes</b><span>noticer.io</span></div></div>
              </div>
              <figcaption>As a link with its own preview</figcaption>
            </figure>
          </div>
        </section>

        <section className="soft" id="report">
          <div className="wrap rv">
            <p className="kick">For agencies.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Forward the report to your client.<br />It shows what broke and that you caught it.</h2>
            <div className="doc">
              <div className="top"><span className="lg"><i>N</i>Northpeak Automation</span><span className="when">Prepared for Brightline Dental<br />November 2026</span></div>
              <h3>Every automation we run for you, checked and signed.</h3>
              <div className="stats">
                <div><b>1,204</b><span>runs checked</span></div>
                <div><b>99.7%</b><span>proved</span></div>
                <div><b>3</b><span>problems caught and fixed</span></div>
              </div>
              <p className="caught"><b>Caught on 11 Dec:</b> lead capture reported 14 leads while the CRM had 0. Fixed in 22 minutes.</p>
              <p className="seal">
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1l5.5 2v4.3c0 3.6-2.4 6.3-5.5 7.7C4.9 13.6 2.5 10.9 2.5 7.3V3z" fill="#34C759" /><path d="M5.3 8.1l1.9 1.9 3.6-3.8" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Independently checked and signed by Noticer. Sample report.
              </p>
            </div>
          </div>
        </section>

        <section id="how">
          <div className="wrap rv">
            <p className="kick">How it works.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Three steps. Nothing to add to any workflow.</h2>
          </div>
          <div className="steps rv">
            <div className="step"><span className="n">Step 1</span><b>Connect n8n.</b><p>Paste your n8n address and an API key once. Noticer reads the run history n8n already keeps.</p></div>
            <div className="step"><span className="n">Step 2</span><b>Connect HubSpot.</b><p>One approval on HubSpot&rsquo;s own screen. Noticer can only read whether a contact exists.</p></div>
            <div className="step"><span className="n">Step 3</span><b>See the misses.</b><p>Every run from the last {OFFER.scanDays} days gets a verdict. One missed run is shown in full, free.</p></div>
          </div>
        </section>

        <section className="soft" id="faq">
          <div className="wrap rv">
            <p className="kick">Questions.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Before you connect.</h2>
          </div>
          <div className="faq rv">
            <div><b>What can Noticer do with my n8n API key?</b><p>n8n API keys can do more than read. Noticer only calls n8n&rsquo;s read endpoints for workflows and runs. Make a key just for Noticer and delete it in n8n whenever you like.</p></div>
            <div><b>What does Noticer keep?</b><p>Counts, HubSpot record ids, workflow names, verdicts and signed receipts. It never stores contact names, emails or the data inside your runs.</p></div>
            <div><b>How far back does the scan go?</b><p>The last {OFFER.scanDays} days, up to the 100 newest runs. Self hosted n8n deletes runs older than 14 days by default, so a scan today keeps proof that would otherwise be gone.</p></div>
            <div><b>Make and Zapier?</b><p>Not yet. The scan works with n8n workflows that create or update HubSpot contacts.</p></div>
            <div><b>What if the report finds nothing?</b><p>Then you get your ${OFFER.reportPrice} back in full.</p></div>
          </div>
          <div className="ctas rv"><a className="btn" href={SIGNUP}>Run a free scan</a></div>
        </section>
      </main>
      <Footer />
      <FrontEffects />
    </div>
  );
}
