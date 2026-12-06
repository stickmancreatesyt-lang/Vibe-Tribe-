"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type PassportRecord = { issued: string; stamps: string[]; cards: string[]; coins: string[] };
const empty: PassportRecord = { issued: "", stamps: [], cards: [], coins: [] };
const key = "vtPassport";
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}
function ids(value: unknown): string[] {
  return Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (id): id is string => typeof id === "string" && id.length > 0,
          ),
        ),
      ]
    : [];
}
function readRecord(): PassportRecord {
  const value = read(key) as Partial<PassportRecord> | null;
  const old = ids(read("vtStamps"));
  return {
    issued:
      typeof value?.issued === "string" &&
      Number.isFinite(Date.parse(value.issued))
        ? value.issued
        : "",
    stamps: [...new Set([...old, ...ids(value?.stamps)])],
    // Prior to the book, every stamp was earned by opening a portfolio.
    cards: value ? ids(value.cards) : old,
    coins: ids(value?.coins),
  };
}
export function usePassportRecord() {
  const [record, setRecord] = useState<PassportRecord>(empty);
  const current = useRef(empty);
  const collect = useCallback((id?: string, card = false, coinId?: string) => {
    const disk = readRecord(),
      before = current.current;
    const append = (left: string[], right: string[], add?: string) =>
      Array.from(new Set([...left, ...right, ...(add ? [add] : [])]));
    const next = {
      issued: disk.issued || before.issued || new Date().toISOString(),
      stamps: append(disk.stamps, before.stamps, id),
      cards: append(disk.cards, before.cards, card ? id : undefined),
      coins: append(disk.coins, before.coins, coinId),
    };
    if (
      next.issued === before.issued &&
      next.stamps.length === before.stamps.length &&
      next.cards.length === before.cards.length &&
      next.coins.length === before.coins.length &&
      next.coins.length === disk.coins.length
    )
      return false;
    current.current = next;
    setRecord(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      localStorage.setItem("vtStamps", JSON.stringify(next.stamps));
    } catch {}
    return !!coinId && !disk.coins.includes(coinId) && !before.coins.includes(coinId);
  }, []);
  const collectCoin = useCallback((id: string) => collect(undefined, false, id), [collect]);
  useEffect(() => {
    collect();
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === "vtStamps") collect();
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [collect]);
  return { record, collect, collectCoin };
}
