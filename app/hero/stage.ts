import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { TexturePass } from "three/addons/postprocessing/TexturePass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { icons } from "~/icons";

// The workshop for the 3D opening: studio light, glow, rounded solids, printed faces, the emblem, and a camera that ends square in front of the page's card.

export const NIGHT = "#0b1d2c";
export const TEAL = "#19c3bd";
export const MINT = "#a9ebe2";
/** Build, Modernize, Run: the same three accents as in app.css. */
export const ACCENTS = ["#ee6a4f", "#f2b632", "#a48fdd"] as const;

export type Card = { left: number; top: number; width: number; height: number };
export type Pointer = { x: number; y: number };
export type Hero = {
  resize(width: number, height: number, card: Card, above: number): void;
  /** progress: 0 the opening, 1 the second view, 2 behind the card. seconds: since the hero appeared. calm: nothing is being scrolled or pointed at. */
  frame(progress: number, seconds: number, pointer: Pointer, calm?: boolean): void;
};

export const { lerp, clamp } = THREE.MathUtils;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const between = (v: number, from: number, to: number) => smooth(clamp((v - from) / (to - from), 0, 1));
/** Arrives fast and settles. */
export const settle = (t: number) => 1 - (1 - clamp(t, 0, 1)) ** 4;

export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A solid with rounded corners and a soft edge that catches the light. Its front lies at z = depth / 2. */
export function slab(w: number, h: number, depth: number, r: number, bevel = Math.min(0.03, depth / 3)) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), { depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 10 });
  return g.translate(0, 0, bevel - depth / 2);
}

/** A flat face with its picture stretched from corner to corner. */
export function face(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 10);
  const { position: p, uv } = g.attributes;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** A thin line of light around an edge. */
export function outline(w: number, h: number, r: number, line: number) {
  const s = roundedRect(w, h, r);
  s.holes.push(new THREE.Path(roundedRect(w - 2 * line, h - 2 * line, Math.max(0.001, r - line)).getPoints(10)));
  return new THREE.ShapeGeometry(s, 10);
}

/** Brighter than white, so the glow picks it up. */
export const light = (color: string, strength: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), transparent: true });
export const metal = (color: string, roughness = 0.34) => new THREE.MeshPhysicalMaterial({ color, metalness: 0.9, roughness, clearcoat: 0.6, clearcoatRoughness: 0.25 });

type Ctx = CanvasRenderingContext2D;
const SANS = '"Montserrat Variable", sans-serif';
const HEAD = '"Archivo Variable", sans-serif';
export function print(w: number, h: number, draw: (x: Ctx) => void, background?: string) {
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [w, h];
  const x = canvas.getContext("2d")!;
  if (background) {
    x.fillStyle = background;
    x.fillRect(0, 0, w, h);
  }
  draw(x);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
/** Writes text, broken into lines when `width` is given; `upward` makes `top` the last line instead of the first. Returns the height it took. */
export function write(x: Ctx, value: string, left: number, top: number, size: number, { color = "#fff", weight = 600, head = false, width = Infinity, leading = 1.2, align = "left" as CanvasTextAlign, upward = false } = {}) {
  x.font = `${weight} ${size}px ${head ? HEAD : SANS}`;
  x.fontStretch = head ? "semi-expanded" : "normal";
  x.letterSpacing = head ? `${-size * 0.02}px` : "0px";
  x.fillStyle = color;
  x.textAlign = align;
  const lines = [""];
  for (const word of value.split(" ")) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (x.measureText(next).width > width && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  if (upward) top -= (lines.length - 1) * size * leading;
  lines.forEach((line, i) => x.fillText(line, left, top + i * size * leading));
  return lines.length * size * leading;
}

export function icon(x: Ctx, slug: string, left: number, top: number, size: number, color: string, line = 1.7) {
  x.save();
  x.translate(left, top);
  x.scale(size / 24, size / 24);
  Object.assign(x, { strokeStyle: color, lineWidth: line, lineCap: "round", lineJoin: "round" });
  x.stroke(new Path2D(icons[slug]));
  x.restore();
}

export const loadFonts = () => Promise.all([document.fonts.load(`600 40px ${SANS}`), document.fonts.load(`640 40px ${HEAD}`)]);

/** The supplied monogram as a solid, one unit wide, centred. Its outlines come from the supplied vector file (see tools/mark.ts). */
export async function emblem(front: THREE.Material, side: THREE.Material, depth = 0.09) {
  const doc = new DOMParser().parseFromString(await (await fetch("/brand/monogram.svg")).text(), "image/svg+xml");
  const alpha = new Set([...doc.querySelectorAll("mask")].filter((m) => m.getAttribute("style")?.includes("alpha")).map((m) => m.id));
  const size = Number(doc.documentElement.getAttribute("viewBox")!.split(" ")[2]);
  const mark = new THREE.Group();
  const loader = new SVGLoader();
  let n = 0;
  for (const p of doc.querySelectorAll("path")) {
    const mask = p.closest("mask");
    let shown = mask ? alpha.has(mask.id) : true;
    if (!mask) for (let g = p.closest("g"); g; g = g.parentElement?.closest("g") ?? null) if (alpha.has((g.getAttribute("mask") ?? "").slice(5, -1))) shown = false;
    if (!shown) continue;
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${p.getAttribute("d")}" fill="#000"/></svg>`);
    const shapes = paths.flatMap((q) => q.toShapes());
    if (!shapes.length) continue;
    const u = size / 100;
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shapes, { depth: depth * size, bevelThickness: 0.6 * u, bevelSize: 0.25 * u, bevelOffset: -0.25 * u, bevelSegments: 2, curveSegments: 14 }), [front, side]);
    mesh.position.z = (n++ % 4) * 0.5 * u; // the feathers overlap slightly
    mark.add(mesh);
  }
  mark.scale.set(1 / size, -1 / size, 1 / size);
  mark.position.set(-0.5, 0.5, -depth / 2);
  return new THREE.Group().add(mark);
}

