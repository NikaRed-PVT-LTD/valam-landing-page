// Renders the blog cover images. Each cover picks a layout and a palette that suit its article, so the
// blog grid never repeats one template. Figures come from the articles themselves; don't invent new ones.
// Writes 1200x630 JPEG (for social cards) and WebP (for the page).
// Needs Google Chrome, cwebp (brew install webp) and macOS sips. Run when a post or screenshot changes:
//   node scripts/make-covers.mjs            all covers
//   node scripts/make-covers.mjs tax chit   only these
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
const out = path.join(pub, "images/blog");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const file = (p) => pathToFileURL(path.join(pub, p)).href;

// bg, ink (main text), soft (secondary text), accent (marks and highlights), panel (raised surfaces), line
const palettes = {
  forest: { bg: "#0a3d29", ink: "#ffffff", soft: "#bfe3d0", accent: "#b6f35a", panel: "rgba(255,255,255,.08)", line: "rgba(255,255,255,.2)", tagBg: "#b6f35a", tagInk: "#04180f" },
  paper: { bg: "#f4efe4", ink: "#10241a", soft: "#55665c", accent: "#0e6b47", panel: "#ffffff", line: "#ddd5c4", tagBg: "#10241a", tagInk: "#f4efe4" },
  turmeric: { bg: "#f2b33d", ink: "#1c1606", soft: "#5a4512", accent: "#0a4a32", panel: "#fbe3ad", line: "rgba(28,22,6,.2)", tagBg: "#1c1606", tagInk: "#f2b33d" },
  lime: { bg: "#c8f07a", ink: "#04180f", soft: "#2f4d1a", accent: "#0a4a32", panel: "#e6fbbf", line: "rgba(4,24,15,.18)", tagBg: "#04180f", tagInk: "#c8f07a" },
  mint: { bg: "#dcf1e5", ink: "#0b1f17", soft: "#3f5a4d", accent: "#16a068", panel: "#ffffff", line: "#bfe0cd", tagBg: "#0e6b47", tagInk: "#ffffff" },
  clay: { bg: "#ead6c3", ink: "#2b160b", soft: "#6b4a36", accent: "#b4532a", panel: "#f7ece1", line: "rgba(43,22,11,.16)", tagBg: "#b4532a", tagInk: "#fff7ef" },
};

