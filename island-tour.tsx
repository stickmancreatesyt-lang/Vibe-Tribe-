"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  Headphones,
  Pause,
  Play,
  X,
} from "lucide-react";
import route from "../lib/island-tour.json";
import "./island-tour.css";

type Island = { id: string; name: string; story?: string };
type Stop = { id: string; name: string; text: string; clip?: string };
type Player = { toggle: () => void; pause: () => void };
type Source = "Recorded guide" | "Device voice" | "Captions";
type Recordings = Record<string, string>;
const bundledRecordings: Recordings = Object.fromEntries(
  route.map(({ clip }) => [clip, "/tour-audio/" + clip + ".mp3"]),
);

function tourStops(rooms: Island[]): Stop[] {
  const stops: Stop[] = [{ ...route[0], name: "Tribe Center" }];
  const closingStop = route[route.length - 1];
  for (const stop of route.slice(1, -1)) {
    const island = rooms.find((room) => room.id === stop.id);
    if (island) stops.push({ ...stop, name: island.name });
  }
  for (const room of rooms) {
    if (
      room.id !== closingStop.id &&
      !stops.some((stop) => stop.id === room.id)
    )
      stops.push({
        id: room.id,
        name: room.name,
        text:
          "This is " +
          room.name +
          ". " +
          (room.story ||
            "Open the island to meet its guide and explore its buildings."),
      });
  }
  const lastIsland = rooms.find((room) => room.id === closingStop.id);
  if (lastIsland) stops.push({ ...closingStop, name: lastIsland.name });
  return stops;
}

// Follow the same projected nameplate the visitor can select, including while panning.
function useMapPointer(
  id: string,
  card: React.RefObject<HTMLElement | null>,
  leader: React.RefObject<SVGPathElement | null>,
  marker: React.RefObject<SVGCircleElement | null>,
) {
  useEffect(() => {
    const anchor = document.querySelector<HTMLElement>(
      '[data-tour-stop="' + CSS.escape(id) + '"]',
    );
    const box = card.current,
      path = leader.current,
      dot = marker.current;
    if (!anchor || !box || !path || !dot) return;
    anchor.classList.add("tour-highlight");
    const dock = document.querySelector<HTMLElement>(".world > nav");
    const header = document.querySelector<HTMLElement>(".world > header");
    const nearby = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-tour-stop], .waterfront-welcome, .field-guide, .world > aside, .world > header",
      ),
    );
    let frame = 0,
      last = -100,
      previousGeometry = "";
    function position(now: number) {
      frame = requestAnimationFrame(position);
      if (now - last < 50) return;
      last = now;
      const r = anchor.getBoundingClientRect(),
        w = box.offsetWidth,
        h = box.offsetHeight;
      const dockTop = dock?.getBoundingClientRect().top ?? innerHeight;
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      const geometry = [
        Math.round(r.x),
        Math.round(r.y),
        r.width,
        r.height,
        w,
        h,
        innerWidth,
        innerHeight,
        Math.round(dockTop),
        Math.round(headerBottom),
        anchor.checkVisibility?.({ visibilityProperty: true }),
      ].join("/");
      if (geometry === previousGeometry) return;
      previousGeometry = geometry;
      const x = r.left + r.width / 2,
        y = r.top + r.height / 2,
        margin = 12,
        gap = 31;
      const topLimit = Math.max(margin, headerBottom + 8);
      const clamp = (n: number, lo: number, hi: number) =>
        Math.max(lo, Math.min(hi, n));
      let left = clamp(
        innerWidth < 640
          ? margin
          : x < innerWidth / 2
            ? r.right + gap
            : r.left - gap - w,
        margin,
        innerWidth - w - margin,
      );
      const bottom = Math.max(
        margin,
        Math.min(innerHeight, dockTop) - h - margin,
      );
      let top = clamp(y - h / 2, Math.min(topLimit, bottom), bottom);
      const obstacles = nearby.map((el) => ({
        rect: el.getBoundingClientRect(),
        weight: el === anchor ? 10 : el.hasAttribute("data-tour-stop") ? 1 : 4,
      }));
      const locations =
        innerWidth < 640
          ? [
              [left, bottom],
              [left, clamp(Math.max(topLimit, 96), margin, bottom)],
            ]
          : [
              [left, top],
              [margin, top],
              [innerWidth - w - margin, top],
              [margin, bottom],
              [innerWidth - w - margin, bottom],
            ];
      let leastOverlap = Infinity;
      for (const [cx, cy] of locations) {
        const overlap = obstacles.reduce(
          (sum, { rect, weight }) =>
            sum +
            weight *
              Math.max(
                0,
                Math.min(cx + w, rect.right) - Math.max(cx, rect.left),
              ) *
              Math.max(
                0,
                Math.min(cy + h, rect.bottom) - Math.max(cy, rect.top),
              ),
          0,
        );
        if (overlap < leastOverlap) {
          left = cx;
          top = cy;
          leastOverlap = overlap;
        }
        if (overlap === 0) break;
      }
      box.style.left = Math.round(left) + "px";
      box.style.top = Math.round(top) + "px";
      const visible =
        x >= 0 &&
        x <= innerWidth &&
        y >= 0 &&
        y <= innerHeight &&
        getComputedStyle(anchor).visibility !== "hidden";
      path.style.visibility = dot.style.visibility = visible
        ? "visible"
        : "hidden";
      const sx = clamp(x, left + 8, left + w - 8),
        sy = clamp(y, top + 8, top + h - 8);
      const dx = x - sx,
        dy = y - sy;
      const halfWidth = Math.min(r.width / 2, 70),
        halfHeight = Math.min(r.height / 2, 32);
      const fraction = Math.min(
        1,
        halfWidth / (Math.abs(dx) || 1),
        halfHeight / (Math.abs(dy) || 1),
      );
      const endX = x - dx * fraction,
        endY = y - dy * fraction;
      path.setAttribute("d", "M" + sx + " " + sy + " L" + endX + " " + endY);
      dot.setAttribute("cx", String(endX));
      dot.setAttribute("cy", String(endY));
    }
    position(0);
    return () => {
      cancelAnimationFrame(frame);
      anchor.classList.remove("tour-highlight");
    };
  }, [id, card, leader, marker]);
}

