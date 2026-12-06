"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  ChevronRight,
  Compass,
  Footprints,
  LocateFixed,
  MapPin,
  Search,
  Smartphone,
  Trees,
  X,
} from "lucide-react";
import {
  buildingAngle,
  buildingName,
  islandPlots,
  upperFloorNames,
} from "../lib/scene/district-layout";
import {
  streetLanding,
  type MapPoint,
  type PhoneRoute,
  type WalkNode,
} from "../lib/scene/walking";
import { islandTheme } from "../lib/island-theme";
import type { createCity } from "../lib/scene/engine";
import type { RoomDesign } from "../lib/room-design";

type City = ReturnType<typeof createCity>;
type Location = ReturnType<City["phoneLocation"]>;
type Island = {
  id: string;
  name: string;
  art: number;
  category?: string;
  design?: RoomDesign;
};
type Place = { island: Island; building: number };
const hub: Island = { id: "tribe-center", name: "Tribe Center", art: 0 };
const placeName = (p: Place) =>
  p.building < 0 ? p.island.name : buildingName(p.island, p.building);
const pigment = (island: Island | undefined) =>
  island?.design?.color || islandTheme(island?.art ?? 0).primary;

function hexagon(n: WalkNode) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI * i) / 3;
    return n.x + Math.cos(a) * n.radius + "," + (n.z + Math.sin(a) * n.radius);
  }).join(" ");
}
function direction(a: MapPoint, b: MapPoint) {
  const names = [
    "north",
    "northeast",
    "east",
    "southeast",
    "south",
    "southwest",
    "west",
    "northwest",
  ];
  return names[
    (Math.round(Math.atan2(b.x - a.x, a.z - b.z) / (Math.PI / 4)) + 8) % 8
  ];
}

function IslandGround({ node }: { node: WalkNode }) {
  return (
    <g transform={`translate(${node.x} ${node.z})`} aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => {
        const angle = (i * Math.PI) / 3;
        const landing = streetLanding(node.radius, angle, 0.08);
        const corner = angle + Math.PI / 6;
        const tx = Math.sin(corner) * 7.03,
          tz = Math.cos(corner) * 7.03;
        return (
          <g key={i}>
            <line
              x1={0}
              y1={0}
              x2={landing.x}
              y2={landing.z}
              stroke="#efdfb6"
              strokeWidth="1.04"
            />
            <circle
              cx={tx}
              cy={tz}
              r=".36"
              fill="#92b98a"
              stroke="#64896d"
              strokeWidth=".06"
            />
          </g>
        );
      })}
      {node.buildings.map((b, i) => (
        <path
          key={i}
          d={`M0 0 L${b.x} ${b.z}`}
          stroke="#efdfb6"
          strokeWidth=".68"
        />
      ))}
      <circle r="3.8" fill="#f6edd7" stroke="#c6bc94" strokeWidth=".1" />
      <circle r=".86" fill="#f5e5bb" stroke="#a5af90" strokeWidth=".11" />
      <circle r=".65" fill="#83bdb8" />
      <circle r=".20" fill="#f8f1d3" />
    </g>
  );
}

