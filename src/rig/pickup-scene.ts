// The home page pickup in 3D. Loaded only when someone taps for it.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// The same camera spots the still pictures were taken from, so tapping for 3D doesn't jump.
const VIEWS = {
  trailer: { position: [-7.606, 5.377, 12.367], target: [5.124, 1.013, 0.001] },
  alone: { position: [-4.824, 3.592, 8.183], target: [2.91, 1.014, -0.254] },
};

/** A road under the truck: asphalt, a dashed lane line and an edge line. */
function road() {
  const group = new THREE.Group();
  const strip = (w: number, d: number, x: number, z: number, y: number, color: string) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: 0.95, envMapIntensity: 0.3 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  strip(400, 400, 0, 0, 0, "#44494e");
  for (let i = -30; i < 30; i++) strip(1.8, 0.18, i * 3.2 + 0.9, 2.81, 0.01, "#f2a93b");
  strip(400, 0.15, 0, -2.78, 0.01, "#f5f5f0");
  return group;
}

export async function mountPickup(holder: HTMLElement) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const model = (await loader.loadAsync("/rig-models/pickup.glb")).scene;
  const trailer = model.getObjectByName("trailer");

  const renderer = new THREE.WebGLRenderer({ antialias: true }); // throws where 3D isn't available
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor("#6d747a");
  renderer.domElement.setAttribute("aria-label", "The example pickup in 3D. Drag to spin it.");
  holder.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const maker = new THREE.PMREMGenerator(renderer);
  const studio = maker.fromScene(new RoomEnvironment(), 0.04).texture;
  maker.dispose();
  scene.environment = studio;
  scene.environmentIntensity = 0.7;
  const sun = new THREE.DirectionalLight("#ffffff", 2.2);
  sun.position.set(-4, 16, 9);
  sun.target.position.set(6, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.normalBias = 0.03;
  model.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  const ground = road();
  scene.add(sun, sun.target, model, ground);

  const camera = new THREE.PerspectiveCamera(19.2, 16 / 9, 1, 500);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false; // so a finger can still scroll the page
  controls.minPolarAngle = Math.PI * 0.2;
  controls.maxPolarAngle = Math.PI * 0.47;
  renderer.domElement.style.touchAction = "pan-y";
  // The controls only say which way we're looking. The picture is taken from a second camera that
  // steps back and aims at the middle of the rig when side-on, so the trailer never leaves the box.
  const eye = camera.clone();
  let withTrailer = true;
  const view = () => {
    const v = VIEWS[withTrailer ? "trailer" : "alone"];
    const target = new THREE.Vector3(...(v.target as [number, number, number]));
    return { target, home: new THREE.Spherical().setFromVector3(new THREE.Vector3(...(v.position as [number, number, number])).sub(target)) };
  };
  const draw = () => {
    const { target, home } = view();
    const turn = controls.getAzimuthalAngle() - home.theta;
    eye.aspect = camera.aspect;
    eye.updateProjectionMatrix();
    target.lerp(new THREE.Vector3(withTrailer ? 6.6 : 3.2, 1.1, 0), Math.min(1, (1 - Math.cos(turn)) * 2));
    eye.position.setFromSphericalCoords(home.radius * (1 + 0.75 * Math.abs(Math.sin(turn))), controls.getPolarAngle(), controls.getAzimuthalAngle()).add(target);
    eye.lookAt(target);
    renderer.render(scene, eye);
  };
  controls.addEventListener("change", draw);

  /** Turn this far around the truck from where the still picture was taken. */
  const frame = (turn: number) => {
    const { target, home } = view();
    controls.target.copy(target);
    camera.position.setFromSphericalCoords(home.radius, home.phi, home.theta + turn).add(target);
    controls.update();
    draw();
  };
  const size = () => {
    const w = holder.clientWidth;
    if (!w) return;
    renderer.setSize(w, (w * 9) / 16);
    draw();
  };
  const watcher = new ResizeObserver(size);
  watcher.observe(holder);
  size();

  let running = 0;
  const halt = () => cancelAnimationFrame(running);
  renderer.domElement.addEventListener("pointerdown", halt); // a finger takes over
  /** One slow turn so it's clear the truck is live. Skipped for people who ask for less motion. */
  const show = () => {
    halt();
    frame(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min((now - start) / 6000, 1);
      frame(Math.PI * 2 * (t * t * (3 - 2 * t)));
      if (t < 1) running = requestAnimationFrame(step);
    };
    running = requestAnimationFrame(step);
  };
  show();

  return {
    setTrailer(on: boolean) {
      if (on === withTrailer) return;
      withTrailer = on;
      if (trailer) trailer.visible = on;
      show();
    },
    dispose() {
      halt();
      watcher.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      studio.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
