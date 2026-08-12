"use client";

import { useEffect, useRef, useState } from "react";
import { H145_SPECS, VIEWS, type H145SceneHandle, type H145ViewName } from "@/lib/h145/constants";

const viewLabels: Record<H145ViewName, string> = {
  threeQuarter: "3/4",
  side: "Side",
  front: "Front",
  fenestron: "Fenestron",
  top: "Top"
};

export function H145Viewer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<H145SceneHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [rotors, setRotors] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [view, setView] = useState<H145ViewName>("threeQuarter");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const node = mountRef.current;
    if (!node) return;
    let cancelled = false;

    import("@/lib/h145/mountScene")
      .then(({ mountH145Scene }) => {
        if (cancelled || !mountRef.current) return;
        const handle = mountH145Scene(mountRef.current);
        handleRef.current = handle;
        setReady(true);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not start the WebGL viewer.");
      });

    return () => {
      cancelled = true;
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  useEffect(() => {
    handleRef.current?.setRotorsEnabled(rotors);
  }, [rotors]);

  useEffect(() => {
    handleRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  const applyView = (name: H145ViewName) => {
    setView(name);
    handleRef.current?.setView(name);
  };

  return (
    <div className="relative h-full min-h-[32rem] overflow-hidden bg-slate-900">
      <div ref={mountRef} className="absolute inset-0" />

      {!ready && !error ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900 text-sm text-slate-200">
          Loading H145 scene…
        </div>
      ) : null}

      {error ? (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900 p-6 text-center text-sm text-red-200">
          {error}
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="pointer-events-auto max-w-xl rounded-md border border-white/15 bg-slate-950/70 p-4 text-white shadow-lg backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">Airbus Helicopters</p>
            <h1 className="mt-1 text-2xl font-semibold">H145</h1>
            <p className="mt-1 text-sm text-slate-300">
              Procedural Three.js model of the BK117 D-3: five-blade bearingless main rotor, Fenestron anti-torque
              system, twin Arriel 2E cowlings, and skid landing gear.
            </p>
          </div>
          <div className="pointer-events-auto grid max-w-md grid-cols-2 gap-2 rounded-md border border-white/15 bg-slate-950/70 p-3 text-xs text-slate-200 shadow-lg backdrop-blur sm:grid-cols-3">
            {[
              ["Rotor", `${H145_SPECS.mainRotorDiameterM} m / ${H145_SPECS.mainRotorBlades} blades`],
              ["Length", `${H145_SPECS.overallLengthM} m`],
              ["Height", `${H145_SPECS.mainRotorHeightM} m`],
              ["MTOW", `${H145_SPECS.mtowKg.toLocaleString()} kg`],
              ["Engines", H145_SPECS.engines],
              ["Cruise", `${H145_SPECS.cruiseKmh} km/h`]
            ].map(([label, value]) => (
              <div key={label}>
                <p className="uppercase tracking-wide text-slate-400">{label}</p>
                <p className="mt-0.5 font-medium text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="pointer-events-auto flex flex-wrap gap-2">
            {(Object.keys(VIEWS) as H145ViewName[]).map((name) => (
              <button
                key={name}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold shadow-sm ${
                  view === name ? "bg-white text-slate-900" : "bg-slate-950/70 text-white hover:bg-slate-800/80"
                }`}
                type="button"
                onClick={() => applyView(name)}
              >
                {viewLabels[name]}
              </button>
            ))}
          </div>
          <div className="pointer-events-auto flex flex-wrap gap-2">
            <button
              className="rounded-md bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800/80"
              type="button"
              onClick={() => setRotors((value) => !value)}
            >
              Rotors {rotors ? "on" : "off"}
            </button>
            <button
              className="rounded-md bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-slate-800/80"
              type="button"
              onClick={() => setAutoRotate((value) => !value)}
            >
              Auto-rotate {autoRotate ? "on" : "off"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
