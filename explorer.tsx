"use client";
import { useRef, useState } from "react";
import { Bike, Footprints, Hand, Pencil, X } from "lucide-react";
export const outfitColors = ["#ee826c", "#8e9eea", "#ecc35d", "#62bbad"];
export type ExplorerProfile = { name: string; color: string };
export default function Explorer({
  profile,
  boat,
  useBoat,
  jump,
  cycle, cycling,
  change,
  move,
  near,
  neighbourName,
  talk,
}: {
  boat: string;
  cycle?: () => void;
  cycling: boolean;
  useBoat: () => void;
  profile: ExplorerProfile;
  jump: () => void;
  change: (p: ExplorerProfile) => void;
  move: (x: number, y: number) => void;
  near: boolean;
  neighbourName?: string;
  talk: () => void;
}) {
  const [editing, edit] = useState(false),
    [stick, setStick] = useState({ x: 0, y: 0 });
  const pointer = useRef<number | null>(null);
  const stop = () => {
    pointer.current = null;
    setStick({ x: 0, y: 0 });
    move(0, 0);
  };
  return (
    <div className="explorer-controls">
      {boat && (
        <div className="skiff-controls">
          <span>
            {boat === "Board skiff"
              ? "Sky dock"
              : "W / S throttle · A / D steer"}
          </span>
          {boat !== "Sailing" ? (
            <button onClick={useBoat}>
              {boat} <kbd>E</kbd>
            </button>
          ) : (
            <small>Approach a jetty to step ashore</small>
          )}
        </div>
      )}
      {cycle && boat !== "Sailing" && boat !== "Step ashore" && (
        <button className="ride-cycle" onClick={cycle} aria-pressed={cycling}>
          <Bike aria-hidden="true" size={16} />{cycling ? "Dismount" : "Ride bicycle"} <kbd>B</kbd>
        </button>
      )}
      {!cycling && boat !== "Sailing" && boat !== "Step ashore" && (
        <button className="jump-button" onClick={jump}>
          JUMP
        </button>
      )}
      <button
        className="explorer-badge"
        onClick={() => edit(!editing)}
        aria-expanded={editing}
        aria-label="Personalize your explorer"
      >
        <span className="explorer-avatar" style={{ background: profile.color }}>
          <Footprints size={17} />
        </span>
        <span>
          <small>YOUR EXPLORER</small>
          <b>{profile.name || "Neighbour"}</b>
        </span>
        <Pencil size={12} />
      </button>
      {editing && (
        <section
          className="explorer-customize"
          aria-label="Personalize your explorer"
        >
          <div>
            <b>Make yourself at home.</b>
            <button
              aria-label="Close explorer settings"
              onClick={() => edit(false)}
            >
              <X size={15} />
            </button>
          </div>
          <label>
            Your name
            <input
              value={profile.name}
              maxLength={20}
              placeholder="Neighbour"
              onChange={(e) => change({ ...profile, name: e.target.value })}
            />
          </label>
          <span>Choose your outfit</span>
          <div className="outfit-options">
            {outfitColors.map((color, i) => (
              <button
                key={color}
                style={{ background: color }}
                aria-label={
                  ["Coral", "Lavender", "Sunflower", "Seafoam"][i] + " outfit"
                }
                aria-pressed={profile.color === color}
                onClick={() => change({ ...profile, color })}
              >
                {profile.color === color ? "✓" : ""}
              </button>
            ))}
          </div>
          <small>Remembered on this device.</small>
        </section>
      )}
      <div className="walking-help">
        <span>
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd> to wander
        </span>
        <small>Drag to look · Space to jump · Shift to run</small>
      </div>
      <div className="touch-walk">
        <div
          className="walk-joystick"
          role="group"
          aria-label="Touch movement joystick"
          onPointerDown={(e) => {
            pointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (pointer.current !== e.pointerId) return;
            const r = e.currentTarget.getBoundingClientRect();
            let x = e.clientX - r.left - r.width / 2,
              y = e.clientY - r.top - r.height / 2;
            const length = Math.hypot(x, y),
              limit = 32;
            if (length > limit) {
              x *= limit / length;
              y *= limit / length;
            }
            setStick({ x, y });
            move(x / limit, y / limit);
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
        >
          <span className="joystick-track" />
          <span
            className="joystick-knob"
            style={{ transform: `translate(${stick.x}px,${stick.y}px)` }}
          >
            <Footprints size={20} />
          </span>
        </div>
        <small>MOVE</small>
      </div>
      {near && (
        <button className="talk-host" onClick={talk}>
          <Hand size={17} /> {neighbourName ? "Talk to " + neighbourName : "Say hello"} <kbd>E</kbd>
        </button>
      )}
    </div>
  );
}
