/** Published Airbus H145 / BK117 D-3 figures used to scale the procedural model. */
export const H145_SPECS = {
  designation: "Airbus H145",
  typeCertificate: "BK117 D-3",
  overallLengthM: 13.54,
  mainRotorDiameterM: 10.8,
  mainRotorHeightM: 3.62,
  fenestronHeightM: 4.0,
  landingGearWidthM: 2.4,
  cabinLengthM: 3.57,
  mtowKg: 3800,
  emptyWeightKg: 1895,
  engines: "2 × Safran Arriel 2E",
  takeoffPowerKw: 667,
  cruiseKmh: 241,
  rangeKm: 650,
  mainRotorBlades: 5,
  fenestronBlades: 10
} as const;

export const SECTION_SEGMENTS = 32;

export const VIEWS = {
  threeQuarter: { position: [8.6, 3.4, 7.8] as const, target: [0, 1.45, -0.6] as const },
  side: { position: [12.5, 2.3, 0.2] as const, target: [0, 1.5, -0.8] as const },
  front: { position: [0.2, 2.5, 11.5] as const, target: [0, 1.4, 0.4] as const },
  fenestron: { position: [3.8, 2.6, -12.2] as const, target: [0, 2.1, -7.1] as const },
  top: { position: [0.1, 18, 0.2] as const, target: [0, 0, -0.8] as const }
} as const;

export type H145ViewName = keyof typeof VIEWS;

export type H145SceneHandle = {
  setRotorsEnabled: (enabled: boolean) => void;
  setAutoRotate: (enabled: boolean) => void;
  setView: (name: H145ViewName) => void;
  dispose: () => void;
};
