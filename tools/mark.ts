import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

/** The approved monogram, in white for a dark background, as a satin metal sign. Its outlines come from the supplied vector file. */
export async function createMark(canvas: HTMLCanvasElement) {
  const source = await (await fetch("/brand/monogram.svg")).text();
  const doc = new DOMParser().parseFromString(source, "image/svg+xml");
  // Each feather, the head and the column: the alpha masks, plus every path that no alpha mask clips.
  const alpha = new Set([...doc.querySelectorAll("mask")].filter((m) => m.getAttribute("style")?.includes("alpha")).map((m) => m.id));
  const size = Number(doc.documentElement.getAttribute("viewBox")!.split(" ")[2]);
  const unit = size / 1024;
  const parts = [...doc.querySelectorAll("path")].filter((p) => {
    const mask = p.closest("mask");
    if (mask) return alpha.has(mask.id);
    for (let g = p.closest("g"); g; g = g.parentElement?.closest("g") ?? null) if (alpha.has((g.getAttribute("mask") ?? "").slice(5, -1))) return false;
    return true;
  });

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.35;
  const scene = new THREE.Scene();
  const hdr = await new HDRLoader().loadAsync("/models/studio.hdr");
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(hdr).texture;
  scene.environmentIntensity = 0.8;
  const sun = new THREE.DirectionalLight("#fff6ea", 2.3);
  sun.position.set(-6, 7, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sun.shadow.radius = 7;
  sun.shadow.blurSamples = 20;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const face = new THREE.MeshStandardMaterial({ color: "#eef3f3", roughness: 0.42, metalness: 0.55 });
  const side = new THREE.MeshStandardMaterial({ color: "#7fa0aa", roughness: 0.35, metalness: 0.8 });
  const mark = new THREE.Group();
  const loader = new SVGLoader();
  parts.forEach((p, i) => {
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${p.getAttribute("d")}" fill="#000"/></svg>`);
    const shapes = paths.flatMap((q) => SVGLoader.createShapes(q));
    if (!shapes.length) return;
    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth: 40 * unit, bevelThickness: 5 * unit, bevelSize: 2.2 * unit, bevelOffset: -2.2 * unit, bevelSegments: 4, curveSegments: 32,
    });
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox!;
    const mesh = new THREE.Mesh(geometry, [face, side]);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.z = (max.x - min.x > 120 * unit && min.x < 540 * unit ? (i % 4) * 9 : 14) * unit; // feathers overlap slightly
    mark.add(mesh);
  });
  const scale = 7.4 / size;
  mark.scale.set(scale, -scale, scale);
  mark.position.set(-3.7, 3.7, 0);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: "#020a12", opacity: 0.55 }));
  wall.position.z = -0.16;
  wall.receiveShadow = true;
  scene.add(mark, wall);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  return (w: number, h: number, from: [number, number, number], to: [number, number, number], fov: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.position.set(...from);
    camera.lookAt(...to);
    renderer.render(scene, camera);
  };
}
