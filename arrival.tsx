"use client";
import { CompanyCountry } from "./company-country";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Footprints,
  Layers2,
  RotateCcw,
  RotateCw,
  X,
} from "lucide-react";
import { islandPlots, districtContent } from "../lib/scene/district";
import { buildingName } from "../lib/scene/district-layout";
import { islandTheme } from "../lib/island-theme";
import { profileFor } from "../lib/portfolios";

export function IslandPortrait({
  island,
}: {
  island: { art: number; image?: string };
}) {
  const index = island.art;
  if (island.image || !Number.isInteger(index) || index < 0 || index > 11)
    return (
      <img
        className="island-portrait"
        src={
          island.image
            ? "/api/v1/image/" + encodeURIComponent(island.image)
            : "/" + index + ".webp"
        }
        alt=""
      />
    );
  return (
    <span
      aria-hidden="true"
      className="island-portrait illustrated"
      style={{
        backgroundPosition:
          (index % 3) * 50 +
          "% " +
          [0.9, 34.2, 66.67, 100][Math.floor(index / 3)] +
          "%",
      }}
    />
  );
}

export default function WaterfrontWelcome({
  count,
  walk,
  flat,
  children,
}: {
  count: number;
  walk: () => void;
  flat: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className="waterfront-welcome" aria-label="Welcome to Vibe Tribe">
      <h1>
        The islands<span>.</span>
      </h1>
      <p>
        {count
          ? (flat ? "Choose an island to meet its makers and see their work." : "Choose an island to read its portfolio, or walk the city to meet its guides.")
          : "Visit Tribe Center, where the first island takes root."}
      </p>
      <div className="waterfront-welcome-actions"><button className="walk-city" onClick={walk}>
        <Footprints size={15} /> {flat ? "Browse islands" : "Walk the city"}{" "}
        <ArrowRight size={14} />
      </button>{children}</div>
    </section>
  );
}
export function IslandCard({
  island,
  ballot,
  open,
  enter,
  dismiss,
  browse,
  cutaways,
  changeLayer,
  rotate,
  chapter,
  setChapter,
  guideOpen,
  onGuide,
  flat,
  coin,
}: {
  ballot?: React.ReactNode;
  coin: React.ReactNode;
  island: any;
  open: (r: any, t?: string) => void;
  enter: (r: any) => void;
  dismiss: () => void;
  browse: () => void;
  cutaways: boolean;
  changeLayer?: () => void;
  rotate: (direction: number) => void;
  flat?: boolean;
  chapter: number;
  setChapter: (n: number) => void;
  guideOpen: boolean;
  onGuide: (v: boolean) => void;
}) {
  const hub = island.id === "tribe-center",
    theme = islandTheme(island.art),
    p = hub ? null : profileFor(island);
  const plots = islandPlots(island.design);
  const active = plots.find(p => p.slot === chapter) ?? plots[0];
  const exhibit = hub || !active ? null : districtContent(island, active.key);
  return (
    <section
      className="island-postcard"
      aria-label={island.name + " map guide"}
      style={
        {
          "--island-color": island.design?.color ?? theme.primary,
          "--island-light": theme.accent,
        } as React.CSSProperties
      }
    >
      <div className="postcard-head">
        <span className="postcard-category">
          <i />
          {hub ? "Public gardens" : island.category}
        </span>
        <button
          className="postcard-close"
          aria-label="Close island guide"
          onClick={dismiss}
        >
          <X size={17} />
        </button>
      </div>
      <div className="postcard-title">
        <IslandPortrait island={island} />
        <div><h2>{island.name}</h2>{!hub && <CompanyCountry room={island} />}</div>
      </div>
      <div className="postcard-actions">
        <button onClick={() => (hub ? browse() : open(island))}>
          <BookOpen size={15} />
          {hub ? "Browse islands" : "Read the portfolio"}
        </button>
        {!flat && (
          <button onClick={() => enter(island)}>
            <Footprints size={15} />
            Walk here
          </button>
        )}
      </div>
      {ballot}
      <p>
        {hub
          ? "The common garden where the footbridges meet. Start your walk here or discover the businesses around the square."
          : island.story || p?.introduction}
      </p>
      {!hub && (
        <div className="postcard-links">
          <button onClick={() => open(island, "Featured work")}>
            Featured work <ArrowUpRight size={13} />
          </button>
          <button onClick={() => open(island, "Updates")}>
            Updates <ArrowUpRight size={13} />
          </button>
          <button onClick={() => open(island, "Community")}>Community <ArrowUpRight size={13}/></button>
          <button onClick={() => open(island, "Support")}>Support <ArrowUpRight size={13}/></button>
        </div>
      )}
      {coin}
      {!flat && (
        <div className="orbit-controls">
          <button aria-label="Turn island left" onClick={() => rotate(-1)}>
            <RotateCcw size={15} />
          </button>
          <span>Drag to rotate</span>
          <button aria-label="Turn island right" onClick={() => rotate(1)}>
            <RotateCw size={15} />
          </button>
        </div>
      )}
      {exhibit && (
        <details
          className="postcard-buildings"
          open={guideOpen}
          onToggle={(e) => onGuide(e.currentTarget.open)}
        >
          <summary>{plots.length === 8 ? "Browse the eight buildings" : "Browse island buildings (" + plots.length + ")"}</summary>
          <select
            aria-label="Choose a building"
            value={active.slot}
            onChange={(e) => setChapter(Number(e.target.value))}
          >
            {plots.map(({key, slot:i}) => (
              <option key={key} value={i}>
                {buildingName(island, i)}
              </option>
            ))}
          </select>
          {exhibit.image && (
            <img
              loading="lazy"
              src={exhibit.image}
              alt={island.name + " studio preview"}
            />
          )}
          <h3>{exhibit.title}</h3>
          <p>{exhibit.text}</p>
          {exhibit.items?.map((item, i) => (
            <p key={i}>
              {item.image && (
                <img loading="lazy" src={item.image} alt={item.title} />
              )}
              {item.date && <time>{item.date} · </time>}
              <strong>{item.title}</strong>
              {item.text && " · " + item.text}
            </p>
          ))}
        </details>
      )}
      {!hub && !guideOpen && changeLayer && (
        <button
          className="postcard-layer"
          aria-pressed={cutaways}
          onClick={changeLayer}
        >
          <Layers2 size={13} />
          {cutaways ? "Show island streets" : "Show sculpted studios"}
        </button>
      )}
    </section>
  );
}
