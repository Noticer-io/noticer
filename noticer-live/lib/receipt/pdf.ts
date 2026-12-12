// The receipt as a real one-page PDF file (/r/<id>/pdf), written by hand so it needs no library.
// It uses the two fonts every PDF reader carries (Helvetica and Helvetica-Bold), so the file is
// small and opens anywhere: Preview, Acrobat, Chrome, Gmail, iPhone Files.
//
// Everything on the page comes from the slip the receipt page already shows. Nothing here reveals
// how the kernel judges. Times are written in UTC and say so, because a file has no reader clock.
import type { Slip, V } from "./model";

export type PdfReceipt = {
  slip: Slip;
  /** Agency letterhead, when the agency set one. */
  brand: string | null;
  /** The public receipt link, printed and clickable. */
  url: string;
  /** The signed record's link, when the kernel signed this receipt. */
  signedUrl: string | null;
  /** The verified fix's link, when there is one. */
  fixUrl: string | null;
};

// ---- text ---------------------------------------------------------------------------------------

// Helvetica advance widths (1/1000 em) for ASCII 32..126, from the standard Adobe metrics.
const W = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556,
  556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556,
  556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

// Characters outside Latin-1 that WinAnsiEncoding still has, and plain stand-ins for the rest.
const WIN: Record<string, number> = { "€": 0x80, "‚": 0x82, "„": 0x84, "…": 0x85, "•": 0x95, "–": 0x96, "—": 0x97, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "™": 0x99 };
const SWAP: Record<string, string> = { "≤": "<=", "≥": ">=", "→": "->", "←": "<-", "✓": "", "✕": "x", "\u00a0": " ", "\u202f": " " };

/** The text as WinAnsi byte values. Anything the standard fonts cannot draw becomes "?". */
function bytesOf(text: string): number[] {
  const out: number[] = [];
  for (const ch of text.normalize("NFC")) {
    if (SWAP[ch] !== undefined) { for (const c of SWAP[ch]) out.push(c.charCodeAt(0)); continue; }
    const code = ch.codePointAt(0)!;
    if (WIN[ch] !== undefined) out.push(WIN[ch]);
    else if ((code >= 32 && code <= 126) || (code >= 0xa0 && code <= 0xff)) out.push(code);
    else if (code === 9 || code === 10 || code === 13) out.push(32);
    else out.push(63);
  }
  return out;
}

function widthOf(text: string, size: number, bold = false) {
  let w = 0;
  for (const b of bytesOf(text)) w += b >= 32 && b <= 126 ? W[b - 32] : 556;
  return (w * size * (bold ? 1.06 : 1)) / 1000;
}

/** A PDF string literal: (text) with ( ) \ escaped and bytes above 126 written in octal. */
function lit(text: string) {
  let s = "(";
  for (const b of bytesOf(text)) {
    if (b === 40 || b === 41 || b === 92) s += "\\" + String.fromCharCode(b);
    else if (b < 32 || b > 126) s += "\\" + b.toString(8).padStart(3, "0");
    else s += String.fromCharCode(b);
  }
  return s + ")";
}

/** Splits text into lines no wider than max points. A single over-long word is cut. */
export function wrap(text: string, size: number, max: number, bold = false): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (widthOf(next, size, bold) <= max) { line = next; continue; }
    if (line) lines.push(line);
    let w = word;
    while (widthOf(w, size, bold) > max) {
      let cut = Math.max(1, w.length - 1);
      while (cut > 1 && widthOf(w.slice(0, cut), size, bold) > max) cut--;
      lines.push(w.slice(0, cut));
      w = w.slice(cut);
    }
    line = w;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

// ---- drawing ------------------------------------------------------------------------------------

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const INK = hex("#000000");
const GREY = hex("#6E6E73");
const RULE = hex("#D1D1D6");
const FILL: Record<V, RGB> = { ok: hex("#34C759"), mid: hex("#FF9500"), bad: hex("#FF3B30") };
const DOT = { grey: hex("#8E8E93"), red: hex("#FF3B30"), blue: hex("#007AFF"), green: hex("#34C759"), orange: hex("#FF9500") } as const;
const VERDICT: Record<V, string> = { ok: "Proved", mid: "Inconclusive", bad: "Disproved" };

const PAGE_W = 595.28; // A4
const PAGE_H = 841.89;
const M = 56;
const n = (x: number) => (Math.round(x * 100) / 100).toString();

class Page {
  ops: string[] = [];
  links: { x: number; y: number; w: number; h: number; url: string }[] = [];
  /** Top of the next block, measured from the top of the page. */
  y = M;

