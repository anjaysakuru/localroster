import type { jsPDF as JsPDF } from "jspdf";
import { agreementSections, compensationLines, money, REPORTING_THRESHOLD, type DealModel } from "./deal";

type RGB = [number, number, number];
const NAVY: RGB = [11, 27, 51];
const NAVY_SOFT: RGB = [30, 52, 88];
const EMERALD: RGB = [16, 185, 129];
const EMERALD_DARK: RGB = [4, 120, 87];
const AMBER: RGB = [245, 158, 11];
const AMBER_BG: RGB = [255, 247, 230];
const INK: RGB = [17, 24, 39];
const MUTED: RGB = [100, 116, 139];
const LINE: RGB = [226, 232, 240];
const CARD: RGB = [246, 248, 251];

// Standard PDF fonts only cover Latin-1; normalise everything else.
export function pdfText(s: string): string {
  return s
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u00B7]/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "");
}

async function newDoc(format: [number, number]): Promise<JsPDF> {
  const { jsPDF } = await import("jspdf");
  return new jsPDF({ unit: "pt", format, orientation: "portrait", compress: true });
}

const fill = (doc: JsPDF, c: RGB) => doc.setFillColor(c[0], c[1], c[2]);
const stroke = (doc: JsPDF, c: RGB) => doc.setDrawColor(c[0], c[1], c[2]);
const color = (doc: JsPDF, c: RGB) => doc.setTextColor(c[0], c[1], c[2]);

function wrap(doc: JsPDF, text: string, size: number, style: "normal" | "bold" | "italic", width: number): string[] {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  return doc.splitTextToSize(pdfText(text), width) as string[];
}

function drawLines(doc: JsPDF, lines: string[], x: number, y: number, size: number, lh: number, draw: boolean, c: RGB = INK, style: "normal" | "bold" | "italic" = "normal") {
  if (draw) {
    doc.setFont("helvetica", style);
    doc.setFontSize(size);
    color(doc, c);
    lines.forEach((l, i) => doc.text(l, x, y + size * 0.8 + i * lh));
  }
  return y + lines.length * lh;
}

function ellipsize(doc: JsPDF, text: string, width: number): string {
  let t = pdfText(text);
  if (doc.getTextWidth(t) <= width) return t;
  while (t.length > 1 && doc.getTextWidth(t + "...") > width) t = t.slice(0, -1);
  return t.trimEnd() + "...";
}

// Largest font size (<= max) at which text wraps into at most maxLines lines.
function fitWrap(doc: JsPDF, text: string, max: number, min: number, width: number, maxLines: number, style: "normal" | "bold" = "bold") {
  let size = max;
  let lines = wrap(doc, text, size, style, width);
  while (lines.length > maxLines && size > min) {
    size -= 0.5;
    lines = wrap(doc, text, size, style, width);
  }
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(doc, lines[maxLines - 1] + " ...", width);
  }
  return { size, lines };
}

function fitScale(render: (s: number, draw: boolean) => number, limit: number): number {
  for (let s = 1; s >= 0.6; s -= 0.02) {
    if (render(s, false) <= limit) return s;
  }
  return 0.6;
}

const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "deal";

/* ----------------------------- Sponsor Agreement ---------------------------- */

