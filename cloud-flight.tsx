"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronsRight } from "lucide-react";

// Positions are measured from the vanishing point, widths in units of the viewing plane.
// The nearest banks pass behind the viewer while the horizon is still in sight.
const banks = [
  { x: -0.34, y: 0.015, w: 0.39, z: 8.1, shape: 0 },
  { x: 0.34, y: -0.055, w: 0.46, z: 7.3, shape: 1 },
  { x: -0.11, y: 0.16, w: 0.53, z: 6.2, shape: 1 },
  { x: 0.42, y: 0.25, w: 0.83, z: 5.4, shape: 0 },
  { x: -0.43, y: 0.21, w: 0.86, z: 5.0, shape: 1 },
  { x: 0.12, y: 0.24, w: 0.64, z: 4.5, shape: 0 },
  { x: -0.34, y: -0.25, w: 0.72, z: 3.9, shape: 1 },
  { x: 0.36, y: -0.18, w: 0.83, z: 3.6, shape: 0 },
  { x: -0.27, y: 0.045, w: 0.63, z: 2.8, shape: 1 },
  { x: 0.30, y: 0.165, w: 0.69, z: 2.45, shape: 0 },
  { x: -0.52, y: 0.27, w: 0.98, z: 1.72, shape: 0 },
  { x: 0.52, y: -0.13, w: 0.94, z: 1.38, shape: 1 },
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
function smooth(a: number, b: number, value: number) {
  const t = clamp((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const cloudBreak = 0.59;
const flightDuration = 3850;

function pose(bank: (typeof banks)[number], p: number): Keyframe {
  const remaining = bank.z - 4.5 * p;
  const scale = bank.z / Math.max(bank.z / 3.8, remaining);
  const drift = 0.19 * Math.sin(Math.PI * p);
  const x = (bank.x - drift / bank.z) * scale;
  const y =
    (bank.y + (0.15 * p) / bank.z) * scale - 0.055 * Math.sin(Math.PI * p);
  return {
    transform: `translate(-50%, -50%) translate3d(calc(${x} * var(--flight-width)), ${y * 100}vh, 0) scale(${scale})`,
    opacity: smooth(0.08, 0.75, remaining) * (1 - smooth(0.79, 1, p)),
  };
}

export default function CloudFlight({
  worldReady,
  finish,
  land,
}: {
  worldReady: boolean;
  finish: () => void;
  land: (duration: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const mist = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLImageElement | null)[]>([]);
  const [atBreak, setAtBreak] = useState(false);
  const [expired, setExpired] = useState(false);
  const [reduce, setReduce] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const revealing = atBreak && (worldReady || expired);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => setReduce(pref.matches);
    pref.addEventListener("change", changed);
    // Slow networks can still enter the ordinary map loading and fallback UI.
    const guard = window.setTimeout(() => setExpired(true), flightDuration);
    return () => {
      window.clearTimeout(guard);
      pref.removeEventListener("change", changed);
      el.close();
    };
  }, []);

  useEffect(() => {
    const el = dialog.current!;
    if (reduce || typeof el.animate !== "function") {
      const fade = el.animate?.([{ opacity: 1 }, { opacity: 0 }], {
        duration: 170,
        fill: "both",
      });
      const end = window.setTimeout(finish, 180);
      return () => {
        clearTimeout(end);
        fade?.cancel();
      };
    }
    const from = revealing ? cloudBreak : 0,
      to = revealing ? 1 : cloudBreak;
    const duration = (to - from) * flightDuration;
    const samples = Array.from(
      { length: 22 },
      (_, i) => from + ((to - from) * i) / 21,
    );
    const timing: KeyframeAnimationOptions = {
      duration,
      fill: "both",
      easing: "linear",
    };
    const animations = banks.map((b, i) =>
      layers.current[i]!.animate(
        samples.map((p) => pose(b, p)),
        timing,
      ),
    );
    animations.push(
      sky.current!.animate(
        samples.map((p) => ({ opacity: 1 - smooth(cloudBreak, 0.92, p) })),
        timing,
      ),
      mist.current!.animate(
        samples.map((p) => ({
          opacity: 0.48 * smooth(0.24, 0.55, p) * (1 - smooth(0.6, 0.95, p)),
          transform: `scale(${1 + p * 0.48})`,
        })),
        timing,
      ),
    );
    if (revealing) land(duration);
    let active = true;
    // The opaque sky holds at the break until the first city frame is painted.
    animations[0].finished.then(
      () => {
        if (active) revealing ? finish() : setAtBreak(true);
      },
      () => {},
    );
    return () => {
      active = false;
      animations.forEach((animation) => animation.cancel());
    };
  }, [reduce, revealing, finish, land]);

  return (
    <dialog
      className="cloud-flight"
      role="dialog"
      aria-label="Flying through the clouds to Vibe Tribe"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        finish();
      }}
    >
      <div className="flight-sky" ref={sky} aria-hidden="true">
        <div className="flight-sun" />
      </div>
      <div className="flight-banks" aria-hidden="true">
        {banks.map((bank, i) => (
          <img
            key={i}
            ref={(el) => {
              layers.current[i] = el;
            }}
            alt=""
            draggable={false}
            src={bank.shape ? "/arrival/billow.webp" : "/arrival/bank.webp"}
            width="768"
            height="470"
            style={
              {
                "--width": bank.w,
                transform: pose(bank, 0).transform,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="flight-mist" aria-hidden="true" ref={mist} />
      <button type="button" className="flight-skip" onClick={finish} autoFocus>
        Skip intro <ChevronsRight size={16} aria-hidden="true" />
      </button>
    </dialog>
  );
}
