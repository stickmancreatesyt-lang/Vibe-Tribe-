"use client";
import { MapSnapshot } from './map-snapshot'
import { IslandVotes } from "./island-votes";
import { CompanyCountry, CountryFrame } from "./company-country";
import { useCallback, useEffect, useRef, useState } from "react";
import { CoinCatch, GuideCoinButton, coinColour, type CoinIsland } from "./island-coin";
import {
  ArrowLeft,
  ArrowRight,
  LocateFixed,
  Minus,
  MessageCircle,
  Plus,
  Camera,
  Hand,
  X,
  Pause,
  Play,
  BookOpen,
  Images,
  Radio,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import GlideControls from "./glide-controls";
import MapPhone from "./map-phone";
import NeighbourChat from "./neighbour-chat";
import IslandTour from "./island-tour";
import { DialogueLine } from "./dialogue-line";
import type { Neighbour } from "../lib/scene/pedestrians";
import FlatWorld from "./world-flat";
import WaterfrontWelcome, { IslandCard } from "./arrival";
import { islandTheme } from "../lib/island-theme";
import Explorer, { outfitColors, type ExplorerProfile } from "./explorer";
import { DistrictUI } from "./district";
import { buildingName, islandPlots } from "../lib/scene/district-layout";
import type { createCity } from "../lib/scene/engine";
export { art } from "./world-flat";
export default function World(props: any) {
  const {
      rooms,
      room,
      enter,
      open,
      home,
      trail,
      toast,
      browsed,
      inspect,
      dismissGuide,
      hub,
    } = props,
    canvas = useRef<HTMLCanvasElement>(null),
    labels = useRef<HTMLDivElement>(null),
    labelTap = useRef<{ button: HTMLButtonElement; x: number; y: number } | null>(null),
    engine = useRef<ReturnType<typeof createCity> | null>(null),
    glideDestination = useRef(""),
    latest = useRef(props);
  latest.current = props;
  const [ready, setReady] = useState(false),
    [fallback, setFallback] = useState(false),
    [cutaways, setCutaways] = useState(true),
    [guideId, setGuideId] = useState(""),
    [outsideChapter, setOutsideChapter] = useState(0),
    [host, setHost] = useState(""),
    [nearHost, setNearHost] = useState(false),
    [nearbyResident, setNearbyResident] = useState<Neighbour | null>(null),
    [speaker, setSpeaker] = useState<Neighbour | null>(null),
    [inside, setInside] = useState(-1),
    [reading, setReading] = useState(false),
    [floor, setFloor] = useState(0),
    [boat, setBoat] = useState(""),
    [cycling, setCycling] = useState(false),
    [glideHeight, setGlideHeight] = useState<number | null>(null),
    [view, setView] = useState("street"),
    [navigation, setNavigation] = useState(""),
    [chapters, setChapters] = useState<Record<string, number[]>>({}),
    [profile, setProfile] = useState<ExplorerProfile>({
      name: "Neighbour",
      color: outfitColors[0],
    }),
    [paused, setPaused] = useState(false);
  const hoverRef = useRef("");
  const [tourVisits, startTour] = useState(0);
  const [caught, setCaught] = useState<CoinIsland | null>(null);
  const finishCatch = useCallback(() => setCaught(null), []);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const greet = (id: string) => {
    if (id && latest.current.room && latest.current.room.id !== id) return;
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    hoverRef.current = id;
    setHost(id);
    engine.current?.hover(id);
  };
  const leave = () => {
    if (!latest.current.room)
      dismissTimer.current = setTimeout(() => greet(""), 700);
  };
  const loadScene = !props.obscured || ready;
  useEffect(() => {
    if (!loadScene) return;
    let disposed = false;
    import("../lib/scene/engine")
      .then(({ createCity }) => {
        if (disposed || !canvas.current || !labels.current) return;
        try {
          const e = createCity(
            canvas.current,
            labels.current,
            greet,
            (id) => {
              const r =
                id === "tribe-center"
                  ? { id, name: "Tribe Center", pos: [0.5, 0], art: 0 }
                  : latest.current.rooms.find((r: any) => r.id === id);
              if (r)
                (latest.current.room
                  ? latest.current.enter
                  : latest.current.inspect)(r);
            },
            (near) => {
              setNearHost(near);
              greet(near ? latest.current.room?.id || "" : "");
            },
            () => {
              if (latest.current.room) greet(latest.current.room.id);
            },
            (index) => {
              setInside(index);
              setReading(false);
            },
            setView,
            setNavigation,
            () => setReading(true),
            setFloor,
            setBoat,
            setCycling,
            setNearbyResident,
            (person) => {
              if (person) greet("");
              setSpeaker(person);
            },
            () => latest.current.onWorldReady?.(),
            setGlideHeight,
          );
          engine.current = e;
          e.update(latest.current.rooms);

          e.focus(latest.current.room?.id || "");
          setReady(true);
        } catch (err) {
          console.error("3D world unavailable", err);
          setFallback(true);
        }
      })
      .catch(() => setFallback(true));
    return () => {
      disposed = true;
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
      engine.current?.dispose();
      engine.current = null;
    };
  }, [loadScene]);
  useEffect(() => {
    engine.current?.setObscured(!!props.obscured);
  }, [props.obscured, ready]);
  useEffect(() => {
    if (fallback) latest.current.onWorldReady?.();
  }, [fallback]);
  useEffect(() => {
    engine.current?.setArrivalLanding(props.landing);
  }, [props.landing, ready]);
  const structure = JSON.stringify(
      rooms.map((r: any) => [r.id, r.name, r.pos, r.art, r.image, r.design]),
    ),
    scores = JSON.stringify(rooms.map((r: any) => r.score ?? r.base ?? 0));
  useEffect(() => {
    engine.current?.update(rooms);
  }, [structure, scores, ready]);
  useEffect(() => {
    engine.current?.focus(room?.id || "");
    if (engine.current && room?.id && glideDestination.current === room.id) {
      glideDestination.current = "";
      engine.current.startGlide(room.id);
    }
    greet("");
    setNearHost(false);
    setInside(-1);
  }, [room?.id, ready]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.vtExplorer || "null");
      if (saved)
        setProfile({
          name:
            typeof saved.name === "string"
              ? saved.name.slice(0, 20)
              : "Neighbour",
          color: outfitColors.includes(saved.color)
            ? saved.color
            : outfitColors[0],
        });
    } catch {}
  }, []);
  useEffect(() => {
    engine.current?.outfit(profile.color);
  }, [profile.color, ready]);
  useEffect(() => {
    engine.current?.path(trail?.ids || []);
  }, [trail?.ids?.join(","), ready, structure]);
  useEffect(() => {
    engine.current?.setCutaways(cutaways);
  }, [cutaways, ready]);
  useEffect(() => {
    try {
      setChapters(JSON.parse(localStorage.vtChapters || "{}"));
    } catch {}
  }, []);
  useEffect(() => {
    if (inside < 0 || !room || room.id === "tribe-center") return;
    setChapters((old) => {
      const next = {
        ...old,
        [room.id]: Array.from(new Set([...(old[room.id] || []), inside])),
      };
      try {
        localStorage.vtChapters = JSON.stringify(next);
      } catch {}
      return next;
    });
  }, [inside, room?.id]);
  const toggleMotion = () => {
    setPaused(!paused);
    engine.current?.pause(!paused);
  };
  const surveyId = !room && browsed?.id === guideId ? guideId : "";
  const inspectedId = room ? "" : browsed?.id || "";
  useEffect(() => {
    engine.current?.survey(inspectedId, !!surveyId);
  }, [inspectedId, surveyId, ready, structure]);
  useEffect(() => {
    if (!inspectedId || fallback) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape" || document.querySelector("[role=dialog]"))
        return;
      latest.current.dismissGuide();
      canvas.current?.focus();
    }
    window.addEventListener("keydown", dismiss);
    return () => window.removeEventListener("keydown", dismiss);
  }, [inspectedId, fallback]);
  useEffect(() => {
    setOutsideChapter(0);
    if (!browsed) setGuideId("");
  }, [browsed?.id]);
  function glideTo(island: { id: string }) {
    glideDestination.current = island.id;
    enter(island);
  }
  function guideCoin(island: CoinIsland, resident = false) {
    return <GuideCoinButton island={island} owned={props.coinIds.includes(island.id)} take={() => {
      if (!props.collectCoin(island.id)) return;
      if (room?.id === island.id) engine.current?.tossCoin(island.id, coinColour(island), resident);
      setCaught(island);
    }}/>;
  }
  const handoff = caught && <CoinCatch key={"catch-" + caught.id} island={caught} sleeve={profile.color} quiet={paused} dismiss={finishCatch}/>;
  const mapGuide =
    !room &&
    (browsed ? (
      <IslandCard
        key={browsed.id}
        flat={fallback}
        island={browsed}
        coin={guideCoin(browsed)}
        ballot={props.tourAvailable && browsed.id !== hub.id && <IslandVotes island={browsed} member={props.s.user === undefined ? undefined : !!props.s.user}
          signIn={() => props.signInForRoom(browsed.id, "Story")}
          save={(id, value) => props.api("vote", {id, value})}/>}
        chapter={outsideChapter}
        setChapter={setOutsideChapter}
        guideOpen={!!surveyId}
        onGuide={(value) => {
          setGuideId(value ? browsed.id : "");
        }}
        enter={glideTo}
        open={open}
        dismiss={dismissGuide}
        browse={() => props.show("Explore")}
        cutaways={cutaways}
        rotate={(direction) => engine.current?.rotate(direction)}
        changeLayer={fallback ? undefined : () => setCutaways(!cutaways)}
      />
    ) : (
      <WaterfrontWelcome
        count={rooms.length}
        walk={fallback ? () => props.show("Explore") : () => glideTo(hub)}
        flat={fallback}
      >
        {props.tourAvailable && <IslandTour rooms={rooms} autoStart={props.arrivalTour} consumeArrival={props.consumeArrivalTour} onStart={() => {
          engine.current?.recenter();
          startTour(count => count + 1);
        }} />}
      </WaterfrontWelcome>
    ));
  const speakersIsland = speaker && rooms.find((island: any) => island.id === speaker.homeId);
  function finishConversation() {
    engine.current?.endChat();
    requestAnimationFrame(() => canvas.current?.focus({preventScroll:true}));
  }
  const walking = room && glideHeight === null;
  const passportButton = walking && !reading && !props.obscured && (
    <button className="map-phone-launch walk-passport" aria-label="Passport" onClick={()=>props.show("Passport")}><BookOpen size={17}/>Passport</button>
  );
  if (fallback)
    return (
      <>
        <FlatWorld {...props} tourVisits={tourVisits}/>
        {passportButton}
        {mapGuide}
        {handoff}
      </>
    );
  return (
    <>
      <div className="land" />
      {mapGuide}
      {handoff}
      <canvas
        ref={canvas}
        onPointerLeave={leave}
        className={"world-canvas" + (room ? " island-view" : "")}
        data-map-layer={cutaways ? "company-studios" : "waterfront-streets"}
        data-live={ready}
        tabIndex={0}
        aria-label={
          glideHeight !== null
            ? "Paragliding. Use A and D to steer, W to descend faster, S to brake, or Escape to land now."
            : room
            ? "Walk with WASD. Drag or use arrow keys to look around. Press E near a neighbour to talk about their island. Pinch or scroll to zoom."
            : "Interactive 3D world. Drag to pan, scroll or pinch to zoom. Arrow keys to move."
        }
      />
      {!ready && (
        <div className="world-loading">
          <span className="brand-mark" />
          <b>Opening the waterfront…</b>
        </div>
      )}
      <div
        ref={labels}
        className={"world-people" + (room ? " island-view" : "")}
        onTouchStart={(event) => {
          const button = (event.target as Element).closest<HTMLButtonElement>("button");
          const touch = event.touches[0];
          labelTap.current = !room && button && event.touches.length === 1
            ? {button, x: touch.clientX, y: touch.clientY}
            : null;
        }}
        onTouchMove={(event) => {
          const tap = labelTap.current, touch = event.touches[0];
          if (tap && (event.touches.length !== 1 || Math.hypot(touch.clientX - tap.x, touch.clientY - tap.y) > 8)) {
            labelTap.current = null;
          }
        }}
        onTouchCancel={() => { labelTap.current = null; }}
        onTouchEnd={(event) => {
          const tap = labelTap.current;
          labelTap.current = null;
          if (!tap || event.touches.length || !event.cancelable) return;
          // A projected label can move before the browser dispatches its delayed click.
          event.preventDefault();
          const touch = event.changedTouches[0];
          if (tap.button.isConnected && Math.hypot(touch.clientX - tap.x, touch.clientY - tap.y) <= 8) {
            tap.button.click();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            greet("");
            canvas.current?.focus();
          }
        }}
      >
        {room && nearbyResident && !speaker && inside < 0 && (
          <div className="resident-pin"><button aria-label={"Speak to " + nearbyResident.name} onClick={() => engine.current?.talkToNeighbour()}>
            <MessageCircle size={13} aria-hidden="true" />{nearbyResident.name}
          </button></div>
        )}
        {!room && (
          <div className="center-anchor">
            <i className="map-lead" aria-hidden="true" />
            <button data-tour-stop="tribe-center" onClick={() => inspect(hub)}>Tribe Center</button>
          </div>
        )}
        {!room &&
          !browsed &&
          props.plots.map((p: [number, number]) => (
            <div
              className="open-plot-anchor"
              key={String(p)}
              data-plot={String(p)}
            >
              <button
                className="open-plot"
                aria-label={"Build your brand on plot " + p.join(", ")}
                title={"Build an island · Plot " + String(p)}
                onClick={() => props.buildPlot(p)}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>
          ))}
        {surveyId &&
          islandPlots(browsed.design).map(({slot:i, key}) => (
            <div
              key={key}
              className="building-pin survey-pin"
              style={
                {
                  "--island-color":
                    browsed.design?.color ?? islandTheme(browsed.art).primary,
                } as React.CSSProperties
              }
              data-survey={i}
            >
              <i className="map-lead" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={outsideChapter === i}
                onClick={() => setOutsideChapter(i)}
              >
                {buildingName(browsed, i)}
              </button>
            </div>
          ))}
        {room &&
          room.id !== "tribe-center" &&
          islandPlots(room.design).map(({slot:i, key}) => (
            <div className="building-pin" data-building={i} key={key}>
              <button
                onClick={() => engine.current?.visitBuilding(i)}
                aria-label={"Enter " + buildingName(room, i)}
              >
                {String(i + 1).padStart(2, "0")} · {buildingName(room, i)}
              </button>
            </div>
          ))}
        {room && (
          <div className="explorer-pin">
            <span>{profile.name || "Neighbour"} · you</span>
          </div>
        )}
        {rooms.map((r: any) => (
          <div
            className={
              "person-anchor " +
              (r.id === room?.id ? "current-host " : "") +
              (host === r.id ? "speaking" : "")
            }
            onPointerLeave={leave}
            onPointerEnter={() => {
              if (dismissTimer.current) clearTimeout(dismissTimer.current);
            }}
            data-active={browsed?.id === r.id || undefined}
            style={
              {
                "--island-color": r.design?.color ?? islandTheme(r.art).primary,
                "--island-light": islandTheme(r.art).accent,
              } as React.CSSProperties
            }
            data-id={r.id}
            key={r.id}
          >
            {!room && <i className="map-lead" aria-hidden="true" />}
            {room && (
              <button
                className="person-hit"
                aria-label={"Meet the host of " + r.name}
                aria-expanded={host === r.id}
                onPointerEnter={() => {
                  if (!room || room.id === r.id) greet(r.id);
                }}
                onFocus={() => greet(r.id)}
                onClick={() => {
                  greet(r.id);
                  if (!room) inspect(r);
                  else if (room.id !== r.id) enter(r);
                }}
              >
                <span className="hello-tag">
                  <Hand size={12} /> Hey!
                </span>
              </button>
            )}
            <button
              className="island-name"
              data-tour-stop={r.id}
              aria-label={r.name}
              aria-description={r.country || "Country unconfirmed"}
              onClick={() => {
                greet(r.id);
                if (!room) inspect(r);
                else if (room.id !== r.id) enter(r);
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch" && (!room || room.id === r.id)) greet(r.id);
              }}
            >
              <CountryFrame country={r.country} />
              <span className="country-nameplate">{r.name}<CompanyCountry room={r} /></span>
            </button>
            {room && host === r.id && inside < 0 && (
              <div
                className="host-card"
                role="region"
                aria-label={r.name + " island guide"}
              >
                <div className="host-eyebrow">
                  <span className="host-dot" /> YOUR ISLAND GUIDE
                  <button
                    aria-label="Dismiss island guide"
                    onClick={() => greet("")}
                  >
                    <X size={13} />
                  </button>
                </div>
                <h3>{r.name}</h3>
                <p><DialogueLine key={r.story} text={`Hey, what are you looking for? Welcome to ${r.name}. ${r.story || ""}`}/></p>
                <div className="host-options">
                  {[
                    ["Story", BookOpen, "Meet the maker"],
                    ["Featured work", Images, "Show me the work"],
                    ["Updates", Radio, "What’s new?"],
                  ].map(([tab, Icon, label]: any) => (
                    <button key={tab} onClick={() => open(r, tab)}>
                      <Icon size={15} />
                      {label}
                      <ArrowRight size={14} />
                    </button>
                  ))}
                </div>
                {guideCoin(r)}
              </div>
            )}
          </div>
        ))}
      </div>
      {room && glideHeight !== null && (
        <GlideControls island={room.name} height={glideHeight}
          steer={direction => engine.current?.move(direction, 0)}
          land={() => engine.current?.landGlider()}
        />
      )}
      {passportButton}
      {walking && room.id === "tribe-center" && nearHost && host === room.id && !speaker && !props.obscured &&
        <section className="plaza-coin-guide" aria-label="Tribe Center island guide">
          <strong>Tribe Center guide</strong>
          <p><DialogueLine text="Welcome to Tribe Center! The bridges lead to our neighbours. Take a coin for your passport before you head out."/></p>
          {guideCoin(hub)}
        </section>}
      {walking && speaker && speakersIsland && !props.obscured && (
        <NeighbourChat key={speaker.id} person={speaker} room={speakersIsland} close={finishConversation}
          coin={speakersIsland.id === room.id ? guideCoin(speakersIsland, true) : undefined}/>
      )}
      {walking && ready && engine.current && (
        <MapPhone city={engine.current} rooms={rooms} blocked={!!props.obscured||reading||!!speaker}/>
      )}
      {walking && (
        <DistrictUI
          room={room}
          rooms={rooms}
          inside={inside}
          floor={floor}
          rideLift={(level: number) => engine.current?.rideLift(level)}
          reading={reading}
          read={setReading}
          visited={chapters[room.id] || []}
          jetty={
            boat === "Step ashore" ||
            boat === "Sailing" ||
            !engine.current?.hasJetty(room.id)
              ? undefined
              : () => engine.current?.walkToJetty()
          }
          visit={(i: number) => engine.current?.visitBuilding(i)}
          leave={() => engine.current?.leaveBuilding()}
          travel={(id: string) => engine.current?.travel(id)}
          open={open}
          saved={props.saved}
          save={props.toggleSave}
          toast={toast}
          navigation={navigation}
          cancel={() => engine.current?.cancelWalk()}
        />
      )}
      {walking && (
        <Explorer
          boat={boat}
          cycling={cycling}
          cycle={inside < 0 ? () => engine.current?.toggleBicycle() : undefined}
          useBoat={() => engine.current?.useBoat()}
          jump={() => engine.current?.jump()}
          profile={profile}
          change={(p) => {
            setProfile(p);
            try {
              localStorage.vtExplorer = JSON.stringify(p);
            } catch {}
          }}
          move={(x, y) => engine.current?.move(x, y)}
          near={!speaker && (nearHost || !!nearbyResident)}
          neighbourName={nearbyResident?.name}
          talk={() => {
            if (nearbyResident && engine.current?.talkToNeighbour()) return;
            greet(room.id);
          }}
        />
      )}
      {walking ? (
        <div className="focusbar">
          <button
            onClick={() => {
              greet("");
              home();
            }}
          >
            <ArrowLeft />
            Map
          </button>
          <button
            className="primary"
            onClick={() => (room.id === "tribe-center" ? home() : open(room))}
          >
            {room.id === "tribe-center"
              ? "Discover the islands"
              : "Read the portfolio"}
            <ArrowRight />
          </button>
        </div>
      ) : null}
      {walking && inside < 0 && boat !== "Sailing" && boat !== "Step ashore" && (
        <div className="island-view-tools">
          <button
            aria-label="Rotate island left"
            onClick={() => engine.current?.rotate(-1)}
          >
            <RotateCcw size={17} />
          </button>
          <span>
            {view === "street" ? "STREET VIEW" : "ISLAND VIEW"}
            <small>Drag to look · WASD to walk</small>
          </span>
          <button
            aria-label="Rotate island right"
            onClick={() => engine.current?.rotate(1)}
          >
            <RotateCw size={17} />
          </button>
          <button
            className="view-switch"
            onClick={() =>
              engine.current?.setView(view === "street" ? "island" : "street")
            }
          >
            {view === "street" ? "Bird’s-eye view" : "Street view"}
          </button>
          <button
            className="reset-view"
            onClick={() => engine.current?.resetAngle()}
          >
            Reset view
          </button>
        </div>
      )}
      <aside>
        <button
          aria-label={
            paused ? "Resume world animation" : "Pause world animation"
          }
          onClick={toggleMotion}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <MapSnapshot capture={()=>engine.current?.snapshot()} filename="vibe-tribe-3d-city.png" toast={toast}/>
        <button
          aria-label="Recenter"
          onClick={() => {
            home();
            engine.current?.recenter();
          }}
        >
          <LocateFixed />
        </button>
        <button aria-label="Zoom in" onClick={() => engine.current?.zoom(1.25)}>
          <Plus />
        </button>
        <button aria-label="Zoom out" onClick={() => engine.current?.zoom(0.8)}>
          <Minus />
        </button>
      </aside>
    </>
  );
}
