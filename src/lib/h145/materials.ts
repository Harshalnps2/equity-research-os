import * as THREE from "three";

export type H145Materials = ReturnType<typeof createH145Materials>;

export function createH145Materials() {
  const paint = new THREE.MeshPhysicalMaterial({
    color: 0xeef2f6,
    roughness: 0.32,
    metalness: 0.12,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    vertexColors: true,
    envMapIntensity: 1.1
  });

  const white = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fa,
    roughness: 0.28,
    metalness: 0.14,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.15
  });

  const navy = new THREE.MeshPhysicalMaterial({
    color: 0x0b2744,
    roughness: 0.38,
    metalness: 0.18,
    clearcoat: 0.35,
    envMapIntensity: 0.9
  });

  const graphite = new THREE.MeshStandardMaterial({
    color: 0x2a3038,
    roughness: 0.45,
    metalness: 0.35
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0x8b939c,
    roughness: 0.28,
    metalness: 0.82
  });

  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1c2128,
    roughness: 0.4,
    metalness: 0.7
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x8fcae8,
    roughness: 0.05,
    metalness: 0.05,
    transmission: 0.62,
    thickness: 0.045,
    transparent: true,
    opacity: 0.55,
    envMapIntensity: 1.5,
    side: THREE.DoubleSide
  });

  const frame = new THREE.MeshStandardMaterial({
    color: 0x14181e,
    roughness: 0.55,
    metalness: 0.2
  });

  const blade = new THREE.MeshStandardMaterial({
    color: 0x24292f,
    roughness: 0.48,
    metalness: 0.15
  });

  const tip = new THREE.MeshStandardMaterial({
    color: 0xe2a21a,
    roughness: 0.42,
    metalness: 0.08
  });

  const interior = new THREE.MeshStandardMaterial({
    color: 0x1b2026,
    roughness: 0.78,
    metalness: 0.05
  });

  const seat = new THREE.MeshStandardMaterial({
    color: 0x243246,
    roughness: 0.7,
    metalness: 0.04
  });

  const emissiveWhite = new THREE.MeshStandardMaterial({
    color: 0xf7f3e8,
    emissive: 0xfff4d2,
    emissiveIntensity: 1.4,
    roughness: 0.3
  });

  const emissiveRed = new THREE.MeshStandardMaterial({
    color: 0xff2a2a,
    emissive: 0xff1d1d,
    emissiveIntensity: 1.6,
    roughness: 0.25
  });

  const emissiveGreen = new THREE.MeshStandardMaterial({
    color: 0x2adf6a,
    emissive: 0x19c453,
    emissiveIntensity: 1.4,
    roughness: 0.25
  });

  const concrete = new THREE.MeshStandardMaterial({
    color: 0x8d9096,
    roughness: 0.92,
    metalness: 0.04
  });

  const marking = new THREE.MeshStandardMaterial({
    color: 0xf4f1e4,
    roughness: 0.7,
    metalness: 0.02
  });

  return {
    paint,
    white,
    navy,
    graphite,
    metal,
    darkMetal,
    glass,
    frame,
    blade,
    tip,
    interior,
    seat,
    emissiveWhite,
    emissiveRed,
    emissiveGreen,
    concrete,
    marking,
    whiteColor: new THREE.Color(0xf3f6f9),
    navyColor: new THREE.Color(0x0b2744),
    stripeColor: new THREE.Color(0x1f6fbf)
  };
}
