"use client";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { Dialog } from "radix-ui";
import {
  Check,
  ChevronRight,
  Compass,
  MapPin,
  Route,
  Share2,
  Sprout,
  X,
} from "lucide-react";
import { IslandPortrait } from "./arrival";
import { outfitColors } from "./explorer";
import { islandTheme } from "../lib/island-theme";
import { IslandCoin, islandEmblems } from "./island-coin";
import type { PassportRecord } from "./passport-record";

type Island = {
  id: string;
  name: string;
  art: number;
  category?: string;
  image?: string;
  design?: { color?: string };
};
type Props = {
  rooms: Island[];
  hub: Island;
  record: PassportRecord;
  meetGuide: (island: Island) => void;
  userName?: string;
  visit: (island: Island) => void;
  read: (island: Island) => void;
  tour: (ids: string[]) => void;
  toast: (text: string) => void;
};
const inks = [
  "#784253",
  "#a75145",
  "#ae5b31",
  "#745187",
  "#386881",
  "#985364",
  "#587242",
  "#407d77",
  "#8c622b",
  "#92662b",
  "#753f50",
];
function Stamp({
  island,
  owned,
  index,
}: {
  island: Island;
  owned: boolean;
  index: number;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const Icon = islandEmblems[island.art] ?? Sprout;
  const form = index % 4;
  const scallop = Array.from({ length: 96 }, (_, i) => {
    const a = (i / 96) * Math.PI * 2 - Math.PI / 2;
    const r = 42 + 2.6 * Math.cos(a * (form === 2 ? 10 : 6));
    return (
      (50 + r * Math.cos(a)).toFixed(2) +
      "," +
      (50 + r * Math.sin(a)).toFixed(2)
    );
  }).join(" ");
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="passport-seal"
      style={{ "--stamp-turn": [-5, 4, -3, 3][form] + "deg" } as CSSProperties}
    >
      <defs>
        <path id={id + "top"} d="M 18 52 A 32 32 0 0 1 82 52" />
        <path id={id + "bottom"} d="M 16 51 A 34 34 0 0 0 84 51" />
      </defs>
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={owned ? 2 : 1.7}
        strokeDasharray={owned ? undefined : "2.4 2.8"}
      >
        {form === 0 ? (
          <rect x="6" y="7" width="88" height="86" rx="8" />
        ) : form === 1 ? (
          <circle cx="50" cy="50" r="44" />
        ) : (
          <polygon points={scallop} />
        )}
        <circle cx="50" cy="50" r={form === 0 ? 37 : 38.5} strokeWidth="1" />
        {owned && (
          <circle
            cx="50"
            cy="50"
            r="35.8"
            strokeDasharray=".65 3"
            strokeWidth="1"
          />
        )}
      </g>
      <g fill="currentColor" textAnchor="middle">
        <text className="seal-title">
          <textPath href={"#" + id + "top"} startOffset="50%">
            {island.name.toUpperCase()}
          </textPath>
        </text>
        <text className="seal-bottom">
          <textPath href={"#" + id + "bottom"} startOffset="50%">
            {owned ? "VIBE TRIBE" : "UNVISITED"}
          </textPath>
        </text>
      </g>
      {owned ? (
        <>
          <Icon
            x="37"
            y="36"
            width="26"
            height="26"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path d="M29 49h4m34 0h4" stroke="currentColor" strokeWidth="1.6" />
        </>
      ) : (
        <text
          x="50"
          y="61"
          textAnchor="middle"
          className="seal-missing"
          fill="currentColor"
        >
          ?
        </text>
      )}
    </svg>
  );
}
export function Passport({
  rooms,
  hub,
  record,
  userName,
  visit,
  meetGuide,
  read,
  tour,
  toast,
}: Props) {
  const [tab, setTab] = useState<"Stamps" | "Cards" | "Coins">("Stamps");
  const [holder, setHolder] = useState(userName || "Neighbour"),
    [outfit, setOutfit] = useState(0);
  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.vtExplorer || "null");
      setHolder(p?.name?.trim() || userName || "Neighbour");
      setOutfit(Math.max(0, outfitColors.indexOf(p?.color)));
    } catch {}
  }, [userName]);
  const islands = [hub, ...rooms],
    stamps = new Set(record.stamps),
    cards = new Set(record.cards),
    coins = new Set(record.coins);
  const coinCount = islands.filter(r => coins.has(r.id)).length;
  const visits = islands.filter((r) => stamps.has(r.id)).length,
    collected = islands.filter((r) => cards.has(r.id)).length;
  const businessIds = rooms.filter((r) => stamps.has(r.id)).map((r) => r.id);
  const issued = record.issued
    ? new Date(record.issued).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";
  function viewCard(r: Island) {
    read(r);
  }
  async function share() {
    try {
      const url = new URL("/collection", location.origin);
      url.searchParams.set("rooms", businessIds.join(","));
      await navigator.clipboard.writeText(url.href);
      toast("Public collection link copied");
    } catch {
      toast("Could not copy the collection link");
    }
  }
  return (
    <div className="passport-book">
      <section className="passport-identity">
        <Dialog.Title className="passport-title">
          Vibe Tribe passport
        </Dialog.Title>
        <div
          className="passport-photo"
          role="img"
          aria-label={holder + "’s explorer portrait"}
        >
          <span style={{ backgroundPositionX: (outfit / 3) * 100 + "%" }} />
        </div>
        <dl className="passport-facts">
          <dt>Holder</dt>
          <dd>{holder}</dd>
          <dt>Issued</dt>
          <dd>
            {issued}
            <small>Tribe Center</small>
          </dd>
          <dt>Islands</dt>
          <dd>
            {visits} of {islands.length} visited
          </dd>
        </dl>
        <div
          className="passport-progress"
          role="progressbar"
          aria-label="Island visits"
          aria-valuenow={visits}
          aria-valuemin={0}
          aria-valuemax={islands.length}
        >
          <i style={{ width: (visits / islands.length) * 100 + "%" }} />
        </div>
        <p className="passport-tip">
          {tab === "Stamps"
            ? "Walk onto an island to collect its stamp. Tap a missing stamp to visit."
            : tab === "Cards" ? "Open a portfolio to collect its island card. Tribe Center has a card in its island guide."
            : "Each island guide keeps a souvenir coin. Choose an island to meet its guide."}
        </p>
        <div className="passport-signature" aria-hidden="true">
          <Compass size={12} /> VT ·{" "}
          {String(new Date(record.issued || Date.now()).getFullYear())} ·{" "}
          {holder
            .toUpperCase()
            .replace(/[^\p{L}\p{N}]/gu, "")
            .slice(0, 16)}
        </div>
      </section>
      <section className="passport-pages">
        <div className="passport-toolbar">
          <div className="passport-tabs" aria-label="Passport pages">
            {(["Stamps", "Cards", "Coins"] as const).map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => setTab(t)}
              >
                {t}{" "}
                <b>
                  {t === "Stamps" ? visits : t === "Cards" ? collected : coinCount}/{islands.length}
                </b>
              </button>
            ))}
          </div>
          <Dialog.Close aria-label="Close passport" className="passport-close">
            <span>Close</span>
            <X size={13} />
          </Dialog.Close>
        </div>
        <div
          className={
            "passport-entries " + (tab === "Cards" ? "passport-cards" : "")
          }
          aria-label={"Island " + tab.toLowerCase()}
          key={tab}
        >
          {islands.map((r, i) => {
            if (tab === "Coins") return <button key={r.id} className="passport-entry passport-coin"
              data-owned={coins.has(r.id)} onClick={() => meetGuide(r)}
              aria-label={r.name + (coins.has(r.id) ? " coin collected" : " · meet the guide for this coin")}>
              <IslandCoin island={r} owned={coins.has(r.id)}/><span>{r.name}</span>
            </button>;
            const owned = (tab === "Stamps" ? stamps : cards).has(r.id),
              accent = inks[r.art] ?? "#566f4b";
            return tab === "Stamps" ? (
              <button
                key={r.id}
                className="passport-entry"
                data-owned={owned}
                style={{ "--stamp-ink": accent } as CSSProperties}
                aria-label={
                  (owned ? "Revisit " : "Visit ") +
                  r.name +
                  (owned ? " · stamped" : " · missing stamp")
                }
                onClick={() => visit(r)}
                title={(owned ? "Revisit " : "Visit ") + r.name}
              >
                <Stamp island={r} index={i} owned={owned} />
                <span>{r.name}</span>
              </button>
            ) : (
              <button
                key={r.id}
                className="passport-card"
                data-owned={owned}
                onClick={() => viewCard(r)}
                aria-label={(owned ? "Open " : "Collect ") + r.name + " card"}
                style={{ "--card-ink": pigment(r) } as CSSProperties}
              >
                <span className="passport-card-art">
                  {owned ? (
                    <IslandPortrait island={r} />
                  ) : (
                    <span className="card-outline">
                      <MapPin size={24} />
                    </span>
                  )}
                </span>
                <span className="passport-card-name">{r.name}</span>
                <small>
                  {owned ? (
                    <>
                      <Check size={10} />
                      Collected
                    </>
                  ) : (
                    <>
                      Discover <ChevronRight size={10} />
                    </>
                  )}
                </small>
              </button>
            );
          })}
        </div>
        {!!businessIds.length && (
          <div className="passport-actions">
            <button onClick={share}>
              <Share2 size={13} />
              Share collection
            </button>
            <button onClick={() => tour(businessIds)}>
              <Route size={13} />
              Tour visits
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
function pigment(r: Island) {
  return r.design?.color ?? islandTheme(r.art).primary;
}