/** The face of a module or chip: its icon, its group's colour and its name. */
export function plate(slug: string, name: string, accent: string) {
  return print(820, 500, (x) => {
    const sheen = x.createLinearGradient(0, 0, 500, 500);
    sheen.addColorStop(0, "rgba(169,235,226,.2)");
    sheen.addColorStop(0.55, "rgba(169,235,226,.02)");
    x.fillStyle = sheen;
    x.fillRect(0, 0, 820, 500);
    icon(x, slug, 50, 46, 138, MINT, 1.7);
    x.fillStyle = accent;
    x.beginPath();
    x.roundRect(664, 74, 100, 20, 10);
    x.fill();
    write(x, name, 54, 436, 64, { head: true, weight: 620, width: 730, leading: 1.12, upward: true });
  });
}

/** A soft round glow behind things. */
export function halo(color: string, size: number, strength = 1) {
  const map = print(256, 256, (x) => {
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [at, a] of [[0, 1], [0.25, 0.55], [0.55, 0.16], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`);
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: new THREE.Color(color).multiplyScalar(strength), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  sprite.scale.setScalar(size);
  return sprite;
}

/** A dark studio: three soft lamps and two strips, which is what makes glass and metal look like glass and metal. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#04090f");
  const lamp = (color: string, strength: number, w: number, h: number, at: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp("#ffffff", 7, 9, 5, [-3, 9, 4]);
  lamp("#8fe9ff", 5, 2, 12, [-10, 1, 3]);
  lamp("#ffffff", 9, 0.7, 12, [9, 2, 6]);
  lamp("#1fb8b4", 4, 10, 3, [3, -8, 3]);
  lamp("#5fa8ff", 2.5, 8, 5, [6, 4, -9]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const { texture } = pmrem.fromScene(room, 0.02);
  pmrem.dispose();
  room.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
  return texture;
}

export function createStage(canvas: HTMLCanvasElement, fov: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; // keeps the brand colours as they are
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 120);
  // Edges are smoothed once, on the scene; the glow then works on a plain copy, which costs far less.
  const picture = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.38, 0.55, 1);
  // The glow is soft anyway, so a quarter of the pixels is enough.
  const full = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => full(w / 2, h / 2);
  composer.addPass(new TexturePass(picture.texture));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let [width, height, above] = [1, 1, 0];
  let card: Card = { left: 0, top: 0, width: 1, height: 1 };
  let lower = 1; // how much sharpness a slow computer has given up
  let [slow, last] = [0, 0];
  const apply = () => {
    // At most 1.8 million pixels: more is hardly visible and makes laptops hot.
    const ratio = Math.min(devicePixelRatio, 1.75, Math.max(1, Math.sqrt(1.8e6 / (width * (height + above))))) * lower;
    composer.setPixelRatio(ratio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height + above, false);
    composer.setSize(width, height + above);
    picture.setSize(Math.floor(width * ratio), Math.floor((height + above) * ratio));
  };

  return {
    renderer, scene, camera, bloom,
    get aspect() { return width / height; },
    get card() { return card; },
    resize(w: number, h: number, c: Card, strip: number) {
      [width, height, above, card] = [w, h, strip, c];
      camera.aspect = w / h;
      apply();
    },
    /** Call once everything is in the scene: three.js only heeds a material's own envMapIntensity if it also holds the light itself. */
    ready() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        for (const m of [o.material].flat()) if (m instanceof THREE.MeshStandardMaterial && m.envMapIntensity !== 1) m.envMap = scene.environment;
      });
    },
    /** Slides the picture sideways by a part of the window, without bending it: the words keep the left. In a wide window they start further in. */
    shift(part: number) {
      const inset = Math.max(0, width - 1472) / 4;
      camera.setViewOffset(width, height, -part * width - inset * Math.min(1, part / 0.2), -above, width, height + above);
    },
    /** Where the camera must stand so that a flat thing `size` wide, centred on `at` and facing +z, lies right behind the card. */
    behindCard(at: THREE.Vector3, size: number, margin: number) {
      const unit = size / (card.width * margin);
      const away = (unit * height) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      return new THREE.Vector3(at.x - (card.left + card.width / 2 - width / 2) * unit, at.y + (card.top + card.height / 2 - height / 2) * unit, at.z + away);
    },
    draw(calm = false) {
      // A slower computer gets a slightly softer picture instead of a slower one. Changing the size stops everything for a moment,
      // so speed is judged while things move and the change waits until they rest. Before drawing: a new size clears the canvas.
      const now = performance.now();
      const took = now - last;
      last = now;
      if (!calm && took < 250) slow = slow * 0.98 + (took > 20 ? 0.02 : 0);
      if (calm && slow > 0.45 && lower > 0.65) {
        lower *= slow > 0.8 ? 0.75 : 0.88;
        slow = 0;
        apply();
      }
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);
      composer.render();
    },
  };
}

/** Lines of light, all in one mesh. Pulses travel from each path's first point to its last; `grow` draws the lines in. */
export function beams(paths: { points: THREE.Vector3[]; color: string; phase?: number }[], radius: number) {
  const parts = paths.map(({ points, color, phase = 0 }) => {
    const path = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(points[i - 1], points[i]));
    const g = new THREE.TubeGeometry(path, Math.max(8, points.length * 10), radius, 5);
    const { count } = g.attributes.position;
    const { r, g: green, b } = new THREE.Color(color);
    const info = new Float32Array(count * 3);
    const tint = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      info.set([g.attributes.uv.getX(i), phase, path.getLength()], i * 3);
      tint.set([r, green, b], i * 3);
    }
    g.setAttribute("info", new THREE.BufferAttribute(info, 3));
    g.setAttribute("tint", new THREE.BufferAttribute(tint, 3));
    return g;
  });
  const uniforms = { time: { value: 0 }, grow: { value: 1 }, base: { value: 0.35 }, pulse: { value: 5 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "attribute vec3 info, tint; varying vec3 vInfo, vTint; void main() { vInfo = info; vTint = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 vInfo, vTint; uniform float time, grow, base, pulse;
      void main() {
        if (vInfo.x > grow) discard;
        float d = fract(vInfo.x * vInfo.z * .3 - time * .34 + vInfo.y);
        gl_FragColor = vec4(vTint * (base + pulse * pow(smoothstep(.62, 1., d), 3.)), 1.);
      }`,
  });
  const mesh = new THREE.Mesh(mergeGeometries(parts), material);
  parts.forEach((g) => g.dispose());
  return Object.assign(mesh, { uniforms });
}
