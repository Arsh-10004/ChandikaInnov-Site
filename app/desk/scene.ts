import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { envelope, feedback, laptopScreen, loadLogos, page, paper, promiseSheet, steps } from "./papers";

/** x and z in metres on the desk, height, turn, size. */
type Pose = [x: number, z: number, y: number, turn: number];
/** `moves`: for each of the two changes, its place in the queue, how high it is lifted and how far it swings towards us, so nothing passes through anything. */
type Move = [turn: number, lift: number, swing?: number];
type Thing = { object: THREE.Object3D; poses: [Pose, Pose, Pose]; moves: [Move, Move]; tag?: THREE.Vector3 };

export const NAVY = "#0e2233";
export const tags = ["laptop", "steps", "promises", "feedback", "envelope"] as const;
export type Tag = (typeof tags)[number];

const loader = new GLTFLoader();
async function model(name: string) {
  const { scene } = await loader.loadAsync(`/models/${name}.gltf`);
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
  });
  return scene;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const between = (v: number, from: number, to: number) => ease(THREE.MathUtils.clamp((v - from) / (to - from), 0, 1));

export async function createDesk(canvas: HTMLCanvasElement) {
  const [hdr, laptop, clipboard, stapler, stationery, logos] = await Promise.all([
    new HDRLoader().loadAsync("/models/studio.hdr"),
    model("classic_laptop"),
    model("clipboard"),
    model("vintage_stapler"),
    model("stationery_supplies"),
    loadLogos(),
  ]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NAVY);
  scene.fog = new THREE.Fog(NAVY, 13.5, 24);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity = 0.6;
  scene.environmentRotation.y = 1.2;
  hdr.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight("#fff4e6", 3.1);
  key.position.set(-6, 7.5, -4.5);
  key.target.position.set(2, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 25 });
  key.shadow.radius = 7;
  key.shadow.intensity = 0.7;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight("#9fd8e6", 0.8);
  rim.position.set(8, 4, -7);
  scene.add(key, key.target, rim);

  const shade = new THREE.ShadowMaterial({ color: "#020a12", opacity: 0.6 });
  const top = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: "#12344a", roughness: 0.85 }));
  top.rotation.x = -Math.PI / 2;
  top.receiveShadow = true;
  scene.add(top);

  const screen = new THREE.MeshStandardMaterial({ emissive: "#fff", emissiveIntensity: 0.8, roughness: 0.25 });
  // The old machine shows our services, not the screen that came with the model.
  laptop.scale.setScalar(0.56);
  laptop.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o.material.name !== "classic_laptop_screen") return;
    const uv = o.geometry.attributes.uv;
    const box = new THREE.Box2();
    for (let i = 0; i < uv.count; i++) box.expandByPoint(new THREE.Vector2(uv.getX(i), uv.getY(i)));
    const size = box.getSize(new THREE.Vector2());
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - box.min.x) / size.x, 1 - (uv.getY(i) - box.min.y) / size.y);
    screen.map = screen.emissiveMap = laptopScreen(logos);
    o.material = screen;
  });
  stapler.traverse((o) => { if (/staple_single|staples/.test(o.name)) o.visible = false; });
  stapler.scale.setScalar(0.95);
  const note = paper(promiseSheet(logos), 0.2, 0.27, 0.004);
  note.position.set(0, 0.0058, 0.012);
  clipboard.add(note);
  // The packed roughness picture shows as square blocks on the metal clip from close by.
  clipboard.traverse((o) => { if (o instanceof THREE.Mesh && o !== note) Object.assign(o.material, { roughnessMap: null, roughness: 0.55 }); });
  const pen = stationery.getObjectByName("stationery_supplies_pen_fancy")!;

  // Scattered, squared up, then gathered on the clipboard as one stack.
  const things: Record<string, Thing> = {
    pen: { object: pen, moves: [[0, 0.05], [0, 0]], poses: [[0.44, 0.285, 0.0085, 0.5], [0.46, 0.33, 0.0065, 1.57], [0.46, 1.4, 0.0065, 1.57]] },
    envelope: { object: paper(envelope(logos), 0.22, 0.11, 0.003), moves: [[1, 0.045], [1, 0.065, 0.14]], poses: [[0.2, 0.33, 0.012, -0.2], [0.3, 0.375, 0.003, 0], [0.595, 0.2, 0.0135, 0]], tag: new THREE.Vector3(0.023, 0.001, 0.035) },
    promises: { object: clipboard, moves: [[2, 0.035], [0, 0]], poses: [[0.545, 0.04, 0.0135, -0.24], [0.59, 0.14, 0.0135, 0], [0.6, 0.05, 0.0035, 0]], tag: new THREE.Vector3(0.027, 0.008, -0.061) },
    steps: { object: paper(steps(logos), 0.21, 0.297, 0.007), moves: [[3, 0.015], [2, 0.08, 0.13]], poses: [[0.085, 0.16, 0.003, 0.16], [0.03, 0.16, 0.0012, 0], [0.594, 0.085, 0.015, 0]], tag: new THREE.Vector3(0.020, 0.001, -0.146) },
    feedback: { object: paper(feedback(logos), 0.21, 0.297, 0.002), moves: [[4, 0], [0, 0.05, 0.1]], poses: [[0.33, 0.2, 0.0008, -0.13], [0.31, 0.16, 0.0008, 0], [0.595, 0.085, 0.0118, 0]], tag: new THREE.Vector3(0.006, 0.001, -0.146) },
    page: { object: paper(page(), 0.21, 0.297, 0.002), moves: [[0, 0], [3, 0.03]], poses: [[0.6, 1.3, 0.0195, 0], [0.6, 1.3, 0.0195, 0], [0.593, 0.085, 0.0182, 0]] },
    laptop: { object: laptop, moves: [[1, 0], [0, 0]], poses: [[0.28, -0.13, 0.002, -0.3], [0.3, -0.16, 0.002, 0], [0.3, -1.4, 0.002, 0]], tag: new THREE.Vector3(0.1, 0.53, -0.2) },
    stapler: { object: stapler, moves: [[0, 0], [0, 0]], poses: [[0.02, -0.1, 0.0135, 0.95], [-0.02, -0.16, 0.0135, 1.4], [-0.02, -1.4, 0.0135, 1.4]] },
  };
  const world = new THREE.Group();
  world.scale.setScalar(10); // shadow settings behave better around a few units than a few centimetres
  Object.values(things).forEach((t) => world.add(t.object));
  scene.add(world);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  const look = new THREE.Vector3();
  const point = new THREE.Vector3();
  const close = { from: new THREE.Vector3(), to: new THREE.Vector3() };
  let width = 1;
  let height = 1;
  let extra = 0;

  const draw = () => renderer.render(scene, camera);
  await renderer.compileAsync(scene, camera); // prepares the materials without freezing the page

  return {
    /** `card` is where the page will lay its own card, in pixels: the clipboard ends up right under it. `above` is a strip of extra scene over the top, behind the menu bar. */
    resize(w: number, h: number, card = { left: w * 0.5, top: h * 0.25, width: w * 0.44 }, above = 0) {
      width = w;
      height = h;
      extra = above;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h + above, false);
      camera.aspect = w / h;
      // The desk is wide: narrower windows step back so nothing is lost at the sides.
      camera.fov = THREE.MathUtils.clamp(30.5 * (1.75 / camera.aspect), 28, 40);
      camera.setViewOffset(w, h, 0, -above, w, h + above);
      const unit = 2.28 / (card.width * 1.2); // the clipboard is 2.28 wide
      const away = (unit * h) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      close.to.set(6 - (card.left + card.width / 2 - w / 2) * unit, 0, -0.72 - (card.top - h / 2) * unit);
      close.from.copy(close.to).add(new THREE.Vector3(0, away, away * 0.06));
    },
    /** 0 is the scattered desk, 1 the squared-up one, 2 everything in one stack. */
    pose(progress: number) {
      for (const { object, poses, moves } of Object.values(things)) {
        const [first, second] = moves;
        const a = between(progress, 0.05 + first[0] * 0.05, 0.45 + first[0] * 0.05);
        const b = between(progress, 1 + second[0] * 0.035, 1.24 + second[0] * 0.035);
        const at = (k: number) => THREE.MathUtils.lerp(THREE.MathUtils.lerp(poses[0][k], poses[1][k], a), poses[2][k], b);
        object.position.set(at(0), at(2) + first[1] * Math.sin(a * Math.PI) + second[1] * Math.sin(b * Math.PI), at(1) + (second[2] ?? 0) * Math.sin(b * Math.PI));
        object.rotation.y = at(3);
        // Curled sheets are pressed flat as they join the stack.
        const sheet = object === clipboard ? note : object;
        if (sheet.userData.sheet) sheet.scale.y = 1 - 0.92 * b;
      }
      const a = between(progress, 0, 0.7);
      const b = between(progress, 1.08, 1.38);
      const x = 0.3 + a * 0.15;
      camera.position.set(x, 9.5 + a, 12.2 + a * 1.1).lerp(close.from, b);
      camera.lookAt(look.set(x, 0, -0.45 + a * 0.25).lerp(close.to, b));
      draw();
    },
    /** Where the label of one object sits in the window, in pixels. */
    locate(tag: Tag) {
      const { object, tag: local } = things[tag];
      object.updateWorldMatrix(true, false);
      point.copy(local!).applyMatrix4(object.matrixWorld).project(camera);
      return [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * (height + extra) - extra] as const;
    },
    /** A free camera for the still pictures. Only the things and their shadows are drawn, so they sit on the page itself. */
    still(from: [number, number, number], to: [number, number, number], fov: number) {
      scene.background = null;
      renderer.setClearAlpha(0);
      top.material = shade;
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.position.set(...from);
      camera.lookAt(look.set(...to));
      draw();
    },
    things,
    world,
    logos,
    screen,
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const value of Object.values(o.material)) if (value instanceof THREE.Texture) value.dispose();
        o.material.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