function TourCard({
  stop,
  index,
  total,
  clips,
  next,
  previous,
  close,
  focusCard,
}: {
  stop: Stop;
  index: number;
  total: number;
  clips: Recordings | null;
  next: () => void;
  previous: () => void;
  close: () => void;
  focusCard: boolean;
}) {
  const card = useRef<HTMLElement>(null),
    leader = useRef<SVGPathElement>(null),
    dot = useRef<SVGCircleElement>(null);
  const audio = useRef<HTMLAudioElement>(null),
    controls = useRef<Player | null>(null);
  const advance = useRef(next);
  advance.current = next;
  const [source, setSource] = useState<Source>("Recorded guide"),
    [playing, setPlaying] = useState(false);
  useMapPointer(stop.id, card, leader, dot);
  useEffect(() => {
    if (focusCard) card.current?.focus({ preventScroll: true });
  }, [focusCard]);
  useEffect(() => {
    const element = audio.current;
    if (!element || !clips) return;
    let live = true,
      mode: Source,
      running = false;
    let clock: number,
      watchdog: number,
      started = 0,
      remaining = Math.max(4500, stop.text.split(/\s+/).length * 420);
    let utterance: SpeechSynthesisUtterance | undefined;
    const synth = window.speechSynthesis;
    function mark(value: boolean) {
      running = value;
      setPlaying(value);
    }
    function ended() {
      if (live) advance.current();
    }
    function captions() {
      if (!live) return;
      mode = "Captions";
      setSource(mode);
      started = performance.now();
      window.clearTimeout(clock);
      clock = window.setTimeout(ended, remaining);
      mark(true);
    }
    function speak() {
      if (!live || mode === "Device voice" || mode === "Captions") return;
      if (!synth || !window.SpeechSynthesisUtterance) {
        captions();
        return;
      }
      mode = "Device voice";
      setSource(mode);
      utterance = new SpeechSynthesisUtterance(stop.text);
      utterance.lang = "en-US";
      utterance.rate = 0.98;
      utterance.onstart = () => window.clearTimeout(watchdog);
      utterance.onend = ended;
      utterance.onerror = () => {
        if (live && mode === "Device voice") {
          window.clearTimeout(watchdog);
          captions();
        }
      };
      watchdog = window.setTimeout(() => {
        if (!live || mode !== "Device voice" || !running) return;
        utterance.onend = null;
        utterance.onerror = null;
        synth.cancel();
        captions();
      }, 3000);
      synth.resume();
      synth.speak(utterance);
      mark(true);
    }
    function playRecording() {
      element
        .play()
        .then(() => {
          if (live && mode === "Recorded guide") mark(true);
        })
        .catch((err: DOMException) => {
          if (!live || mode !== "Recorded guide") return;
          if (err.name === "NotAllowedError") mark(false);
          else if (err.name !== "AbortError") speak();
        });
    }
    function pause() {
      if (!running) return;
      if (mode === "Recorded guide") element.pause();
      if (mode === "Device voice") {
        window.clearTimeout(watchdog);
        synth.pause();
      }
      if (mode === "Captions") {
        window.clearTimeout(clock);
        remaining = Math.max(0, remaining - (performance.now() - started));
      }
      mark(false);
    }
    function toggle() {
      if (running) {
        pause();
        return;
      }
      if (mode === "Recorded guide") playRecording();
      if (mode === "Device voice") {
        synth.resume();
        mark(true);
      }
      if (mode === "Captions") captions();
    }
    controls.current = { pause, toggle };
    setPlaying(false);
    if (stop.clip && clips[stop.clip]) {
      mode = "Recorded guide";
      setSource(mode);
      element.onended = ended;
      element.onerror = () => {
        if (live && mode === "Recorded guide") speak();
      };
      element.src = clips[stop.clip];
      playRecording();
    } else speak();
    const visibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      live = false;
      controls.current = null;
      document.removeEventListener("visibilitychange", visibility);
      window.clearTimeout(clock);
      window.clearTimeout(watchdog);
      element.onended = null;
      element.onerror = null;
      element.pause();
      element.removeAttribute("src");
      element.load();
      if (utterance) {
        utterance.onend = null;
        utterance.onerror = null;
        synth.cancel();
      }
    };
  }, [stop.id, stop.clip, stop.text, clips]);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [close]);
  return createPortal(
    <div className="island-tour-overlay">
      <svg aria-hidden="true" className="island-tour-leader">
        <path ref={leader} />
        <circle ref={dot} r="5" />
      </svg>
      <section
        className="island-tour-card"
        ref={card}
        tabIndex={-1}
        aria-label="Narrated island tour"
        data-tour-island={stop.id}
      >
        <div className="tour-top">
          <span>
            <Headphones size={15} /> Island tour
          </span>
          <span>
            {index + 1} / {total}
          </span>
          <button onClick={close} aria-label="Close tour">
            <X size={16} />
          </button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h2>{stop.name}</h2>
          <p>{stop.text}</p>
        </div>
        <div className="tour-track" aria-hidden="true">
          <i style={{ width: ((index + 1) / total) * 100 + "%" }} />
        </div>
        <div className="tour-transport">
          <button
            disabled={index === 0}
            aria-label="Previous island"
            onClick={previous}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            className="tour-play"
            disabled={!clips}
            onClick={() => controls.current?.toggle()}
            aria-label={playing ? "Pause tour" : "Play tour"}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}{" "}
            {clips ? (playing ? source : "Continue tour") : "Loading audio"}
          </button>
          <button
            aria-label={index + 1 === total ? "Finish tour" : "Next island"}
            onClick={next}
          >
            <ArrowRight size={17} />
          </button>
        </div>
        <audio ref={audio} preload="auto" />
      </section>
    </div>,
    document.body,
  );
}

