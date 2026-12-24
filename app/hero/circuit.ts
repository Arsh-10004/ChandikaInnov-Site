import * as THREE from "three";
import { groups, services } from "~/content";
import { ACCENTS, beams, between, clamp, createStage, emblem, face, halo, type Hero, lerp, light, loadFonts, metal, MINT, NIGHT, outline, plate, print, settle, slab, TEAL } from "./stage";

// A board seen from low above it: the emblem on the processor, one chip per service, light running between them.
// The board faces +z, so "above" is towards the viewer.

const CPU = 2.7;
const GAP = 22; // pixels between the card and the outside of the glowing frame
const [W, H] = [2.05, 1.25]; // one chip
/** Build along the top, Modernize on the left, Run on the right. */
const SPOTS: [number, number][] = [[-2.7, 3.65], [0, 3.65], [2.7, 3.65], [-4, 1.7], [-4, 0.05], [-4, -1.6], [4, 1.7], [4, 0.05], [4, -1.6]];

/** The same "random" numbers every time. */
function dice(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** The bare board: fine copper lines on a grid, drawn once. */
function board() {
  const roll = dice(7);
  return print(2048, 2048, (x) => {
    x.lineJoin = "round";
    for (let i = 0; i < 420; i++) {
      let [px, py] = [Math.round(roll() * 85) * 24, Math.round(roll() * 85) * 24];
      const across = roll() > 0.5;
      x.strokeStyle = `rgba(45, 128, 142, ${0.14 + roll() * 0.3})`;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(px, py);
      for (let k = 0; k < 3; k++) {
        const run = Math.round(2 + roll() * 9) * 24;
        const bend = (1 + Math.round(roll() * 2)) * 24 * (roll() > 0.5 ? 1 : -1);
        if (across) x.lineTo((px += run), py);
        else x.lineTo(px, (py += run));
        x.lineTo((px += across ? Math.abs(bend) : bend), (py += across ? bend : Math.abs(bend)));
      }
      x.stroke();
      x.beginPath();
      x.arc(px, py, 7, 0, Math.PI * 2);
      x.lineWidth = 4;
      x.stroke();
    }
  }, "#081c2a");
}

export async function createCircuit(canvas: HTMLCanvasElement): Promise<Hero> {
  const front = new THREE.MeshPhysicalMaterial({ color: "#e6f4f4", metalness: 0.1, roughness: 0.4, clearcoat: 0.4, envMapIntensity: 0.6 });
  const side = new THREE.MeshStandardMaterial({ color: "#0b6f74", emissive: TEAL, emissiveIntensity: 1.2, metalness: 0.5, roughness: 0.3 });
  const [mark] = await Promise.all([emblem(front, side, 0.07), loadFonts()]);
  const stage = createStage(canvas, 30);
  const { scene, camera } = stage;
  scene.fog = new THREE.Fog(NIGHT, 12, 25);
  const key = new THREE.DirectionalLight("#dff4ff", 1.8);
  key.position.set(-6, 5, 7);
  const glow = new THREE.PointLight(TEAL, 10, 8);
  glow.position.set(0, 0, 1.6);
  scene.add(key, glow);

  const map = board();
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(66, 66), new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.3, envMapIntensity: 0.35 }));
  scene.add(ground);

  // The processor
  const steel = metal("#6f8a97", 0.34);
  steel.envMapIntensity = 0.7;
  const cpu = new THREE.Group();
  const carrier = new THREE.Mesh(slab(CPU, CPU, 0.16, 0.12), metal("#1b3a4a", 0.4));
  carrier.position.z = 0.1;
  const cap = new THREE.Mesh(slab(CPU * 0.8, CPU * 0.8, 0.2, 0.14), new THREE.MeshPhysicalMaterial({ color: "#16384a", metalness: 0.7, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.6 }));
  cap.position.z = 0.26;
  const rim = light(TEAL, 2.6);
  const frame = new THREE.Mesh(outline(CPU * 0.9, CPU * 0.9, 0.16, 0.03), rim);
  frame.position.z = 0.185;
  mark.scale.setScalar(CPU * 0.68);
  mark.position.z = 0.44;
  const aura = halo("#0b8f92", 6.5, 0.3);
  aura.position.z = 0.12;
  cpu.add(carrier, cap, frame, mark, aura);
  scene.add(cpu);

  // One chip per service
  const plastic = new THREE.MeshPhysicalMaterial({ color: "#0d2433", roughness: 0.5, metalness: 0.2, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.45 });
  const body = slab(W, H, 0.24, 0.07);
  const plane = face(W, H, 0.07);
  const edge = outline(W, H, 0.07, 0.014);
  const pinSpots: [number, number, number][] = [];
  const names: { left: boolean; material: THREE.Material }[] = [];
  services.forEach((s, i) => {
    const [cx, cy] = SPOTS[i % SPOTS.length];
    const accent = ACCENTS[groups.findIndex((g) => g.name === s.group)];
    const chip = new THREE.Group();
    const words = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ map: plate(s.slug, s.name, accent), transparent: true, fog: false }));
    words.position.z = 0.126;
    names.push({ left: cx < -3, material: words.material });
    const line = new THREE.Mesh(edge, light(accent, 1.25));
    line.position.z = 0.124;
    chip.add(new THREE.Mesh(body, plastic), words, line);
    chip.position.set(cx, cy, 0.17);
    scene.add(chip);
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) pinSpots.push([cx - W / 2 + 0.17 + (k * (W - 0.34)) / 8, cy + s * (H / 2 + 0.05), 0.05]);
  });

  /** Many equal parts, drawn as one. */
  const many = (g: THREE.BufferGeometry, m: THREE.Material, spots: [number, number, number][]) => {
    const mesh = new THREE.InstancedMesh(g, m, spots.length);
    const at = new THREE.Matrix4();
    spots.forEach((p, i) => mesh.setMatrixAt(i, at.makeTranslation(...p)));
    scene.add(mesh);
  };
  many(new THREE.BoxGeometry(0.09, 0.17, 0.05), steel, pinSpots);
  const cpuPins: [number, number, number][] = [];
  for (let k = 0; k < 20; k++) for (const s of [-1, 1]) {
    const along = -CPU / 2 + 0.18 + (k * (CPU - 0.36)) / 19;
    cpuPins.push([along, s * (CPU / 2 + 0.05), 0.05], [s * (CPU / 2 + 0.05), along, 0.05]);
  }
  many(new THREE.BoxGeometry(0.06, 0.06, 0.06), steel, cpuPins);
  // Small parts in tidy rows, clear of the chips and the light
  const [small, tall]: [number, number, number][][] = [[], []];
  for (let k = 0; k < 6; k++) small.push([-2.1 + k * 0.3, -2.75, 0.06], [0.6 + k * 0.3, -2.75, 0.06], [-2.1 + k * 0.3, -3.1, 0.06], [0.6 + k * 0.3, -3.1, 0.06]);
  for (let k = 0; k < 4; k++) tall.push([5.9 + (k % 2) * 0.62, 2.6 - k * 0.62, 0.24]);
  many(new THREE.BoxGeometry(0.14, 0.22, 0.12), steel, small);
  many(new THREE.CylinderGeometry(0.22, 0.22, 0.48, 32).rotateX(Math.PI / 2), steel, tall);

  // Four lanes from every chip to the processor, with the 45 degree bends of a real board
  const v = (x: number, y: number) => new THREE.Vector3(x, y, 0.035);
  const lanes = services.flatMap((s, i) => {
    const [cx, cy] = SPOTS[i % SPOTS.length];
    const color = i % 2 ? TEAL : MINT;
    return [0, 1, 2, 3].map((k) => {
      const gap = (k - 1.5) * 0.13;
      const phase = (i * 0.31 + k * 0.23) % 1;
      if (i < 3) {
        const inner = Math.sign(cx) * 0.85 + gap;
        const [top, foot] = [cy - H / 2 - 0.1, CPU / 2 + 0.05];
        const across = Math.abs(cx + gap - inner);
        const bend = top - 0.22 - (Math.sign(cx) * gap + 0.2) * 0.5;
        const drop = Math.min(across, bend - foot - 0.12);
        return { points: across < 0.01 ? [v(cx + gap, top), v(inner, foot)] : [v(cx + gap, top), v(cx + gap, bend), v(cx + gap - Math.sign(cx) * drop, bend - drop), v(inner, bend - drop), v(inner, foot)], color, phase };
      }
      const way = Math.sign(cx);
      const inner = (cy + 0.25) * 0.42 + gap;
      const [out, into] = [cx - way * (W / 2), way * (CPU / 2 + 0.05)];
      const rise = Math.abs(cy + gap - inner);
      const bend = out - way * (0.35 + (Math.sign(cy - inner) * gap + 0.2) * 0.5);
      return { points: rise < 0.01 ? [v(out, cy + gap), v(into, inner)] : [v(out, cy + gap), v(bend, cy + gap), v(bend - way * rise, inner), v(into, inner)], color, phase };
    });
  });
  const wires = beams(lanes, 0.016);
  scene.add(wires);

  const middle = new THREE.Vector3(0, 0, frame.position.z); // the glowing frame, which ends up around the card
  const [from, look] = [new THREE.Vector3(), new THREE.Vector3()];

  stage.ready();
  return {
    resize: stage.resize,
    frame(progress, seconds, pointer, calm) {
      const over = between(progress, 0.05, 0.95);
      const flat = between(progress, 1.15, 1.7);
      const on = settle((seconds - 0.3) / 2.4);
      // The left chips lie under the headline at first and under the second one later, so their names come and go.
      const [arrive, leave] = [between(progress, 0.3, 0.6), 1 - between(progress, 1.2, 1.35)];
      const last = 1 - between(progress, 1.4, 1.6);
      names.forEach(({ left, material }) => { material.opacity = left ? arrive * leave : last; });
      wires.uniforms.time.value = seconds * 1.4;
      wires.uniforms.grow.value = on * 1.001;
      wires.uniforms.base.value = lerp(0.22, 0.6, over);
      wires.uniforms.pulse.value = lerp(4, 8, over);
      const beat = 0.85 + Math.sin(seconds * 1.6) * 0.15;
      rim.opacity = on * beat;
      side.emissiveIntensity = lerp(0.5, 0.9, over) * on;
      glow.intensity = lerp(9, 14, over) * on * beat * (1 - flat * 0.6);
      // The emblem sinks into the processor, and the page's card lights up in its place.
      const sunk = between(progress, 1.45, 1.7);
      mark.position.z = lerp(0.56 + Math.sin(seconds * 0.8) * 0.04, 0.1, sunk);
      mark.visible = sunk < 1;
      aura.material.opacity = on * lerp(0.7, 1, over) * (1 - flat * 0.7);

      const step = clamp(1.72 / stage.aspect, 1, 1.5);
      const sway = Math.sin(seconds * 0.16) * 0.5 * (1 - flat);
      from.set(lerp(-1.7, 0, over) + sway + pointer.x * 0.5, lerp(-10.4, -10.6, over) - pointer.y * 0.3, lerp(7.4, 16.4, over) - (1 - on) * 1.2).multiplyScalar(step);
      // The processor takes the shape of the card, whatever the window, with the same gap on all sides.
      const { width, height } = stage.card;
      const gap = 2 * GAP;
      scene.scale.y = lerp(1, (height + gap) / (width + gap), flat);
      const end = stage.behindCard(middle, CPU * 0.9, (width + gap) / width);
      camera.position.copy(from).lerp(end, flat);
      camera.lookAt(look.set(lerp(0.1, 0, over), lerp(0.55, 0.6, over), 0).lerp(end.setZ(0), flat));
      stage.shift(lerp(0.245, 0.22, over) * (1 - flat));
      stage.draw(calm);
    },
  };
}