export async function buildAgreementPdf(m: DealModel): Promise<JsPDF> {
  const W = 612, H = 792, M = 54;
  const doc = await newDoc([W, H]);
  const CW = W - M * 2;
  const SIG_H = 92;
  const FOOTER_H = 30;
  const titleFit = fitWrap(doc, `${m.biz}  x  ${m.athlete}`, 20, 12, CW - 150, 3);
  const titleLH = titleFit.size * 1.18;
  const HEADER_H = Math.max(78, 40 + titleFit.lines.length * titleLH + 8);
  const bodyTop = HEADER_H + 22;
  const bodyLimit = H - FOOTER_H - SIG_H - 10;
  const sections = agreementSections(m);

  const intro = `This NIL Sponsorship Agreement is made between ${m.biz}${m.owner ? ` (represented by ${m.owner})` : ""}${m.city ? `, ${m.city}` : ""} and ${m.athlete}${m.athleteHandle ? ` (${m.athleteHandle})` : ""}. Plain-English terms:`;

  const render = (s: number, draw: boolean) => {
    const body = 9.2 * s, head = 10.2 * s, lh = body * 1.36;
    let y = bodyTop;
    y = drawLines(doc, wrap(doc, intro, body, "italic", CW), M, y, body, lh, draw, MUTED, "italic");
    y += 8 * s;
    for (const sec of sections) {
      if (draw) {
        fill(doc, EMERALD);
        doc.rect(M, y + 1, 3, head * 0.95, "F");
      }
      y = drawLines(doc, wrap(doc, sec.heading.toUpperCase(), head, "bold", CW - 10), M + 9, y, head, head * 1.3, draw, NAVY, "bold");
      y += 3 * s;
      for (const p of sec.paragraphs ?? []) {
        y = drawLines(doc, wrap(doc, p, body, "normal", CW), M, y, body, lh, draw);
        y += 3 * s;
      }
      for (const b of sec.bullets ?? []) {
        const lines = wrap(doc, b, body, "normal", CW - 14);
        if (draw) {
          fill(doc, EMERALD_DARK);
          doc.circle(M + 4, y + body * 0.5, 1.6 * Math.max(s, 0.8), "F");
        }
        y = drawLines(doc, lines, M + 14, y, body, lh, draw);
        y += 2.5 * s;
      }
      y += 7 * s;
    }
    return y;
  };

  const s = fitScale(render, bodyLimit);

  // Header
  fill(doc, NAVY);
  doc.rect(0, 0, W, HEADER_H, "F");
  fill(doc, EMERALD);
  doc.rect(0, HEADER_H, W, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  color(doc, EMERALD);
  doc.text("LOCALROSTER  |  NIL SPONSOR AGREEMENT", M, 30);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(titleFit.size);
  titleFit.lines.forEach((l, i) => doc.text(l, M, 40 + titleFit.size * 0.8 + i * titleLH));
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfText(`Effective: ${m.start}`), W - M, 30, { align: "right" });
  doc.text(pdfText(`Due: ${m.due}`), W - M, 44, { align: "right" });
  doc.text(pdfText(`Value: ${money(m.total)}${m.commission > 0 ? ` + ${m.commission}%` : ""}`), W - M, 58, { align: "right" });

  render(s, true);

  // Signatures
  const sy = H - FOOTER_H - SIG_H;
  stroke(doc, LINE);
  doc.setLineWidth(0.6);
  doc.line(M, sy, W - M, sy);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  color(doc, NAVY);
  doc.text("SIGNATURES", M, sy + 16);
  const colW = (CW - 30) / 2;
  const sig = (x: number, role: string, name: string) => {
    stroke(doc, INK);
    doc.setLineWidth(0.8);
    doc.line(x, sy + 52, x + colW, sy + 52);
    doc.line(x + colW * 0.62, sy + 78, x + colW, sy + 78);
    doc.line(x, sy + 78, x + colW * 0.55, sy + 78);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    color(doc, MUTED);
    doc.text(ellipsize(doc, `${role}`, colW - 50) + " signature", x, sy + 61);
    doc.text("Printed name", x, sy + 87);
    doc.text("Date", x + colW * 0.62, sy + 87);
    color(doc, INK);
    if (name) {
      const w = colW * 0.55 - 4;
      doc.setFontSize(9);
      const size = Math.max(6.5, Math.min(9, (9 * w) / Math.max(doc.getTextWidth(pdfText(name)), 1)));
      doc.setFontSize(size);
      doc.text(ellipsize(doc, name, w), x + 2, sy + 75);
    }
  };
  sig(M, `Business Owner - ${m.biz}`, m.owner);
  sig(M + colW + 30, "Athlete", m.athlete.startsWith("[") ? "" : m.athlete);

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  color(doc, MUTED);
  doc.text(
    pdfText("Template generated with LocalRoster. Not legal advice - review with your school's compliance office or an attorney before signing. Athletes under 18 need a parent/guardian signature."),
    W / 2,
    H - 16,
    { align: "center", maxWidth: CW },
  );
  return doc;
}

/* ---------------------------- Locker-Room Brief ----------------------------- */

