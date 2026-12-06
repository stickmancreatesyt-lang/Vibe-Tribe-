import { useState } from "react";
import { Castle, Flag, House, Sailboat, Sprout, Trees, Warehouse } from "lucide-react";
import {
  boatKinds,
  buildingKinds,
  gardenProps,
  starterDesign,
  type RoomDesign,
} from "../lib/room-design";
import { districtBuildings, islandPlots, storeys } from "../lib/scene/district-layout";
import { islandTheme } from "../lib/island-theme";

type Building = RoomDesign["buildings"][number];
export function IslandPlan({
  design,
  art,
  slot,
  selectPlot,
  inspect = false,
}: {
  design: RoomDesign;
  art: number;
  slot?: number;
  selectPlot?: (slot: number) => void;
  inspect?: boolean;
}) {
  const buildings = districtBuildings
    .map((plot, i) => {
      const b = design.buildings.find((v) => v.slot === i);
      const x = 171 + (plot.x - plot.z) * 10,
        y = 128 + (plot.x + plot.z) * 4.9;
      return {
        slot: i,
        x,
        y,
        floors: storeys(art, i, design),
        color: b?.color ?? design.color,
        kind: b?.kind,
        empty: design.layout === "placed" && !b,
        name: b?.name ?? plot.name,
      };
    })
    .sort((a, b) => a.y - b.y);
  return (
    <svg
      className="workshop-plan"
      viewBox="0 0 344 221"
      role={selectPlot ? "group" : "img"}
      aria-label={
        "Island plan with " +
        design.buildings.length +
        " custom buildings and a " +
        design.boat.kind
      }
    >
      <ellipse
        cx="173"
        cy="170"
        rx="136"
        ry="36"
        fill="#6aaead"
        opacity=".32"
      />
      <path
        d="M24 121L100 77H244L320 121V135L244 183H100L24 135Z"
        fill="#817a66"
        stroke="#47675d"
        strokeWidth="1.6"
      />
      <path
        d="M24 121L100 76H244L320 121L244 168H100Z"
        fill="#d6e8ac"
        stroke="#496d5d"
        strokeWidth="1.6"
      />
      <path
        d="M47 124l61-36h128l62 36-62 34H108z"
        fill="none"
        stroke="#f9edc9"
        strokeWidth="7"
      />
      <g transform="translate(171 120)">
        <ellipse rx="34" ry="14" fill="#f7e9c6" />
        {design.props.map((prop, i) => (
          <g
            key={prop}
            transform={
              "translate(" + (i - 1) * 15 + " " + (i % 2 ? 4 : 0) + ")"
            }
          >
            {prop === "pennants" ? (
              <>
                <path d="M0 4v-20" stroke="#705e45" strokeWidth="2" />
                <path d="M0-16l12 3-12 4z" fill={design.color} />
              </>
            ) : prop === "flower beds" ? (
              <>
                <ellipse rx="8" ry="4" fill="#6b9958" />
                {[-4, 1, 5].map((x) => (
                  <circle
                    key={x}
                    cx={x}
                    cy={(x % 3) - 3}
                    r="2.3"
                    fill="#ec8a78"
                  />
                ))}
              </>
            ) : (
              <>
                <path
                  d="M-6 4v-5h12v5"
                  fill="none"
                  stroke="#6e644e"
                  strokeWidth="2"
                />
                <path d="M-7-3H7" stroke="#c48e53" strokeWidth="4" />
              </>
            )}
          </g>
        ))}
      </g>
      {buildings.map((b) => {
        const h = 12 + b.floors * 5;
        const select = inspect && b.empty ? undefined : selectPlot;
        return (
          <g
            key={b.slot}
            transform={"translate(" + b.x + " " + b.y + ")"}
            stroke="#3c5855"
            strokeWidth="1.1"
            strokeLinejoin="round"
            className={select ? "workshop-plot" : undefined}
            role={select ? "button" : undefined}
            tabIndex={select ? 0 : undefined}
            aria-label={select ? `Plot ${b.slot + 1}, ${b.empty ? "empty" : b.name}` : undefined}
            aria-pressed={select ? slot === b.slot : undefined}
            onClick={select ? () => select(b.slot) : undefined}
            onKeyDown={select ? e => {
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(b.slot); }
            } : undefined}
          >
            <title>{b.empty ? "Empty plot" : b.name} · {b.slot + 1}</title>
            <rect x="-21" y={b.empty ? -18 : -h-17} width="42" height={b.empty ? 34 : h+27} fill="transparent" stroke="none"/>
            {slot === b.slot && (
              <ellipse
                rx="23"
                ry="10"
                fill="#ffdc82"
                stroke="#ac7e2b"
                strokeDasharray="3 2"
              />
            )}
            {b.empty ? <g className="empty-plot">
              <path d="M-19 -3 0 -13 19 -3 0 7Z" fill="#f2f4d8" strokeDasharray="3 2"/>
              <text x="0" y="0" textAnchor="middle" fill="#245d48" stroke="none">+{b.slot + 1}</text>
            </g> : <>
            <path
              d={"M-15 -7l17 7 14-8v-" + h + "l-15-5-16 6z"}
              fill={b.color}
            />
            <path
              d={"M2 0l14-8v-" + h + "L2 -" + (h - 1) + "z"}
              fill="#29483d"
              opacity=".25"
            />
            <path d={"M-15 -" + (h + 6) + "l15-7 16 5-14 9z"} fill="#f2e0bf" />
            {Array.from({ length: b.floors }, (_, i) => (
              <g key={i} fill="#ffeec4" stroke="none">
                <path
                  d={
                    "M-11 -" +
                    (9 + i * 5) +
                    "l4 1.5v3l-4-1.5ZM-4 -" +
                    (6 + i * 5) +
                    "l4 1.5v3l-4-1.5ZM6 -" +
                    (8 + i * 5) +
                    "l4-2v3l-4 2z"
                  }
                />
              </g>
            ))}
            {b.kind === "clocktower" ? (
              <g transform={"translate(0 -" + (h + 10) + ")"}>
                <path d="M-5 4v-11l6-2 5 3V3Z" fill={b.color} />
                <path d="M-7-6l7-9 8 8-7 3z" fill="#546966" />
                <circle r="2" fill="#fff6d2" />
              </g>
            ) : b.kind === "glasshouse" ? (
              <path
                d={"M-10 -" + (h + 7) + "l8-10 15 5-3 8-9 4z"}
                fill="#93d6c5"
              />
            ) : b.kind === "townhouse" ? (
              <path
                d={"M-14 -" + (h + 6) + "l10-12 17 6 2 5-13 8z"}
                fill="#627574"
              />
            ) : null}
            </>}
          </g>
        );
      })}
      <g transform="translate(284 174) rotate(-12)">
        <path
          d="M-25 2l38-4-8 10-21 1z"
          fill={design.boat.color}
          stroke="#385e60"
          strokeWidth="1.5"
        />
        {design.boat.kind === "sailboat" ? (
          <>
            <path d="M-4 0v-24L-19 0z" fill="#fff1c5" stroke="#526f67" />
            <path d="M-1-20L9-2H-1Z" fill={design.boat.color} />
          </>
        ) : design.boat.kind === "cabin cruiser" ? (
          <>
            <path d="M-16 1v-9l16-1 4 8z" fill="#fff5d6" />
            <path d="M-12-6h10v4h-10z" fill="#6fb8bb" />
          </>
        ) : (
          <path d="M-16 1l10 2m0-4l10 2" stroke="#fff3d6" strokeWidth="3" />
        )}
        <path
          d="M-27 13q17 5 38 0"
          fill="none"
          stroke="#fff5ca"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}
