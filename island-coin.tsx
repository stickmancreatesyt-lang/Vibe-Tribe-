"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Armchair, BookOpen, Camera, Check, Coins, DraftingCompass, Dumbbell, Hammer, Hourglass, Landmark, Phone, Rocket, Sprout, Workflow } from "lucide-react";
import { islandTheme } from "../lib/island-theme";

export type CoinIsland = { id: string; name: string; art: number; owner?: string; design?: { color?: string } };
export const islandEmblems = [Landmark, Camera, Rocket, Workflow, Dumbbell, Armchair, Hourglass, DraftingCompass, Phone, Hammer, BookOpen];

export function coinColour(island: CoinIsland) {
  return island.design?.color ?? (island.art === 0 ? "#407254" : islandTheme(island.art).primary);
}

export function IslandCoin({ island, owned = true }: { island: CoinIsland; owned?: boolean }) {
  const Icon = islandEmblems[island.art] ?? Sprout;
  const monogram = island.owner && island.owner !== "seed"
    ? island.name.trim().split(/\s+/u).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase()
    : "";
  return <span className="island-coin" data-owned={owned} aria-hidden="true" style={{ "--enamel": coinColour(island) } as CSSProperties}>
    <span className="coin-enamel">{monogram ? <b>{monogram}</b> : <Icon strokeWidth={1.8} />}</span>
  </span>;
}

export function GuideCoinButton({ island, owned, take }: { island: CoinIsland; owned: boolean; take: () => void }) {
  return <button type="button" className="guide-coin-button" aria-label={(owned ? "Collected " : "Collect ") + island.name + " coin"} aria-disabled={owned}
    onClick={owned ? undefined : take}>
    <IslandCoin island={island} /><span>{owned ? "Coin in your passport" : "Collect island coin"}</span>
    {owned ? <Check size={15}/> : <Coins size={15}/>}
  </button>;
}

export function CoinCatch({ island, sleeve, quiet, dismiss }: { island: CoinIsland; sleeve: string; quiet: boolean; dismiss: () => void }) {
  const [surface] = useState(() => document.querySelector("dialog[open]") ?? document.body);
  useEffect(() => {
    const timeout = window.setTimeout(dismiss, 2300);
    return () => window.clearTimeout(timeout);
  }, [dismiss]);
  return createPortal(<div className="coin-catch" role="status" data-quiet={quiet} style={{"--sleeve": sleeve} as CSSProperties}>
    <div className="coin-catch-stage" aria-hidden="true">
      <svg viewBox="0 0 220 115" className="coin-palm">
        <g stroke="#653f31" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path fill="#c8825b" d="M92 72c-10-3-25-17-25-24 0-4 3-5 6-3l22 16-18-25c-3-6 2-10 7-5l22 22-11-22c-2-6 4-9 8-4l19 22 13 4-1-11c-1-6 5-8 8-3l9 15 2 12-19 22-21-3z"/>
          <path fill="#edb589" d="M95 72 70 53c-6-4-10 0-5 6l21 22c9 8 28 14 44 13l14 13 18-27-15-13-11-13c-3-4-8-3-7 2l3 12-14 1-19-7-15-8c-5-3-9 1-5 5z"/>
          <path fill="none" stroke="#ba795a" d="m105 78 13 4 10-2"/>
          <path fill="var(--sleeve)" d="m138 102 20-29 43 22-12 20h-39z"/>
          <path fill="#f8e3b6" d="m135 100 21-30 8 5-22 31z"/>
        </g>
      </svg>
      <div className="coin-flight"><IslandCoin island={island}/></div>
      <span className="catch-glint">✦</span>
    </div>
    <div className="coin-receipt"><strong>{island.name} coin</strong><span><Check size={12}/> Added to your passport</span></div>
  </div>, surface);
}
