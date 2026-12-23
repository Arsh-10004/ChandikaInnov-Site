import { services } from "../app/content";
import { block, type Ctx, GREY, INK, type Logos, MARK, paper, RULE, sheet, TEAL, text, tick, title } from "../app/desk/papers";

// One drawing per service, made only from that service's own words in content.ts and the supplied logo.
const HAND = '"Segoe Print", "Bradley Hand", cursive';
const of = (slug: string) => services.find((s) => s.slug === slug)!;

const line = (x: Ctx, points: [number, number][], color = TEAL, width = 7) => {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.lineJoin = x.lineCap = "round";
  x.beginPath();
  points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
};
const card = (x: Ctx, left: number, top: number, w: number, h: number, fill = "#fff", edge = INK) => {
  x.beginPath();
  x.roundRect(left, top, w, h, 22);
  x.fillStyle = fill;
  x.fill();
  x.strokeStyle = edge;
  x.lineWidth = 5;
  x.stroke();
};

/** Text in the middle of a box, on as many lines as it needs. */
const centred = (x: Ctx, value: string, left: number, top: number, w: number, h: number, size: number) => {
  const lines = Math.round(block(x, value, left, -999, w - 40, size, INK, 650) / (size * 1.35));
  block(x, value, left + w / 2, top + h / 2 + size * 0.36 - ((lines - 1) * size * 1.35) / 2, w - 40, size, INK, 650, "center");
};
const arrow = (x: Ctx, from: [number, number], to: [number, number]) => {
  line(x, [from, to]);
  const turn = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const end = (by: number): [number, number] => [to[0] - 32 * Math.cos(turn + by), to[1] - 32 * Math.sin(turn + by)];
  line(x, [end(0.6), to, end(-0.6)]);
};

/** What we build: a web platform, connected systems, a phone app, and a part added to existing software. */
const software = ({ colour }: Logos) => sheet(1240, 1754, (x) => {
  x.drawImage(colour, 70, 70, 560, 140);
  title(x, "Software", 100, 370, 124);
  const draw: Record<string, (l: number, t: number) => void> = {
    web: (l, t) => { card(x, l, t, 470, 330); x.fillStyle = MARK; x.fillRect(l + 30, t + 90, 120, 210); x.fillStyle = RULE; [90, 165, 240].forEach((y) => x.fillRect(l + 180, t + y, 260, 50)); line(x, [[l, t + 60], [l + 470, t + 60]], INK, 5); },
    api: (l, t) => { card(x, l, t + 85, 160, 160, MARK); card(x, l + 310, t + 85, 160, 160); arrow(x, [l + 180, t + 135], [l + 290, t + 135]); arrow(x, [l + 290, t + 195], [l + 180, t + 195]); },
    app: (l, t) => { card(x, l + 135, t, 200, 330); x.fillStyle = MARK; x.fillRect(l + 160, t + 45, 150, 100); x.fillStyle = RULE; [170, 220].forEach((y) => x.fillRect(l + 160, t + y, 150, 30)); line(x, [[l + 215, t + 295], [l + 255, t + 295]], INK, 6); },
    add: (l, t) => { [[0, 170], [155, 170], [0, 20]].forEach(([a, b]) => card(x, l + 20 + a, t + b, 145, 140, RULE)); card(x, l + 175, t + 20, 145, 140, MARK); line(x, [[l + 380, t + 55], [l + 380, t + 125]]); line(x, [[l + 345, t + 90], [l + 415, t + 90]]); },
  };
  of("custom-software-development").offers.forEach((o, i) => {
    const left = 100 + (i % 2) * 570;
    const top = 470 + Math.floor(i / 2) * 610;
    draw[/web/i.test(o.title) ? "web" : /api/i.test(o.title) ? "api" : /mobile/i.test(o.title) ? "app" : "add"](left, top);
    block(x, o.title, left, top + 405, 500, 46, INK, 650);
  });
});

/** First the right use, then agents or documents, then testing. */
const ai = ({ colour }: Logos) => sheet(1240, 1754, (x) => {
  const [use, agents, papers, testing] = of("ai-consulting-automation").offers.map((o) => o.title);
  x.drawImage(colour, 70, 70, 560, 140);
  title(x, "AI & Automation", 100, 370, 112);
  const box = (value: string, left: number, top: number, w: number, fill?: string) => { card(x, left, top, w, 220, fill); centred(x, value, left, top, w, 220, 52); };
  box(use, 270, 500, 700);
  arrow(x, [500, 730], [350, 870]);
  arrow(x, [740, 730], [890, 870]);
  box(agents, 90, 890, 490, MARK);
  box(papers, 660, 890, 490, MARK);
  text(x, "or", 620, 1015, 50, GREY, 600, "center");
  arrow(x, [350, 1120], [500, 1260]);
  arrow(x, [890, 1120], [740, 1260]);
  box(testing, 270, 1280, 700);
});

/** A page layout, as we would sketch it. */
const websites = ({ colour, white }: Logos) => sheet(1240, 1754, (x) => {
  const s = of("cms-solutions");
  x.drawImage(colour, 70, 60, 480, 120);
  [0, 1, 2].forEach((i) => { x.fillStyle = RULE; x.fillRect(720 + i * 150, 112, 110, 18); });
  x.fillStyle = "#12344a";
  x.fillRect(80, 220, 1080, 660);
  x.globalAlpha = 0.14;
  x.drawImage(white, 0, 0, 300, 300, 640, 300, 560, 560);
  x.globalAlpha = 1;
  block(x, s.summary, 140, 410, 880, 76, "#fff", 650);
  x.fillStyle = MARK;
  x.fillRect(140, 730, 300, 84);
  s.offers.forEach((o, i) => {
    const left = 80 + (i % 2) * 560;
    const top = 950 + Math.floor(i / 2) * 370;
    x.fillStyle = i === 0 || i === 3 ? "#cfe9e7" : "#dbe4e7";
    x.fillRect(left, top, 520, 210);
    text(x, o.title, left, top + 270, 42, INK, 650);
  });
});

