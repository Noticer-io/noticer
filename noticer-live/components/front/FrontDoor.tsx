// The Noticer front door (approved launch page, 2026-12-11): one idea per section, one big
// object per section. Every name and number in the product shots is labelled sample data.
import { FrontEffects } from "./FrontEffects";
import { DemoWindow, PhoneDemo } from "./DemoWindow";
import { PricingSection, SIGNUP } from "./Pricing";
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
        <a className="l" href="/#catch">How it catches</a>
        <a className="l" href="/#receipts">Receipts</a>
        <a className="l" href="/#report">Reports</a>
        <a className="l" href="/#price">Pricing</a>
        <a className="l" href="/live">Live audit</a>
        <a className="si" href="/login?next=/app/agency">Sign in</a>
        <a className="pill" href={SIGNUP}>Start free</a>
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
        <span>Slack alerts and monthly reports included. Workflow steps send counts and record ids only. The optional HubSpot check also receives each form&rsquo;s email: Noticer keeps it encrypted until the check runs, then deletes it and keeps only a one way fingerprint.</span>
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
            <p className="name">Noticer for automation agencies</p>
            <h1 className="h">Prove your automations worked. <span>Before your client asks.</span></h1>
            <p className="sub">Your n8n, Make or Zapier run says success. Noticer checks the work really landed.</p>
            <div className="ctas"><a className="btn" href={SIGNUP}>Start free pilot</a><a className="more" href="#how">See how it works</a></div>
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

        <section className="dark" id="catch">
          <div className="wrap rv">
            <p className="kick">It catches the silent failure.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Green isn&apos;t the same as done.</h2>
            <div className="versus">
              <div className="vs ok"><p className="lab">The workflow said</p><p className="big">14</p><p className="cap">leads added</p><span className="chip">✓ Success</span></div>
              <div className="vs no"><p className="lab">The CRM had</p><p className="big">0</p><p className="cap">new leads</p><span className="chip">✕ Disproved</span></div>
            </div>
            <p className="after">Noticer saw it at <b>11:00</b>. Your team heard in Slack at <b>11:01</b>. It was fixed by <b>11:22</b>. The client never knew.</p>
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
            <p className="kick">The monthly proof report.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Your client sees the work.<br />With your name on it.</h2>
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
            <p className="kick">Set up in an afternoon.</p>
            <h2 className="h2" style={{ marginTop: 10 }}>Three steps. Noticer never logs in to your automations.</h2>
          </div>
          <div className="steps rv">
            <div className="step"><span className="n">Step 1</span><b>Add one step to your workflow.</b><p>The Noticer step goes at the end of an n8n, Make or Zapier workflow and says what the run did.</p></div>
            <div className="step"><span className="n">Step 2</span><b>Noticer checks where it landed.</b><p>It looks for the result where the work was meant to land: a HubSpot contact (Noticer can only read contacts), or any public page or API you name.</p></div>
            <div className="step"><span className="n">Step 3</span><b>You hear first.</b><p>A Slack alert within minutes of a quiet failure, and a proof report for every client each month.</p></div>
          </div>
        </section>

        <PricingSection />
      </main>
      <Footer />
      <FrontEffects />
    </div>
  );
}