function AtlasMap({
  here,
  rooms,
  place,
  route,
  local,
  choose,
}: {
  here: Location;
  rooms: Island[];
  place: Place | null;
  route: PhoneRoute | null;
  local: boolean;
  choose: (p: Place) => void;
}) {
  const node = here.nodes.find((n) => n.id === place?.island.id);
  const close = local && !!node;
  const shown = close ? [node] : here.nodes;
  const loX = close
    ? node.x - 10
    : Math.min(here.position.x, ...shown.map((n) => n.x - n.radius)) - 3;
  const hiX = close
    ? node.x + 10
    : Math.max(here.position.x, ...shown.map((n) => n.x + n.radius)) + 3;
  const loZ = close
    ? node.z - 9
    : Math.min(here.position.z, ...shown.map((n) => n.z - n.radius)) - 3;
  const hiZ = close
    ? node.z + 9
    : Math.max(here.position.z, ...shown.map((n) => n.z + n.radius)) + 3;
  const scale = close ? 0.26 : 1;
  const at = (p: Place) => ({
    role: "button",
    tabIndex: 0,
    "aria-label": close
      ? "Directions to " + placeName(p)
      : "Show " + p.island.name,
    onClick: () => choose(p),
    onKeyDown: (e: React.KeyboardEvent<SVGGElement>) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        choose(p);
      }
    },
  });
  const last = route?.points.at(-1);
  const center = here.nodes.filter((n) => !n.buildings.length);
  const arch = {
    x: center.reduce((a, n) => a + n.x, 0) / Math.max(1, center.length),
    z: center.reduce((a, n) => a + n.z, 0) / Math.max(1, center.length),
  };
  return (
    <svg
      className="pocket-map"
      role="group"
      aria-label={
        close ? place!.island.name + " street map" : "Map of the city islands"
      }
      viewBox={[loX, loZ, hiX - loX, hiZ - loZ].join(" ")}
    >
      {here.bridges.map((b) => (
        <g key={b.a.id + "-" + b.b.id}>
          <line
            x1={b.start.x}
            y1={b.start.z}
            x2={b.end.x}
            y2={b.end.z}
            stroke="#8f7655"
            strokeWidth="1.36"
          />
          <line
            x1={b.start.x}
            y1={b.start.z}
            x2={b.end.x}
            y2={b.end.z}
            stroke="#f2cf92"
            strokeWidth=".78"
          />
        </g>
      ))}
      {shown.map((n) => {
        const island = rooms.find((r) => r.id === n.id) ?? hub;
        return (
          <g key={n.id}>
            <polygon
              points={hexagon(n)}
              fill={n.buildings.length ? "#d8e3ba" : "#d2e5b7"}
              stroke="#789888"
              strokeWidth={close ? 0.085 : 0.18}
            />
            {n.buildings.length > 0 && <IslandGround node={n} />}
            {n.buildings.map((b, i) => (
              <g
                key={i}
                transform={`translate(${n.x + b.x} ${n.z + b.z}) rotate(${(-buildingAngle(b) * 180) / Math.PI})`}
              >
                <rect
                  x="-1.1"
                  y="-1.03"
                  width="2.2"
                  height="2.06"
                  rx=".13"
                  fill={pigment(island)}
                  fillOpacity={
                    (b.slot ?? i) === place?.building && island.id === place.island.id
                      ? 1
                      : 0.68
                  }
                  stroke="#53645c"
                  strokeWidth=".09"
                />
                <path d="M-.73 .63H.73" stroke="#fff4cc" strokeWidth=".16" />
              </g>
            ))}
            {!n.buildings.length && (
              <path
                d={`M${n.x - 4} ${n.z + 2}q4 -4 8 -4`}
                fill="none"
                stroke="#abc996"
                strokeWidth=".7"
              />
            )}
          </g>
        );
      })}
      {route && (
        <g
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          pointerEvents="none"
        >
          <polyline
            points={route.points.map((p) => p.x + "," + p.z).join(" ")}
            stroke="#fff9df"
            strokeWidth={1.4 * scale}
          />
          <polyline
            points={route.points.map((p) => p.x + "," + p.z).join(" ")}
            stroke="#ad512d"
            strokeWidth={0.73 * scale}
          />
        </g>
      )}
      {!close &&
        shown
          .filter((n) => n.buildings.length)
          .map((n) => {
            const island = rooms.find((r) => r.id === n.id);
            if (!island) return null;
            return (
              <g
                key={n.id}
                className="pocket-feature"
                {...at({ island, building: -1 })}
              >
                <title>{island.name}</title>
                <polygon points={hexagon(n)} fill="transparent" />
                <text x={n.x} y={n.z + 0.6} className="pocket-place-code">
                  {island.name.slice(0, 3).toUpperCase()}
                </text>
              </g>
            );
          })}
      {!close && (
        <g className="pocket-feature" {...at({ island: hub, building: -1 })}>
          <circle cx={arch.x} cy={arch.z} r="5" fill="transparent" />
          <text x={arch.x} y={arch.z} className="pocket-place-code">
            TRIBE
          </text>
        </g>
      )}
      {close &&
        node.buildings.map((b, i) => (
          <g
            key={i}
            className="pocket-feature"
            {...at({ island: place!.island, building: b.slot ?? i })}
          >
            <circle
              cx={node.x + b.x}
              cy={node.z + b.z}
              r="1.5"
              fill="transparent"
            />
            <text
              x={node.x + b.x}
              y={node.z + b.z + 0.3}
              className="pocket-door-code"
            >
              {(b.slot ?? i) + 1}
            </text>
          </g>
        ))}
      {last && (
        <circle
          cx={last.x}
          cy={last.z}
          r={1.18 * scale}
          fill="#cc5d32"
          stroke="#fffbea"
          strokeWidth={0.36 * scale}
          pointerEvents="none"
        />
      )}
      <g aria-label="Your location" pointerEvents="none">
        <circle
          cx={here.position.x}
          cy={here.position.z}
          r={2.3 * scale}
          fill="#147c86"
          fillOpacity=".19"
        />
        <circle
          cx={here.position.x}
          cy={here.position.z}
          r={1.18 * scale}
          fill="#096d78"
          stroke="white"
          strokeWidth={0.44 * scale}
        />
      </g>
    </svg>
  );
}