const covers = {
  // big figure with an illustration
  budget: { layout: "figure", palette: "lime", tag: "Budgeting", label: "Left for each day", value: "₹530", sub: "₹16,000 for the rest of the month, split day by day", art: "days" },
  upi: { layout: "figure", palette: "forest", tag: "Budgeting", label: "Spent in November", value: "₹1,58,120", sub: "49 transactions, sorted into a few categories", art: "bars" },
  emergency: { layout: "figure", palette: "mint", tag: "Saving", label: "Emergency fund", value: "5.7 months", sub: "of essential costs covered by cash", art: "months" },
  impulse: { layout: "figure", palette: "turmeric", tag: "Habits", label: "Before you buy", value: "Wait 24 hours", sub: "Most urges pass. What you still want is worth buying", art: "clock" },
  // side by side comparison
  tax: { layout: "versus", palette: "paper", tag: "Tax", title: "Old regime or new?", sub: "Your own deductions decide which one costs less",
    sides: [{ name: "Old regime", lines: ["Higher slab rates", "Keeps your deductions"], chips: ["80C", "80D", "Home loan interest"] },
            { name: "New regime", lines: ["Lower slab rates", "Standard deduction, few others"], chips: ["Default", "Simple"] }] },
  payoff: { layout: "versus", palette: "forest", tag: "Loans", title: "Avalanche or snowball?", sub: "Same debts, same extra ₹5,000 a month, different order",
    sides: [{ name: "Avalanche", note: "Highest rate first", rows: [["Credit card", "3.5% a month"], ["Personal loan", "14% a year"], ["Friend", "No interest"]] },
            { name: "Snowball", note: "Smallest balance first", rows: [["Friend", "₹20,000"], ["Credit card", "₹40,000"], ["Personal loan", "₹1,50,000"]] }] },
  // an illustrated object
  cards: { layout: "object", palette: "mint", tag: "Credit cards", label: "Card bill due", value: "₹75,659", sub: "Pay in full by the due date and pay no interest", art: "card" },
  subscriptions: { layout: "object", palette: "clay", tag: "Saving", label: "₹199 a month is", value: "₹2,388 a year", sub: "Find every subscription and keep only what you use", art: "receipt" },
  chit: { layout: "object", palette: "turmeric", tag: "Saving", label: "Chit fund", value: "₹5,000 × 20", sub: "Early prize works like a loan, late prize like a deposit", art: "chit" },
  // a close crop of the real app
  "safe-to-spend": { layout: "phone", palette: "clay", tag: "Budgeting", label: "Safe to spend today", value: "₹224", sub: "After bills, EMIs, card dues and savings", screen: "m-safe" },
  privacy: { layout: "phone", palette: "paper", tag: "Privacy", label: "Your money data lives on", value: "This phone", sub: "Encrypted, offline first, no ads, no tracking", screen: "home" },
  split: { layout: "phone", palette: "lime", tag: "Shared money", label: "Owed to you", value: "₹1.1L", sub: "A settlement counts once the person receiving it confirms", screen: "wealth" },
  // progress along a path
  roadmap: { layout: "path", palette: "paper", tag: "Planning", title: "Six levels of money", sub: "Foundation to independence, one step at a time",
    steps: ["Foundation", "Stability", "Debt control", "Security", "Growth", "Independence"], current: 1 },
  loans: { layout: "timeline", palette: "lime", tag: "Loans", title: "Debt free by 2036", sub: "Roll each finished EMI into the next loan",
    bars: [{ label: "Paying each EMI as scheduled", end: 2044, muted: true }, { label: "Rolling finished EMIs forward", end: 2036 }], from: 2026 },
};

const fit = (s, big, small, n = 9) => (s.length > n ? small : big);

const brand = (c) => `<div class="brand"><img src="${file("images/logo.png")}" alt="">Valam<span class="tag">${c.tag}</span></div>`;

const art = {
  days: () => `<div class="days">${Array.from({ length: 30 }, (_, i) => `<span><b>${i + 1}</b>₹530</span>`).join("")}</div>`,
  bars: () => {
    const rows = [["Food and dining", 92], ["Shopping", 70], ["Transport", 54], ["Bills", 46], ["Everything else", 30]];
    return `<div class="bars"><div class="bars__head">This month by category</div>${rows.map(([l, w]) => `<div class="bar"><span>${l}</span><i style="width:${w}%"></i></div>`).join("")}</div>`;
  },
  months: () => `<div class="months"><div class="months__row">${[1, 2, 3, 4, 5, 6].map((m) => `<div class="m"><i style="height:${m <= 5 ? 100 : 70}%"></i><b>${m}</b></div>`).join("")}</div><div class="months__cap">Months of essential costs · aim for 3 to 6</div></div>`,
  clock: () => {
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2, r1 = 150, r2 = i % 6 === 0 ? 126 : 138;
      return `<line x1="${200 + r1 * Math.cos(a)}" y1="${200 + r1 * Math.sin(a)}" x2="${200 + r2 * Math.cos(a)}" y2="${200 + r2 * Math.sin(a)}" stroke="currentColor" stroke-width="${i % 6 === 0 ? 6 : 3}" stroke-linecap="round"/>`;
    }).join("");
    const end = (16 / 24) * Math.PI * 2 - Math.PI / 2;
    return `<svg class="clock" viewBox="0 0 400 400"><circle cx="200" cy="200" r="176" fill="var(--panel)"/>${ticks}<path d="M200 24 A176 176 0 1 1 ${200 + 176 * Math.cos(end)} ${200 + 176 * Math.sin(end)}" fill="none" stroke="var(--accent)" stroke-width="14" stroke-linecap="round"/><text x="200" y="214" text-anchor="middle" font-size="64" font-weight="800" fill="currentColor">24h</text><text x="200" y="256" text-anchor="middle" font-size="22" font-weight="600" fill="var(--soft)">then decide</text></svg>`;
  },
  card: () => `<div class="ccard"><div class="ccard__chip"></div><div class="ccard__num">•••• •••• •••• 4821</div><div class="ccard__row"><span>Statement</span><span>Due date</span></div></div>
    <div class="ctrack"><span class="dot"></span><span class="seg ok">Interest free days</span><span class="dot due"></span><span class="seg bad">Interest after this</span></div>`,
  receipt: () => `<div class="receipt"><div class="receipt__h">Subscriptions</div>${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m) => `<div class="r"><span>${m}</span><span>₹199</span></div>`).join("")}<div class="r total"><span>A year</span><span>₹2,388</span></div><div class="receipt__chips"><span>Keep</span><span>Downgrade</span><span>Cancel</span></div></div>`,
  chit: () => `<div class="chit"><div class="chit__h"><span>20 members · ₹5,000 a month</span><b>Pot ₹1,00,000</b></div><div class="chit__grid">${Array.from({ length: 20 }, (_, i) => `<span class="${i === 0 ? "early" : i === 19 ? "late" : ""}">${i + 1}</span>`).join("")}</div><div class="chit__legend"><span><i class="early"></i>Early prize: like a loan</span><span><i class="late"></i>Late prize: like a deposit</span></div></div>`,
};