const crm = () => sheet(1240, 1240, (x) => {
  for (let y = 250; y < 1200; y += 200) { x.fillStyle = "#d9c878"; x.fillRect(60, y, 1120, 4); }
  const hand = (value: string, y: number, color: string) => { x.font = `76px ${HAND}`; x.fillStyle = color; x.fillText(value, 90, y); };
  hand("CRM", 210, TEAL);
  of("salesforce-crm-customizations").offers.forEach((o, i) => {
    x.font = `76px ${HAND}`;
    const size = Math.min(76, (76 * 1060) / x.measureText(o.title).width);
    x.font = `${size}px ${HAND}`;
    x.fillStyle = "#1c4f8f";
    x.fillText(o.title, 90, 410 + i * 200);
  });
}, "#f8e79a");

/** A checklist: for the clipboard, and for security. */
const list = (slug: string, heading: string, top: number) => ({ colour }: Logos) => sheet(1240, 1674, (x) => {
  title(x, heading, 100, top, heading.length > 12 ? 104 : 124);
  of(slug).offers.forEach((o, i) => {
    const y = top + 200 + i * 220;
    tick(x, 100, y - 54, 74);
    text(x, o.title, 240, y, 54, INK, 650);
    x.fillStyle = RULE;
    x.fillRect(100, y + 76, 1040, 3);
  });
  x.drawImage(colour, 70, 1450, 560, 140);
});

const cloud = ({ colour }: Logos) => sheet(1754, 1240, (x) => {
  x.drawImage(colour, 60, 60, 520, 130);
  title(x, "Cloud", 1330, 180, 120);
  const cloudShape = () => {
    x.beginPath();
    x.moveTo(420, 1080);
    x.bezierCurveTo(60, 1080, 80, 640, 430, 660);
    x.bezierCurveTo(480, 280, 1010, 240, 1130, 530);
    x.bezierCurveTo(1440, 430, 1660, 660, 1540, 830);
    x.bezierCurveTo(1660, 980, 1520, 1080, 1360, 1080);
    x.closePath();
  };
  cloudShape();
  x.fillStyle = "#dff3f1";
  x.fill();
  x.strokeStyle = TEAL;
  x.lineWidth = 9;
  x.stroke();
  of("cloud-transformation").offers.forEach((o, i) => {
    const left = 340 + (i % 2) * 540;
    const top = 720 + Math.floor(i / 2) * 170;
    card(x, left, top, 510, 145);
    centred(x, o.title, left, top, 510, 145, 42);
  });
});

/** What robots do, what people do, and what both lead to. */
const rpa = ({ colour }: Logos) => sheet(1754, 1240, (x) => {
  const [robots, entry, cleaning, exceptions] = of("rpa-manual-data-services").offers.map((o) => o.title);
  x.drawImage(colour, 60, 60, 520, 130);
  title(x, "Software robots", 100, 380, 104);
  title(x, "People", 950, 380, 104);
  const box = (value: string, left: number, top: number, w: number, h: number, fill?: string) => { card(x, left, top, w, h, fill); centred(x, value, left, top, w, h, 50); };
  box(robots, 100, 460, 700, 380);
  box(entry, 950, 460, 700, 175);
  box(exceptions, 950, 665, 700, 175);
  box(cleaning, 100, 920, 1550, 180, MARK);
});

/** The laptop on the ERP and CRM page shows that page's own steps. */
const erp = ({ white }: Logos) => sheet(1024, 768, (x) => {
  const parts = of("erp-crm-modernization").offers.map((o) => o.title);
  x.drawImage(white, 34, 22, 440, 110);
  parts.slice(0, 3).forEach((value, i) => {
    const top = 160 + i * 150;
    card(x, 60, top, 500, 100, "#fff");
    centred(x, value, 60, top, 500, 100, 42);
    if (i < 2) line(x, [[310, top + 106], [310, top + 142]], MARK, 9);
  });
  line(x, [[570, 210], [630, 210], [630, 510], [570, 510]], MARK, 6);
  line(x, [[630, 360], [670, 360]], MARK, 6);
  card(x, 680, 290, 290, 140, MARK);
  centred(x, parts[3], 680, 290, 290, 140, 40);
  text(x, "One working system", 60, 690, 44, "#fff", 650);
}, "#0e2a3c");

export const documents = {
  software: (l: Logos) => paper(software(l), 0.21, 0.297, 0.014),
  ai: (l: Logos) => paper(ai(l), 0.21, 0.297, 0.014),
  websites: (l: Logos) => paper(websites(l), 0.21, 0.297, 0.014),
  crm: () => paper(crm(), 0.15, 0.15, 0.014),
  digitization: (l: Logos) => paper(list("digitization", "Digitization", 420)(l), 0.2, 0.27, 0.004),
  security: (l: Logos) => paper(list("cybersecurity-compliance", "Cybersecurity", 260)(l), 0.21, 0.284, 0.008),
  cloud: (l: Logos) => paper(cloud(l), 0.297, 0.21, 0.01),
  rpa: (l: Logos) => paper(rpa(l), 0.297, 0.21, 0.008),
};

export const screens = { erp };
