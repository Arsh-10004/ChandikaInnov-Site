import * as THREE from "three";
import { promises, services, site, testimonials, workflow } from "~/content";

// Everything on the desk says something true about the company: the words come from content.ts, the logo from the supplied files.
export const INK = "#0e2233";
export const GREY = "#5b6b75";
export const RULE = "#cfd7da";
export const TEAL = "#04777a";
export const MARK = "#a9ebe2";

export type Ctx = CanvasRenderingContext2D;
export type Logos = { colour: HTMLImageElement; white: HTMLImageElement };

export async function loadLogos(): Promise<Logos> {
  const load = async (src: string) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    return image;
  };
  const [colour, white] = await Promise.all([
    load("/brand/logo-full-colour.svg"),
    load("/brand/logo-white.svg"),
    document.fonts.load('600 40px "Montserrat Variable"'),
    document.fonts.load('italic 500 11px "Bodoni Moda Variable"'),
  ]);
  return { colour, white };
}

export function sheet(w: number, h: number, draw: (x: Ctx) => void, background = "#fdfdfb") {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const x = canvas.getContext("2d")!;
  x.fillStyle = background;
  x.fillRect(0, 0, w, h);
  draw(x);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

const SANS = '"Montserrat Variable", sans-serif';
export function text(x: Ctx, value: string, left: number, top: number, size = 26, color = INK, weight = 500, align: CanvasTextAlign = "left") {
  x.font = `${weight} ${size}px ${SANS}`;
  x.fillStyle = color;
  x.textAlign = align;
  x.fillText(value, left, top);
}

/** Text broken into lines; returns the height it took. */
export function block(x: Ctx, value: string, left: number, top: number, width: number, size: number, color = GREY, weight = 500, align: CanvasTextAlign = "left") {
  x.font = `${weight} ${size}px ${SANS}`;
  const lines = [""];
  for (const word of value.split(" ")) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (x.measureText(next).width > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((line, i) => text(x, line, left, top + i * size * 1.35, size, color, weight, align));
  return lines.length * size * 1.35;
}

/** The brand face. Drawn at 11px and scaled up, because larger sizes switch to a cut whose thin strokes vanish on the desk. */
export function display(x: Ctx, value: string, left: number, top: number, size: number, color = INK, align: CanvasTextAlign = "left") {
  x.save();
  x.translate(left, top);
  x.scale(size / 11, size / 11);
  x.font = 'italic 500 11px "Bodoni Moda Variable", serif';
  x.fillStyle = color;
  x.textAlign = align;
  x.fillText(value, 0, 0);
  const width = (x.measureText(value).width * size) / 11;
  x.restore();
  return width;
}

/** A headline, run over with the highlighter. */
export function title(x: Ctx, value: string, left: number, top: number, size: number, mark = true) {
  const width = display(x, value, left, top, size);
  if (mark) {
    x.fillStyle = MARK;
    x.fillRect(left - 16, top - size * 0.42, width + 36, size * 0.56);
  }
  display(x, value, left, top, size);
}

export function rule(x: Ctx, left: number, top: number, right: number, bottom = top, color = RULE, width = 3) {
  x.strokeStyle = color;
  x.lineWidth = width;
  x.beginPath();
  x.moveTo(left, top);
  x.lineTo(right, bottom);
  x.stroke();
}

export function tick(x: Ctx, left: number, top: number, size = 58) {
  x.strokeStyle = INK;
  x.lineWidth = 4;
  x.strokeRect(left, top, size, size);
  x.strokeStyle = TEAL;
  x.lineWidth = 11;
  x.beginPath();
  x.moveTo(left + size * 0.15, top + size * 0.5);
  x.lineTo(left + size * 0.45, top + size * 0.85);
  x.lineTo(left + size * 1.2, top - size * 0.2);
  x.stroke();
}

export const steps = ({ colour }: Logos) =>
  sheet(1240, 1754, (x) => {
    x.drawImage(colour, 70, 70, 560, 140);
    title(x, "How we work", 100, 370, 118);
    workflow.forEach((step, i) => {
      const y = 540 + i * 200;
      text(x, String(i + 1), 100, y + 34, 92, TEAL, 650);
      text(x, step.title, 220, y - 6, 50, INK, 650);
      text(x, step.get, 220, y + 52, 34, GREY);
      if (i < 5) rule(x, 100, y + 96, 1140);
    });
  });

export const promiseSheet = ({ colour }: Logos) =>
  sheet(1240, 1674, (x) => {
    title(x, "Our promises", 100, 420, 118);
    promises.forEach((p, i) => {
      const y = 620 + i * 270;
      tick(x, 100, y - 50, 70);
      text(x, p.title, 230, y, 52, INK, 650);
      block(x, p.text, 230, y + 62, 900, 34);
    });
    x.drawImage(colour, 70, 1440, 560, 140);
  });

export const feedback = ({ colour }: Logos) =>
  sheet(1240, 1754, (x) => {
    x.drawImage(colour, 70, 70, 560, 140);
    title(x, "Client feedback", 100, 370, 118);
    testimonials.forEach((t, i) => {
      const y = 530 + i * 300;
      text(x, t.label, 100, y, 48, INK, 650);
      const used = block(x, t.excerpt, 100, y + 58, 1040, 34);
      text(x, t.client, 100, y + used + 72, 34, TEAL, 650);
      if (i < 3) rule(x, 100, y + 226, 1140);
    });
  });

/** The clean page that ends up on top, where the site lays its own card. */
export const page = () => sheet(620, 877, (x) => {
  // A visible edge, or the white sheet seems to rub out the words it covers.
  x.strokeStyle = "#8b989f";
  x.lineWidth = 5;
  x.strokeRect(0, 0, 620, 877);
});

export const envelope = ({ colour }: Logos) =>
  sheet(
    1320, 660,
    (x) => {
      x.drawImage(colour, 60, 50, 640, 160);
      site.address.forEach((line, i) => text(x, line, 92, 270 + i * 50, 34, GREY));
      rule(x, 92, 450, 1228, 450, "#cbbfa8", 4);
      x.fillStyle = MARK;
      x.fillRect(80, 505, 690, 70);
      text(x, site.email, 96, 556, 44, INK, 650);
    },
    "#efe7d6",
  );

/** The old laptop shows the services, under the white logo. */
export const laptopScreen = ({ white }: Logos) =>
  sheet(
    1024, 768,
    (x) => {
      x.drawImage(white, 34, 26, 480, 120);
      services.forEach((s, i) => {
        const y = 212 + i * 60;
        rule(x, 60, y - 42, 964, y - 42, "#24465a", 2);
        text(x, s.name, 60, y, 33, "#fff", 600);
        text(x, s.group, 964, y, 28, MARK, 600, "right");
      });
    },
    "#0e2a3c",
  );

/** A sheet with a slight curl at two corners, lying flat on the desk. */
export function paper(map: THREE.Texture, width: number, height: number, curl: number) {
  const geometry = new THREE.PlaneGeometry(width, height, 40, 40);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / width;
    const v = p.getY(i) / height;
    p.setZ(i, curl * (2.4 * Math.max(0, u + v) ** 3 + 1.2 * Math.max(0, -u - v - 0.3) ** 2));
  }
  geometry.computeVertexNormals();
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: 0.85, side: THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.sheet = true;
  return mesh;
}