const body = {
  figure: (c) => `<div class="col">${brand(c)}<div class="label">${c.label}</div><div class="value" style="font-size:${fit(c.value, 120, 84)}px">${c.value}</div><div class="sub">${c.sub}</div></div><div class="art art--${c.art}">${art[c.art]()}</div>`,
  object: (c) => `<div class="col col--narrow">${brand(c)}<div class="label">${c.label}</div><div class="value" style="font-size:${fit(c.value, 104, 76)}px">${c.value}</div><div class="sub">${c.sub}</div></div><div class="art art--${c.art}">${art[c.art]()}</div>`,
  versus: (c) => `<div class="vs">${brand(c)}<h1>${c.title}</h1><div class="vs__grid">${c.sides.map((s, i) => `<div class="side ${i ? "side--b" : ""}"><div class="side__name">${s.name}</div>${s.note ? `<div class="side__note">${s.note}</div>` : ""}${(s.lines ?? []).map((l) => `<div class="side__line">${l}</div>`).join("")}${(s.rows ?? []).map(([a, b], k) => `<div class="side__row"><em>${k + 1}</em><span>${a}</span><b>${b}</b></div>`).join("")}${s.chips ? `<div class="chips">${s.chips.map((x) => `<span>${x}</span>`).join("")}</div>` : ""}</div>`).join(`<div class="vs__or">vs</div>`)}</div><div class="sub">${c.sub}</div></div>`,
  phone: (c) => `<div class="col col--phone">${brand(c)}<div class="label">${c.label}</div><div class="value" style="font-size:${fit(c.value, 120, 92)}px">${c.value}</div><div class="sub">${c.sub}</div></div><div class="disc"></div><div class="bigphone"><img src="${file(`images/screens/${c.screen}.jpg`)}" alt=""></div>`,
  path: (c) => `<div class="pathwrap">${brand(c)}<h1>${c.title}</h1><div class="sub">${c.sub}</div><div class="stairs">${c.steps.map((s, i) => `<div class="stair ${i === c.current ? "is-here" : i < c.current ? "is-done" : ""}" style="height:${110 + i * 46}px"><b>${i + 1}</b><span>${s}</span>${i === c.current ? `<em>Level ${i + 1} of ${c.steps.length}</em>` : ""}</div>`).join("")}</div></div>`,
  timeline: (c) => {
    const max = Math.max(...c.bars.map((b) => b.end)), span = max - c.from;
    const years = Array.from({ length: span / 2 + 1 }, (_, i) => c.from + i * 2);
    return `<div class="tl">${brand(c)}<h1>${c.title}</h1><div class="sub">${c.sub}</div><div class="tl__chart">${c.bars.map((b) => `<div class="tl__row ${b.muted ? "muted" : ""}"><span>${b.label}</span><div class="tl__track"><i style="width:${((b.end - c.from) / span) * 100}%"><b>${b.end}</b></i></div></div>`).join("")}<div class="tl__axis">${years.map((y) => `<span>${y}</span>`).join("")}</div></div></div>`;
  },
};