export default function IslandTour({
  rooms,
  onStart,
  autoStart,
  consumeArrival,
}: {
  rooms: Island[];
  onStart: () => void;
  autoStart: boolean;
  consumeArrival: () => void;
}) {
  const [stops, setStops] = useState<Stop[]>([]),
    [index, setIndex] = useState(-1),
    [completed, finish] = useState(false);
  const [clips, setClips] = useState<Recordings | null>(null),
    trigger = useRef<HTMLButtonElement>(null);
  const [focusCard, setFocusCard] = useState(false);
  function start(manual: boolean) {
    try {
      localStorage.setItem("vtOverheadTour", "seen");
    } catch {}
    setFocusCard(manual);
    onStart();
    setStops(tourStops(rooms));
    setIndex(0);
    finish(false);
  }
  useEffect(() => {
    if (autoStart) {
      consumeArrival();
      start(false);
    }
  }, [autoStart]);
  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    fetch("/api/tour-audio/catalog", { signal: controller.signal })
      .then((r) => r.json())
      .then((result) => {
        if (!mounted) return;
        setClips(
          Array.isArray(result.clips)
            ? Object.fromEntries(
                result.clips
                  .filter((id: string) => Object.hasOwn(bundledRecordings, id))
                  .map((id: string) => [
                    id,
                    result.sources?.[id] || bundledRecordings[id],
                  ]),
              )
            : bundledRecordings,
        );
      })
      .catch(() => {
        if (mounted) setClips(bundledRecordings);
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      mounted = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  const close = useCallback(() => {
    setIndex(-1);
    requestAnimationFrame(() =>
      trigger.current?.focus({ preventScroll: true }),
    );
  }, []);
  const next = () => {
    if (index + 1 < stops.length) setIndex(index + 1);
    else {
      finish(true);
      close();
    }
  };
  return (
    <>
      <button
        ref={trigger}
        className="tour-launch"
        onClick={() => (index >= 0 ? close() : start(true))}
      >
        <Headphones size={16} />
        {index >= 0
          ? "End audio tour"
          : completed
            ? "Replay island tour"
            : "Take the audio tour"}
      </button>
      {index >= 0 && (
        <TourCard
          stop={stops[index]}
          index={index}
          total={stops.length}
          clips={clips}
          focusCard={focusCard}
          previous={() => setIndex(Math.max(0, index - 1))}
          next={next}
          close={close}
        />
      )}
    </>
  );
}
