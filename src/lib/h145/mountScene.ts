import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { VIEWS, type H145SceneHandle } from "./constants";
import { createH145 } from "./createH145";
import { createHelipad, createSkyTexture } from "./createHelipad";
import { disposeObject3D } from "./geometry";
import { createH145Materials } from "./materials";

export function mountH145Scene(container: HTMLElement): H145SceneHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const sky = createSkyTexture();
  scene.background = sky ?? new THREE.Color(0x9eb4c6);
  scene.fog = new THREE.Fog(0xb7c4b0, 28, 70);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 200);
  camera.position.set(...VIEWS.threeQuarter.position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(...VIEWS.threeQuarter.target);
  controls.minDistance = 4;
  controls.maxDistance = 36;
  controls.maxPolarAngle = Math.PI * 0.49;

  const hemi = new THREE.HemisphereLight(0xd7e6f5, 0x6d5b3c, 0.85);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3d8, 1.35);
  sun.position.set(12, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 50;
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -16;
  scene.add(sun);

  const materials = createH145Materials();
  const helicopter = createH145();
  scene.add(helicopter.group);
  scene.add(createHelipad(materials));

  let rotorsEnabled = true;
  let autoRotate = false;
  let frame = 0;
  const clock = new THREE.Clock();

  const onResize = () => {
    const width = container.clientWidth;
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };
  const resizeObserver = new ResizeObserver(onResize);
  resizeObserver.observe(container);
  window.addEventListener("resize", onResize);

  const animate = () => {
    frame = requestAnimationFrame(animate);
    const dt = clock.getDelta();
    if (rotorsEnabled) {
      helicopter.mainRotor.rotation.y += dt * 9.2;
      helicopter.fenestronRotor.rotation.x += dt * 28;
    }
    const pulse = 0.55 + 0.45 * Math.abs(Math.sin(clock.elapsedTime * 6));
    const beaconMat = helicopter.beacon.material as THREE.MeshStandardMaterial;
    beaconMat.emissiveIntensity = pulse;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 0.6;
    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  return {
    setRotorsEnabled(enabled) {
      rotorsEnabled = enabled;
    },
    setAutoRotate(enabled) {
      autoRotate = enabled;
    },
    setView(name) {
      const view = VIEWS[name];
      camera.position.set(view.position[0], view.position[1], view.position[2]);
      controls.target.set(view.target[0], view.target[1], view.target[2]);
      controls.update();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      controls.dispose();
      disposeObject3D(scene);
      sky?.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