const css = (p) => `
@font-face { font-family: J; src: url("${file("fonts/PlusJakartaSans-Variable.ttf")}"); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
:root { --bg:${p.bg}; --ink:${p.ink}; --soft:${p.soft}; --accent:${p.accent}; --panel:${p.panel}; --line:${p.line}; }
body { position: relative; width: 1200px; height: 630px; overflow: hidden; font-family: J, sans-serif; color: var(--ink); background: var(--bg); }
.brand { display: flex; align-items: center; gap: 12px; font-weight: 800; font-size: 24px; }
.brand img { width: 40px; height: 40px; border-radius: 11px; }
.tag { margin-left: 8px; padding: 6px 14px; border-radius: 999px; font-size: 15px; font-weight: 700; background: ${p.tagBg}; color: ${p.tagInk}; }
.label { font-size: 24px; font-weight: 600; color: var(--soft); margin-top: 44px; }
.value { line-height: 1; font-weight: 800; letter-spacing: -.035em; margin: 10px 0 18px; color: var(--ink); }
.sub { font-size: 22px; line-height: 1.4; color: var(--soft); max-width: 30ch; }
h1 { font-size: 64px; line-height: 1.02; letter-spacing: -.035em; font-weight: 800; margin-top: 30px; }
.chips { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
.chips span { padding: 7px 16px; border-radius: 999px; font-size: 18px; font-weight: 600; border: 1.5px solid var(--line); }

/* figure / object: text left, art right */
.col { position: absolute; left: 80px; top: 72px; width: 560px; }
.col--narrow { width: 500px; }
.art { position: absolute; right: 72px; top: 50%; transform: translateY(-50%); }
.days { display: grid; grid-template-columns: repeat(6, 72px); gap: 8px; }
.days span { height: 72px; border-radius: 14px; background: var(--panel); display: flex; flex-direction: column; justify-content: space-between; padding: 8px 10px; font-size: 15px; font-weight: 700; color: var(--accent); }
.days span b { font-size: 13px; color: var(--soft); font-weight: 600; }
.bars { width: 440px; padding: 30px; border-radius: 28px; background: var(--panel); border: 1px solid var(--line); }
.bars__head { font-size: 18px; font-weight: 700; color: var(--soft); margin-bottom: 22px; }
.bar { margin-bottom: 18px; } .bar span { display: block; font-size: 17px; font-weight: 600; margin-bottom: 8px; }
.bar i { display: block; height: 14px; border-radius: 7px; background: var(--accent); }
.months__row { display: flex; gap: 14px; align-items: flex-end; height: 300px; }
.m { width: 62px; height: 100%; border-radius: 16px; background: var(--panel); border: 1px solid var(--line); position: relative; overflow: hidden; display: flex; align-items: flex-end; }
.m i { display: block; width: 100%; background: var(--accent); }
.m b { position: absolute; top: 12px; left: 0; right: 0; text-align: center; font-size: 20px; color: #fff; }
.m:last-child b { color: var(--soft); }
.months__cap { margin-top: 16px; font-size: 17px; font-weight: 600; color: var(--soft); }
.clock { width: 400px; height: 400px; color: var(--ink); font-family: J, sans-serif; }
.ccard { width: 420px; height: 262px; border-radius: 26px; padding: 30px; background: #0a4a32; color: #fff; box-shadow: 0 24px 40px -24px rgba(4,24,15,.6); display: flex; flex-direction: column; justify-content: space-between; transform: rotate(-4deg); }
.ccard__chip { width: 56px; height: 42px; border-radius: 8px; background: #e9c46a; }
.ccard__num { font-size: 26px; letter-spacing: .08em; font-weight: 600; }
.ccard__row { display: flex; justify-content: space-between; font-size: 15px; color: #bfe3d0; }
.ctrack { display: flex; align-items: center; gap: 10px; margin-top: 48px; width: 460px; font-size: 18px; font-weight: 700; }
.ctrack .dot { width: 16px; height: 16px; border-radius: 50%; background: var(--ink); flex: none; } .ctrack .dot.due { background: var(--accent); }
.ctrack .seg { flex: 1; padding: 12px 14px; border-radius: 12px; } .seg.ok { background: var(--panel); color: var(--accent); } .seg.bad { border: 1.5px dashed var(--line); color: var(--soft); }
.receipt { width: 330px; padding: 26px 28px 30px; background: var(--panel); border-radius: 6px 6px 0 0; transform: rotate(3deg); box-shadow: 0 24px 40px -26px rgba(43,22,11,.5); font-size: 16px; -webkit-mask: linear-gradient(#000 0 0) top/100% calc(100% - 12px) no-repeat, radial-gradient(circle at 10px 0, transparent 9px, #000 10px) bottom/20px 12px repeat-x; }
.receipt__h { font-weight: 800; font-size: 20px; padding-bottom: 10px; border-bottom: 2px dashed var(--line); margin-bottom: 8px; }
.r { display: flex; justify-content: space-between; padding: 3px 0; color: var(--soft); font-variant-numeric: tabular-nums; }
.r.total { margin-top: 8px; padding-top: 10px; border-top: 2px dashed var(--line); font-weight: 800; font-size: 20px; color: var(--ink); }
.receipt__chips { display: flex; gap: 6px; margin-top: 14px; } .receipt__chips span { font-size: 13px; font-weight: 700; padding: 5px 10px; border-radius: 999px; border: 1.5px solid var(--line); }
.receipt__chips span:last-child { background: var(--accent); color: #fff7ef; border-color: var(--accent); }
.chit { width: 470px; padding: 28px; border-radius: 26px; background: var(--panel); }
.chit__h { display: flex; justify-content: space-between; align-items: baseline; font-size: 16px; font-weight: 600; color: var(--soft); margin-bottom: 18px; } .chit__h b { font-size: 22px; color: var(--ink); }
.chit__grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.chit__grid span { height: 58px; border-radius: 12px; display: grid; place-items: center; font-weight: 800; font-size: 18px; border: 1.5px solid var(--line); color: var(--soft); }
.chit__grid .early { background: var(--accent); color: #fbe3ad; border-color: var(--accent); }
.chit__grid .late { background: var(--ink); color: #fbe3ad; border-color: var(--ink); }
.chit__legend { display: flex; gap: 18px; margin-top: 16px; font-size: 15px; font-weight: 600; }
.chit__legend i { display: inline-block; width: 12px; height: 12px; border-radius: 4px; margin-right: 6px; vertical-align: -1px; }
.chit__legend i.early { background: var(--accent); } .chit__legend i.late { background: var(--ink); }

/* versus */
.vs { position: absolute; inset: 0 80px; display: flex; flex-direction: column; justify-content: center; } .vs h1 { margin: 24px 0 26px; }
.vs__grid { display: grid; grid-template-columns: 1fr 64px 1fr; align-items: stretch; }
.vs__or { display: grid; place-items: center; font-size: 22px; font-weight: 800; color: var(--soft); }
.side { padding: 26px 30px; border-radius: 24px; background: var(--panel); border: 1px solid var(--line); }
.side--b { background: transparent; border: 2px solid var(--accent); }
.side__name { font-size: 34px; font-weight: 800; letter-spacing: -.02em; }
.side__note { font-size: 20px; font-weight: 600; color: var(--accent); margin: 2px 0 8px; }
.side__line { font-size: 23px; color: var(--soft); margin-top: 6px; }
.side__row { display: grid; grid-template-columns: 28px 1fr auto; gap: 10px; align-items: center; font-size: 21px; padding: 7px 0; border-top: 1px solid var(--line); }
.side__row:first-of-type { border-top: 0; } .side__row em { font-style: normal; font-weight: 800; color: var(--accent); } .side__row b { font-weight: 700; }
.vs > .sub { margin-top: 22px; max-width: none; font-size: 22px; }

/* phone close-up */
.col--phone { width: 560px; }
.disc { position: absolute; right: -80px; top: -40px; width: 640px; height: 640px; border-radius: 50%; background: var(--panel); }
.bigphone { position: absolute; right: 150px; top: 80px; width: 330px; height: 716px; padding: 11px; border-radius: 56px; background: #0b1f17; transform: rotate(-8deg); box-shadow: 0 30px 50px -24px rgba(0,0,0,.55); }
.bigphone img { width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: 46px; display: block; }

/* path */
.pathwrap { position: absolute; inset: 64px 80px; } .pathwrap > .sub { margin-top: 12px; max-width: none; }
.stairs { position: absolute; left: 0; right: 0; bottom: -64px; display: flex; align-items: flex-end; gap: 10px; }
.stair { flex: 1; border-radius: 18px 18px 0 0; background: var(--panel); border: 1px solid var(--line); border-bottom: 0; padding: 16px; display: flex; flex-direction: column; gap: 4px; position: relative; }
.stair b { font-size: 26px; color: var(--soft); } .stair span { font-size: 18px; font-weight: 700; }
.stair.is-done { background: var(--line); }
.stair.is-here { background: var(--accent); color: #fff; border-color: var(--accent); } .stair.is-here b { color: #cfeedd; }
.stair em { position: absolute; top: -44px; left: 0; font-style: normal; font-size: 16px; font-weight: 800; padding: 6px 12px; border-radius: 999px; background: var(--ink); color: var(--bg); }

/* timeline */
.tl { position: absolute; inset: 64px 80px; } .tl > .sub { margin-top: 12px; max-width: none; }
.tl__chart { margin-top: 54px; }
.tl__row { margin-bottom: 26px; } .tl__row > span { display: block; font-size: 19px; font-weight: 700; margin-bottom: 10px; }
.tl__track { height: 52px; border-radius: 14px; background: var(--panel); }
.tl__track i { display: flex; align-items: center; justify-content: flex-end; height: 100%; border-radius: 14px; background: var(--accent); padding-right: 16px; }
.tl__track b { color: #e6fbbf; font-size: 22px; font-weight: 800; }
.tl__row.muted .tl__track i { background: transparent; border: 2px dashed var(--soft); } .tl__row.muted b { color: var(--soft); } .tl__row.muted > span { color: var(--soft); }
.tl__axis { display: flex; justify-content: space-between; font-size: 15px; font-weight: 600; color: var(--soft); }
`;

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><style>${css(palettes[c.palette])}</style></head><body>${body[c.layout](c)}</body></html>`;

const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const previewOnly = process.argv.includes("--preview"); // write PNGs to a temp folder and print it, touch nothing in public/
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "valam-covers-"));
for (const [name, c] of Object.entries(covers)) {
  if (only.length && !only.includes(name)) continue;
  const page = path.join(tmp, `${name}.html`);
  fs.writeFileSync(page, html(c));
  const png = path.join(tmp, `${name}.png`);
  execFileSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=2000", `--screenshot=${png}`, pathToFileURL(page).href], { stdio: "ignore" });
  if (previewOnly) { console.log("preview", png); continue; }
  execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", path.join(out, `${name}.webp`)]);
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "84", png, "--out", path.join(out, `${name}.jpg`)], { stdio: "ignore" });
  console.log("cover", name);
}
if (!previewOnly) fs.rmSync(tmp, { recursive: true, force: true });