export default function MapPhone({
  city,
  rooms,
  blocked,
}: {
  city: City;
  rooms: Island[];
  blocked: boolean;
}) {
  const [here, locate] = useState<Location | null>(null);
  const [destination, setDestination] = useState<{
    id: string;
    building: number;
  } | null>(null);
  const [query, search] = useState("");
  const [local, zoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    opener = useRef<HTMLButtonElement>(null);
  const islandList = [hub, ...rooms];
  const placeIsland = islandList.find((r) => r.id === destination?.id);
  const place: Place | null =
    placeIsland && destination
      ? { island: placeIsland, building: destination.building }
      : null;
  const roomNamed = (id: string) =>
    islandList.find((r) => r.id === id)?.name ?? "This island";
  const current = islandList.find((r) => r.id === here?.island) ?? hub;
  const hereName =
    here?.building >= 0 ? buildingName(current, here!.building) : current.name;
  const atDestination =
    !!here &&
    !!place &&
    here.island === place.island.id &&
    here.building >= 0 &&
    here.building === place.building;
  const route = useMemo(
    () =>
      here && placeIsland && destination && !atDestination
        ? city.phoneDirections(destination.id, destination.building)
        : null,
    [here, city, destination, placeIsland?.id, atDestination],
  );
  const arrived =
    atDestination || (here?.building === -1 && route && route.distance < 0.3);
  function choose(p: Place) {
    setDestination({ id: p.island.id, building: p.building });
    search("");
    zoom(
      p.building >= 0 &&
        (here?.island === p.island.id ||
          (local && destination?.id === p.island.id)),
    );
  }
  function open() {
    if (blocked || document.querySelector("[role=dialog],dialog[open]")) return;
    city.setPhoneOpen(true);
    locate(city.phoneLocation());
    search("");
  }
  function close() {
    dialog.current?.close();
    city.setPhoneOpen(false);
    locate(null);
    opener.current?.focus();
  }
  useEffect(() => {
    if (here && !dialog.current?.open) dialog.current?.showModal();
  }, [here]);
  useEffect(() => () => city.setPhoneOpen(false), [city]);
  useEffect(() => {
    if (blocked && here) close();
  }, [blocked, here]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.repeat ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.key.toLowerCase() !== "p" ||
        (e.target instanceof HTMLElement &&
          e.target.closest("input,select,textarea,[contenteditable=true]"))
      )
        return;
      if (here) {
        e.preventDefault();
        close();
      } else if (
        !blocked &&
        !document.querySelector("[role=dialog],dialog[open]")
      ) {
        e.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [here, city, blocked]);
  const searching = query.trim().toLowerCase();
  const choices: Place[] = islandList
    .flatMap((island) => {
      const square = { island, building: -1 };
      if (!searching || island === hub) return [square];
      return [
        square,
        ...islandPlots(island.design).map(({slot}) => ({ island, building:slot })),
      ];
    })
    .filter(
      (p) =>
        !searching ||
        [placeName(p), p.island.name]
          .join(" ")
          .toLowerCase()
          .includes(searching),
    );
  const steps: string[] = [];
  if (route && here && place && !arrived) {
    if (here.building >= 0) steps.push("Exit " + hereName + " to the street.");
    for (const c of route.crossings)
      steps.push(
        "Cross the " +
          direction(c.start, c.end) +
          " footbridge to " +
          roomNamed(c.to) +
          ".",
      );
    steps.push(
      place.building >= 0
        ? "Enter " + placeName(place) + " through the courtyard door."
        : place.island.id === hub.id
          ? "Follow the garden path to the central arch."
          : "Follow the path to the island square.",
    );
  }
  return (
    <>
      <button
        className="map-phone-launch"
        disabled={blocked}
        aria-label="Open map phone"
        aria-haspopup="dialog"
        aria-keyshortcuts="P"
        ref={opener}
        onClick={open}
      >
        <Smartphone size={17} />
        Phone <kbd>P</kbd>
      </button>
      {here && (
        <dialog
          role="dialog"
          aria-label="Map phone"
          className="map-phone"
          ref={dialog}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClick={(e) => {
            if (e.target === dialog.current) close();
          }}
        >
          <div className="pocket-screen">
            <div className="pocket-title">
              <span className="pocket-app-icon">
                <Compass size={23} />
              </span>
              <h2>Pocket atlas</h2>
              <button aria-label="Close phone" onClick={close}>
                <X size={19} />
              </button>
            </div>
            <div className="pocket-map-panel">
              <AtlasMap
                here={here}
                rooms={rooms}
                place={place}
                route={route}
                local={local}
                choose={choose}
              />
              <span className="pocket-north" aria-label="North is up">
                ▲ N
              </span>
              {local && place && (
                <span className="pocket-map-name">{place.island.name}</span>
              )}
              {local && place?.island.id !== here.island ? (
                <button className="pocket-locate" onClick={() => zoom(false)}>
                  <LocateFixed size={12} />
                  Find me
                </button>
              ) : (
                <span className="pocket-you">
                  <i />
                  You
                </span>
              )}
              {place && place.island !== hub && (
                <button className="pocket-zoom" onClick={() => zoom(!local)}>
                  {local ? "City map" : "Island map"}
                  <LocateFixed size={13} />
                </button>
              )}
            </div>
            <div className="pocket-location">
              <LocateFixed size={16} />
              <span>
                <small>Your location</small>
                <strong>{here.sailing ? "Aboard your skiff" : hereName}</strong>
              </span>
              {here.building >= 0 && <em>{upperFloorNames[here.level]}</em>}
            </div>
            {place ? (
              <>
                <div className="pocket-detail">
                  <button
                    className="pocket-back"
                    onClick={() => {
                      setDestination(null);
                      zoom(false);
                    }}
                  >
                    <ArrowLeft size={14} />
                    Choose another place
                  </button>
                  <h3>{placeName(place)}</h3>
                  {place.island !== hub && (
                    <label className="pocket-target">
                      Destination
                      <select
                        aria-label="Destination in island"
                        value={place.building}
                        onChange={(e) =>
                          choose({
                            island: place.island,
                            building: Number(e.target.value),
                          })
                        }
                      >
                        <option value={-1}>
                          {place.island.name} · Island square
                        </option>
                        {islandPlots(place.island.design).map(({slot:i, key}) => (
                          <option value={i} key={key}>
                            {i + 1}. {buildingName(place.island, i)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {arrived ? (
                    <p className="pocket-message">
                      <Check size={17} />
                      You’re here.
                    </p>
                  ) : here.sailing ? (
                    <p className="pocket-message">
                      Step ashore at a sky dock for walking directions.
                    </p>
                  ) : route ? (
                    <ol className="pocket-directions">
                      {steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  ) : (
                    <p className="pocket-message">
                      A walking route is unavailable from this position.
                    </p>
                  )}
                </div>
                {route && !arrived && (
                  <div className="pocket-action">
                    <button
                      onClick={() => {
                        if (city.followPhoneRoute(route, placeName(place)))
                          close();
                      }}
                    >
                      <Footprints size={17} /> Walk route{" "}
                      <ArrowUpRight size={17} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <label className="pocket-search">
                  <Search size={17} />
                  <input
                    aria-label="Search islands and buildings"
                    placeholder="Search islands and buildings"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                <div className="pocket-list" aria-label="Places">
                  {choices.map((p) => (
                    <button
                      key={p.island.id + "/" + p.building}
                      onClick={() => choose(p)}
                    >
                      <span
                        className="pocket-symbol"
                        style={{ color: pigment(p.island) }}
                      >
                        {p.island === hub ? (
                          <Trees size={16} />
                        ) : p.building < 0 ? (
                          <MapPin size={16} />
                        ) : (
                          <Building2 size={16} />
                        )}
                      </span>
                      <span>
                        <b>{placeName(p)}</b>
                        <small>
                          {p.building >= 0
                            ? p.island.name
                            : p.island === hub
                              ? "Central gardens"
                              : p.island.category}
                        </small>
                      </span>
                      <ChevronRight size={15} />
                    </button>
                  ))}
                  {!choices.length && (
                    <p className="pocket-message">No places match “{query}”.</p>
                  )}
                </div>
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  );
}