  color(c: RGB, stroke = false) { this.ops.push(`${c.map(n).join(" ")} ${stroke ? "RG" : "rg"}`); }
  text(x: number, top: number, size: number, s: string, opts: { bold?: boolean; color?: RGB } = {}) {
    this.color(opts.color ?? INK);
    this.ops.push(`BT /${opts.bold ? "F2" : "F1"} ${n(size)} Tf ${n(x)} ${n(PAGE_H - top - size * 0.8)} Td ${lit(s)} Tj ET`);
  }
  rect(x: number, top: number, w: number, h: number, fill: RGB) {
    this.color(fill);
    this.ops.push(`${n(x)} ${n(PAGE_H - top - h)} ${n(w)} ${n(h)} re f`);
  }
  box(x: number, top: number, w: number, h: number, stroke: RGB) {
    this.color(stroke, true);
    this.ops.push(`0.75 w ${n(x)} ${n(PAGE_H - top - h)} ${n(w)} ${n(h)} re S`);
  }
  line(x1: number, top: number, x2: number, stroke: RGB, dash = false) {
    this.color(stroke, true);
    this.ops.push(`0.75 w ${dash ? "[3 3] 0 d " : ""}${n(x1)} ${n(PAGE_H - top)} m ${n(x2)} ${n(PAGE_H - top)} l S${dash ? " [] 0 d" : ""}`);
  }
  /** A filled circle drawn with four Bezier curves. */
  circle(cx: number, ctop: number, r: number, fill: RGB) {
    const k = 0.5523 * r;
    const cy = PAGE_H - ctop;
    this.color(fill);
    this.ops.push(
      `${n(cx + r)} ${n(cy)} m ${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} c ` +
      `${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} c ` +
      `${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} c ` +
      `${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} c f`,
    );
  }
  /** A white mark inside the verdict circle: tick, dash or cross. */
  mark(cx: number, ctop: number, r: number, v: V) {
    const cy = PAGE_H - ctop;
    const s = r / 14;
    this.color([1, 1, 1], true);
    this.ops.push(`${n(2.6 * s)} w 1 J 1 j`);
    if (v === "ok") this.ops.push(`${n(cx - 5.8 * s)} ${n(cy - 0.4 * s)} m ${n(cx - 2 * s)} ${n(cy - 4.2 * s)} l ${n(cx + 5.8 * s)} ${n(cy + 4 * s)} l S`);
    if (v === "mid") this.ops.push(`${n(cx - 6 * s)} ${n(cy)} m ${n(cx + 6 * s)} ${n(cy)} l S`);
    if (v === "bad") this.ops.push(`${n(cx - 4.5 * s)} ${n(cy + 4.5 * s)} m ${n(cx + 4.5 * s)} ${n(cy - 4.5 * s)} l S ${n(cx + 4.5 * s)} ${n(cy + 4.5 * s)} m ${n(cx - 4.5 * s)} ${n(cy - 4.5 * s)} l S`);
    this.ops.push("0 J 0 j");
  }
  /** Wrapped paragraph at the current y; moves y down. */
  para(s: string, size: number, opts: { bold?: boolean; color?: RGB; x?: number; width?: number; gap?: number } = {}) {
    const x = opts.x ?? M;
    const lines = wrap(s, size, opts.width ?? PAGE_W - 2 * M, opts.bold);
    for (const l of lines) {
      this.text(x, this.y, size, l, opts);
      this.y += size * 1.38;
    }
    this.y += opts.gap ?? 0;
  }
  /** Clickable text. A long address is shown shortened; the link itself stays whole. */
  link(x: number, top: number, url: string, size: number) {
    const bare = url.replace(/^https?:\/\//, "");
    const s = bare.length > 56 ? `${bare.slice(0, 40)}…${bare.slice(-8)}` : bare;
    this.text(x, top, size, s, { color: hex("#0066CC") });
    this.links.push({ x, y: PAGE_H - top - size, w: widthOf(s, size), h: size * 1.2, url });
  }
}

const utc = (iso: string) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  return { date, time };
};
const fixText = (m: number) => (m < 120 ? `${m} min` : m < 2880 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`);

/** The opening sentence, the same words the receipt page uses, with times in UTC. */
export function leadOf(s: Slip) {
  const { date, time } = utc(s.at);
  if (s.v === "bad") return `On ${date} at ${time} UTC, one run of ${s.workflow} reported success but the work was not there. Noticer caught it${s.fixMinutes !== null ? ` and the fix was verified within ${fixText(s.fixMinutes)}` : ""}.`;
  if (s.v === "ok") return `On ${date} at ${time} UTC, ${s.workflow} reported a run and Noticer checked that the result was really there.`;
  return `On ${date} at ${time} UTC, ${s.workflow} reported a run. Noticer could not confirm it, so it is not counted as a pass.`;
}

function draw(r: PdfReceipt): Page {
  const s = r.slip;
  const p = new Page();
  const right = PAGE_W - M;
  const width = right - M;

  // Letterhead
  const who = r.brand || "Noticer";
  p.rect(M, p.y, 22, 22, r.brand ? hex("#1C1C1E") : hex("#007AFF"));
  p.text(M + 11 - widthOf(who.charAt(0).toUpperCase(), 12, true) / 2, p.y + 5, 12, who.charAt(0).toUpperCase(), { bold: true, color: [1, 1, 1] });
  p.text(M + 30, p.y + 4, 14, who, { bold: true });
  const kind = s.v === "bad" ? "Failure receipt" : "Proof of work";
  p.text(right - widthOf(kind, 10), p.y + 7, 10, kind, { color: GREY });
  p.y += 34;
  p.line(M, p.y, right, RULE);
  p.y += 22;

  // Title and opening sentence
  p.para(`Prepared for ${s.client}`, 22, { bold: true, gap: 4 });
  p.para(leadOf(s), 11.5, { color: hex("#3C3C43"), gap: 18 });

  // Verdict
  p.circle(M + 14, p.y + 14, 14, FILL[s.v]);
  p.mark(M + 14, p.y + 14, 14, s.v);
  p.text(M + 38, p.y + 2, 18, s.title, { bold: true });
  p.text(M + 38, p.y + 22, 10, `${VERDICT[s.v]} · ${s.workflow}`, { color: GREY });
  p.y += 46;

  // Said versus found
  const half = width / 2;
  const boxH = 92;
  p.box(M, p.y, width, boxH, RULE);
  p.color(RULE, true);
  p.ops.push(`0.75 w ${n(M + half)} ${n(PAGE_H - p.y)} m ${n(M + half)} ${n(PAGE_H - p.y - boxH)} l S`);
  const side = (x: number, label: string, value: string, unit: string, c: RGB) => {
    p.text(x, p.y + 14, 10, label, { color: GREY });
    p.text(x, p.y + 30, 30, value, { bold: true, color: c });
    p.text(x, p.y + 66, 10, unit, { color: GREY });
  };
  side(M + 16, s.said.label, s.said.value, s.said.unit, INK);
  side(M + half + 16, s.found.label, s.found.value, s.found.unit, FILL[s.v]);
  p.y += boxH + 14;

  if (s.v === "bad") {
    const fixed = s.fixMinutes !== null;
    const msg = fixed ? `Fixed and verified within ${fixText(s.fixMinutes!)}` : "Waiting for the next verified run";
    p.rect(M, p.y, width, 30, fixed ? hex("#EAF8EE") : hex("#FFF4E5"));
    p.text(M + 14, p.y + 9, 11.5, msg, { bold: true, color: fixed ? hex("#1E7F3A") : hex("#A35A00") });
    p.y += 44;
  }

  // Timeline
  p.text(M, p.y, 10, "WHAT HAPPENED (UTC)", { bold: true, color: GREY });
  p.y += 20;
  for (const st of s.steps) {
    const { date, time } = utc(st.at);
    p.circle(M + 4, p.y + 6, 4, DOT[st.color]);
    p.text(M + 16, p.y, 10.5, `${date}, ${time}`, { bold: true });
    p.para(st.text, 10.5, { x: M + 120, width: width - 120, gap: 6 });
  }
  p.y += 8;

  // Signature and links
  p.line(M, p.y, right, RULE, true);
  p.y += 14;
  if (s.receiptId) {
    p.text(M, p.y, 10, "Signed record", { bold: true });
    p.text(M + 96, p.y, 10, `${s.receiptId.slice(0, 8)} … ${s.receiptId.slice(-8)}`, { color: GREY });
    p.y += 16;
    if (r.signedUrl) { p.link(M + 96, p.y, r.signedUrl, 9.5); p.y += 16; }
  } else {
    p.para("No signed record is attached to this receipt yet.", 10, { color: GREY, gap: 4 });
  }
  p.text(M, p.y, 10, "This receipt", { bold: true });
  p.link(M + 96, p.y, r.url, 9.5);
  p.y += 16;
  if (r.fixUrl) {
    p.text(M, p.y, 10, "The verified fix", { bold: true });
    p.link(M + 96, p.y, r.fixUrl, 9.5);
    p.y += 16;
  }

  // Footer, pinned to the bottom of the page
  const footTop = PAGE_H - M - 12;
  p.line(M, footTop - 10, right, RULE);
  p.text(M, footTop, 9, "Checked and signed by Noticer, independently of the workflow that made the claim.", { color: GREY });
  return p;
}

// ---- file ---------------------------------------------------------------------------------------

/** One-page PDF of a receipt, as bytes. */
export function receiptPdf(r: PdfReceipt): Uint8Array<ArrayBuffer> {
  const p = draw(r);
  const content = p.ops.filter(Boolean).join("\n");
  const annots = p.links.map(
    (l) => `<< /Type /Annot /Subtype /Link /Rect [${n(l.x)} ${n(l.y)} ${n(l.x + l.w)} ${n(l.y + l.h)}] /Border [0 0 0] /A << /S /URI /URI ${lit(l.url)} >> >>`,
  );
  // The document title is read with PDFDocEncoding, where the WinAnsi quote bytes mean other
  // characters, so it gets plain quotes and dashes.
  const title = `${r.slip.title}: ${r.slip.workflow} for ${r.slip.client}`
    .replace(/[“”„]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, "-").replace(/…/g, "...");
  const objs: string[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n(PAGE_W)} ${n(PAGE_H)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R${annots.length ? ` /Annots [${annots.map((_, i) => `${8 + i} 0 R`).join(" ")}]` : ""} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    `<< /Title ${lit(title)} /Producer (Noticer) /Creator (Noticer) >>`,
    ...annots,
  ];
  let out = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const offsets: number[] = [];
  objs.forEach((o, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // Every character above is a single byte (lit() escapes the rest), so offsets are byte offsets.
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}