export async function buildBriefPdf(m: DealModel): Promise<JsPDF> {
  const W = 396, H = 792, M = 22;
  const doc = await newDoc([W, H]);
  const CW = W - M * 2;
  const FOOTER_H = 28;

  const compliance: string[] = [];
  if (m.ftc) compliance.push("Put #ad or #sponsored at the START of every caption and on-screen in videos. Turn on the Paid Partnership label.");
  if (m.ncaa) compliance.push("No school logos, uniforms or trademarks unless your school approves in writing.");
  if (m.showReporting) compliance.push(`Deal is ${money(m.total)} (${money(REPORTING_THRESHOLD)}+): report it to your school / NIL clearinghouse within 5 business days.`);

  const nameFit = fitWrap(doc, m.athlete, 24, 16, CW, 2);
  const bizFit = fitWrap(doc, `x ${m.biz}`, 12, 9, CW, 2);
  const metaFit = fitWrap(doc, `${m.sport}  |  ${m.school}`, 8.5, 7, CW, 2, "normal");
  const header = (s: number, draw: boolean) => {
    let hy = 38;
    const nameLH = nameFit.size * 1.12, bizLH = bizFit.size * 1.25, metaLH = metaFit.size * 1.3;
    const nameY = hy;
    hy += nameFit.lines.length * nameLH + 4;
    const bizY = hy;
    hy += bizFit.lines.length * bizLH + 4;
    const metaY = hy;
    hy += metaFit.lines.length * metaLH + 6;
    const badgeY = hy;
    if (m.engagement) hy += 15 + 10;
    const hh = Math.max(hy + 4, 110);
    if (draw) {
      fill(doc, NAVY);
      doc.rect(0, 0, W, hh, "F");
      fill(doc, EMERALD);
      doc.rect(0, hh, W, 4, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      color(doc, AMBER);
      doc.text("LOCKER-ROOM BRIEF", M, 26);
      doc.setTextColor(203, 213, 225);
      doc.setFont("helvetica", "normal");
      doc.text("by LocalRoster", W - M, 26, { align: "right" });
      doc.setTextColor(255, 255, 255);
      drawLines(doc, nameFit.lines, M, nameY, nameFit.size, nameLH, true, [255, 255, 255], "bold");
      drawLines(doc, bizFit.lines, M, bizY, bizFit.size, bizLH, true, EMERALD, "bold");
      drawLines(doc, metaFit.lines, M, metaY, metaFit.size, metaLH, true, [203, 213, 225], "normal");
      if (m.engagement) {
        const label = pdfText(`${m.engagement.rate.toFixed(1)}% engagement  |  ${m.engagement.multiple >= 1 ? `${m.engagement.multiple.toFixed(1)}x avg influencer` : "growing audience"}`);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        const tw = doc.getTextWidth(label) + 16;
        fill(doc, m.engagement.multiple >= 1 ? EMERALD : AMBER);
        doc.roundedRect(M, badgeY, tw, 15, 7.5, 7.5, "F");
        color(doc, NAVY);
        doc.text(label, M + 8, badgeY + 10.5);
      }
    }
    return hh + 4;
  };

  const sectionTitle = (title: string, y: number, s: number, draw: boolean, c: RGB = NAVY) => {
    const size = 8.5 * s;
    if (draw) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(size);
      color(doc, c);
      doc.text(title, M, y + size * 0.8);
    }
    return y + size + 6 * s;
  };

  const render = (s: number, draw: boolean) => {
    let y = header(s, draw) + 14 * s;
    const body = 9 * s, lh = body * 1.35;

    // Date cards
    const cardH = 40 * s;
    const cw = (CW - 10) / 2;
    const dateCard = (x: number, label: string, value: string, accent: RGB) => {
      if (!draw) return;
      fill(doc, CARD);
      doc.roundedRect(x, y, cw, cardH, 6, 6, "F");
      fill(doc, accent);
      doc.rect(x, y + 6, 3, cardH - 12, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7 * s);
      color(doc, MUTED);
      doc.text(label, x + 12, y + 14 * s);
      doc.setFontSize(10.5 * s);
      color(doc, INK);
      doc.text(pdfText(value), x + 12, y + 30 * s, { maxWidth: cw - 16 });
    };
    dateCard(M, "CAMPAIGN STARTS", m.start, EMERALD);
    dateCard(M + cw + 10, "EVERYTHING DUE BY", m.due, AMBER);
    y += cardH + 14 * s;

    // Deliverables
    y = sectionTitle("YOUR DELIVERABLES", y, s, draw);
    const items = m.deliverables.length ? m.deliverables : [{ title: "Deliverables to be confirmed", detail: "Your sponsor will send details." }];
    items.forEach((d, i) => {
      const tl = wrap(doc, d.title, 9.5 * s, "bold", CW - 40);
      const dl = wrap(doc, d.detail, 8 * s, "normal", CW - 40);
      const h = tl.length * 9.5 * s * 1.3 + dl.length * 8 * s * 1.35 + 14 * s;
      if (draw) {
        stroke(doc, LINE);
        doc.setLineWidth(0.8);
        fill(doc, [255, 255, 255]);
        doc.roundedRect(M, y, CW, h, 6, 6, "FD");
        fill(doc, EMERALD);
        doc.circle(M + 16, y + 7 * s + 7, 8 * Math.max(s, 0.8), "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(String(i + 1), M + 16, y + 7 * s + 10, { align: "center" });
      }
      let iy = y + 7 * s;
      iy = drawLines(doc, tl, M + 32, iy, 9.5 * s, 9.5 * s * 1.3, draw, INK, "bold");
      drawLines(doc, dl, M + 32, iy, 8 * s, 8 * s * 1.35, draw, MUTED);
      y += h + 6 * s;
    });
    y += 6 * s;

    // Must tag
    const tags = [...m.mentions, ...m.hashtags];
    const tagLines = wrap(doc, tags.join("   "), 13 * s, "bold", CW - 24);
    const codeLines = m.promoCode ? wrap(doc, `PROMO CODE: ${m.promoCode}${m.itemName ? `   |   ${m.itemName}` : ""}`, 9.5 * s, "bold", CW - 24) : [];
    const boxH = 22 * s + tagLines.length * 13 * s * 1.25 + (codeLines.length ? codeLines.length * 9.5 * s * 1.3 + 4 * s : 0) + 8 * s;
    if (draw) {
      fill(doc, AMBER_BG);
      stroke(doc, AMBER);
      doc.setLineWidth(1.2);
      doc.roundedRect(M, y, CW, boxH, 6, 6, "FD");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8 * s);
      doc.setTextColor(180, 83, 9);
      doc.text("MUST TAG ON EVERY POST", M + 12, y + 15 * s);
    }
    const ty = drawLines(doc, tagLines, M + 12, y + 22 * s, 13 * s, 13 * s * 1.25, draw, NAVY, "bold");
    if (codeLines.length) drawLines(doc, codeLines, M + 12, ty + 4 * s, 9.5 * s, 9.5 * s * 1.3, draw, EMERALD_DARK, "bold");
    y += boxH + 14 * s;

    // Talking points
    y = sectionTitle("TALKING POINTS (USE YOUR OWN WORDS)", y, s, draw);
    for (const tp of m.talkingPoints) {
      const lines = wrap(doc, tp, body, "normal", CW - 14);
      if (draw) {
        fill(doc, EMERALD);
        doc.circle(M + 4, y + body * 0.5, 2 * Math.max(s, 0.8), "F");
      }
      y = drawLines(doc, lines, M + 14, y, body, lh, draw);
      y += 3.5 * s;
    }
    y += 10 * s;

    // You get
    y = sectionTitle("YOU GET", y, s, draw, EMERALD_DARK);
    for (const c of [...compensationLines(m), `Payment terms: ${m.paymentTerms}`]) {
      const lines = wrap(doc, c, body, "normal", CW - 14);
      if (draw) {
        fill(doc, EMERALD_DARK);
        doc.rect(M + 2, y + body * 0.35, 4 * Math.max(s, 0.8), 4 * Math.max(s, 0.8), "F");
      }
      y = drawLines(doc, lines, M + 14, y, body, lh, draw);
      y += 2.5 * s;
    }

    if (compliance.length) {
      y += 10 * s;
      y = sectionTitle("STAY ELIGIBLE", y, s, draw, [190, 18, 60]);
      for (const c of compliance) {
        const lines = wrap(doc, c, 8.5 * s, "normal", CW - 14);
        if (draw) {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(8.5 * s);
          doc.setTextColor(190, 18, 60);
          doc.text("!", M + 3, y + 8.5 * s * 0.8);
        }
        y = drawLines(doc, lines, M + 14, y, 8.5 * s, 8.5 * s * 1.35, draw);
        y += 2.5 * s;
      }
    }
    return y;
  };

  const s = fitScale(render, H - FOOTER_H - 8);
  render(s, true);

  stroke(doc, LINE);
  doc.setLineWidth(0.6);
  doc.line(M, H - FOOTER_H, W - M, H - FOOTER_H);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  color(doc, MUTED);
  doc.text(pdfText(`Questions? Contact ${m.owner || m.biz}${m.bizHandle.startsWith("@[") ? "" : ` (${m.bizHandle})`}`), M, H - 12, { maxWidth: CW - 70 });
  color(doc, NAVY_SOFT);
  doc.text("LocalRoster", W - M, H - 12, { align: "right" });
  return doc;
}

export async function downloadAgreement(m: DealModel) {
  const doc = await buildAgreementPdf(m);
  doc.save(`${slug(m.biz)}-x-${slug(m.athlete)}-sponsor-agreement.pdf`);
}

export async function downloadBrief(m: DealModel) {
  const doc = await buildBriefPdf(m);
  doc.save(`${slug(m.athlete)}-locker-room-brief.pdf`);
}