export function SubmittedIsland({ design, art }: { design: RoomDesign; art: number }) {
  const plots = islandPlots(design);
  const [slot, choose] = useState(plots[0]?.slot);
  return (
    <section className="review-buildings" aria-label="Submitted island design">
      <h3>Submitted island design</h3>
      <p>{plots.length} of 8 plots built · {design.boat.kind}{design.props.length > 0 && " · " + design.props.join(", ")}</p>
      <IslandPlan design={design} art={art} slot={slot} selectPlot={choose} inspect />
      {plots.map(p => {
        const b = design.buildings.find(item => item.slot === p.slot);
        const floors = storeys(art, p.slot, design);
        return <article key={p.slot} data-selected={slot === p.slot}>
          <i style={{backgroundColor: b?.color ?? design.color}} aria-hidden="true" />
          <div>
            <button type="button" aria-pressed={slot === p.slot} onClick={() => choose(p.slot)}>{b?.name ?? p.name}</button>
            <small>Plot {p.slot + 1} · {b?.kind ?? "Furnished building"} · {floors} {floors === 1 ? "floor" : "floors"} · {b?.material ?? "studio finish"}</small>
            {b?.description && <p>{b.description}</p>}
          </div>
        </article>;
      })}
    </section>
  );
}
export function BrandBuilder({
  draft,
  change,
}: {
  draft: any;
  change: (v: RoomDesign) => void;
}) {
  const [slot, choose] = useState(0);
  const [part, setPart] = useState<Building["kind"]>("townhouse");
  const [moving, setMoving] = useState(false);
  const design: RoomDesign =
    draft.design ?? { ...starterDesign(islandTheme(draft.art).primary), layout: undefined };
  const plot = design.buildings.find((b) => b.slot === slot);
  function addPlot(to: number, kind: Building["kind"]) {
    const building: Building = {
      slot: to,
      name: districtBuildings[to].name,
      kind,
      color: design.color,
      floors: 1,
    };
    change({ ...design, buildings: [...design.buildings, building] });
  }
  function selectPlot(to: number) {
    if (moving && plot) {
      change({ ...design, buildings: design.buildings.map(b => ({
        ...b, slot: b.slot === slot ? to : b.slot === to ? slot : b.slot,
      })) });
      setMoving(false);
    } else if (design.layout === "placed" && !design.buildings.some(b => b.slot === to)) {
      addPlot(to, part);
    }
    choose(to);
  }
  function changePlot(patch: Partial<Building>) {
    change({
      ...design,
      buildings: design.buildings.map((b) =>
        b.slot === slot ? { ...b, ...patch } : b,
      ),
    });
  }
  return (
    <section className="brand-workshop" aria-label="Island workshop">
      <div className="workshop-heading">
        <span>
          <Warehouse size={20} />
        </span>
        <div>
          <h3>Island workshop</h3>
          <p>{moving ? "Choose a destination plot. Occupied plots swap buildings." : design.layout === "placed" ? "Choose a building, then tap an open plot to place it." : "Select a building on the plan to customize it."}</p>
        </div>
      </div>
      {design.layout === "placed" && <div className="workshop-palette" aria-label="Building pieces">
        {buildingKinds.map((kind, i) => {
          const Icon = [House, Sprout, Castle][i];
          return <button key={kind} aria-pressed={!moving && part === kind} onClick={() => {setMoving(false);setPart(kind);}}>
            <Icon size={20}/>{kind}
          </button>;
        })}
      </div>}
      <figure>
        <IslandPlan design={design} art={draft.art} slot={slot} selectPlot={selectPlot}/>
        <figcaption>
          {draft.name || "Your brand island"} <span>{islandPlots(design).length} / 8 plots built</span>
        </figcaption>
      </figure>
      {design.layout !== "placed" && <button onClick={() => change({...design,layout:"placed"})}>
        {design.buildings.length ? "Keep only my custom buildings" : "Build on empty plots"}
      </button>}
      <label className="paint-label">
        Island colour
        <input
          type="color"
          value={design.color}
          onChange={(e) => change({ ...design, color: e.target.value })}
        />
      </label>
      <fieldset>
        <legend>
          <Warehouse /> Buildings
        </legend>
        <label>
          Building plot
          <select value={slot} onChange={(e) => moving ? selectPlot(Number(e.target.value)) : choose(Number(e.target.value))}>
            {districtBuildings.map((p, i) => (
              <option key={p.key} value={i}>
                {i + 1} ·{" "}
                {design.buildings.find((b) => b.slot === i)?.name || (design.layout === "placed" ? "Empty plot" : p.name)}
              </option>
            ))}
          </select>
        </label>
        {plot ? (
          <>
            <label>
              Building name
              <input
                maxLength={32}
                value={plot.name}
                onChange={(e) => changePlot({ name: e.target.value })}
              />
            </label>
            <div className="workshop-pair">
              <label>
                Architecture
                <select
                  value={plot.kind}
                  onChange={(e) =>
                    changePlot({ kind: e.target.value as Building["kind"] })
                  }
                >
                  {buildingKinds.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                Floors
                <select
                  aria-label="Floors"
                  value={plot.floors}
                  onChange={(e) =>
                    changePlot({ floors: Number(e.target.value) })
                  }
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="paint-label">
              Facade colour
              <input
                type="color"
                value={plot.color}
                onChange={(e) => changePlot({ color: e.target.value })}
              />
            </label>
            <label>Facade material
              <select value={plot.material ?? ""} onChange={e => changePlot({material:(e.target.value || undefined) as Building["material"]})}>
                <option value="">Studio finish</option>
                {["brick","wood","limestone","plaster"].map(m => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label>Building story
              <textarea maxLength={1200} rows={3} value={plot.description ?? ""} placeholder="What should visitors discover inside?" onChange={e => changePlot({description:e.target.value})}/>
            </label>
            <button aria-pressed={moving} onClick={() => setMoving(!moving)}>{moving ? "Cancel move" : "Move building"}</button>
            <button
              onClick={() => {
                setMoving(false);
                change({
                  ...design,
                  buildings: design.buildings.filter((b) => b.slot !== slot),
                });
              }}
            >
              {design.layout === "placed" ? "Remove building" : "Restore standard building"}
            </button>
          </>
        ) : (
          <button onClick={() => addPlot(slot,part)}>{design.layout === "placed" ? "Place " + part : "Customize this building"}</button>
        )}
      </fieldset>
      <fieldset>
        <legend>
          <Sailboat /> Boatyard
        </legend>
        <div className="workshop-choices">
          {boatKinds.map((k) => (
            <button
              key={k}
              aria-pressed={design.boat.kind === k}
              onClick={() =>
                change({ ...design, boat: { ...design.boat, kind: k } })
              }
            >
              {k}
            </button>
          ))}
        </div>
        <label className="paint-label">
          Hull colour
          <input
            type="color"
            value={design.boat.color}
            onChange={(e) =>
              change({
                ...design,
                boat: { ...design.boat, color: e.target.value },
              })
            }
          />
        </label>
      </fieldset>
      <fieldset>
        <legend>
          <Trees /> Plaza decorations
        </legend>
        <div className="workshop-choices">
          {gardenProps.map((p) => (
            <button
              key={p}
              aria-pressed={design.props.includes(p)}
              onClick={() =>
                change({
                  ...design,
                  props: design.props.includes(p)
                    ? design.props.filter((v) => v !== p)
                    : [...design.props, p],
                })
              }
            >
              {p}
            </button>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
export function StudioMasthead({
  paid,
  connected,
}: {
  paid?: boolean;
  connected?: boolean;
}) {
  return (
    <section className="studio-mast">
      <div>
        <span>
          <Flag size={15} /> MEMBER STUDIO
        </span>
        <h2>Give your brand an island.</h2>
        <p>
          Build a waterfront address with a studio, a boat and a story of its
          own.
        </p>
      </div>
      <img src="/tribe-center.webp" alt="" />
      <ol aria-label="Membership steps">
        {["Membership", "Agent connection", "Private draft"].map((v, i) => (
          <li key={v} data-current={i === (connected ? 2 : paid ? 1 : 0)}>
            {i + 1} · {v}
          </li>
        ))}
      </ol>
    </section>
  );
}
