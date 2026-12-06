"use client";
import { CompanyCountry, CountryFrame } from "./company-country";
import { Passport } from "./passport";
import { usePassportRecord } from "./passport-record";
import CloudFlight from "./cloud-flight";
import { TitleScreen } from "./title-screen";
import { useCallback, useEffect, useState, useRef } from "react";
import {
  Sprout,
  Search,
  Plus,
  Compass,
  Route,
  BookOpen,
  Bookmark,
  UserRound,
  Shuffle,
  X,
  ArrowRight,
  Users,
} from "lucide-react";
import { rehearsal } from "../lib/rehearsal";
import { FieldGuide } from "./field-guide";
import { Diamond, Map as MapIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { motion, MotionConfig } from "framer-motion";
import { interests, seedRooms, edges, plaza, type Point } from "../lib/world";
import { islandTheme } from "../lib/island-theme";
import World from "./world";
import { IslandPortrait } from "./arrival";
import { Portfolio, Library } from "./portfolio";
import { Studio, Account, Community } from "./studio";
const start = {
  rooms: seedRooms(),
  user: undefined,
  events: [],
  drafts: [],
  people: [],
};
export default function City({
  titleOnArrival,
  initialPanel,
}: {
  titleOnArrival: boolean;
  initialPanel: string;
}) {
  const [arrival, setArrival] = useState<"title" | "flight" | "map">(titleOnArrival ? "title" : "map");
  const title = arrival === "title";
  const mapMain = useRef<HTMLElement>(null);
  const focusMap = useRef(false);
  const returnPortfolio = useRef<{id:string,tab:string} | null>(null)
  function signInForRoom(id:string, tab:string) {
    returnPortfolio.current={id,tab}
    show("Account")
  }
  function afterPortfolioSignIn() {
    const target=returnPortfolio.current
    if(!target) return false
    returnPortfolio.current=null
    const r=rooms.find((item:any)=>item.id===target.id)
    if (!r) return false
    if (location.pathname!=="/p/"+encodeURIComponent(r.id)) open(r,target.tab)
    else {setPortfolioId(r.id); setPortfolioTab(target.tab); show("Portfolio")}
    return true
  }
  const [arrivalTour, setArrivalTour] = useState(false);
  const [worldReady, setWorldReady] = useState(false);
  const [landing, setLanding] = useState<{start: number; duration: number} | null>(null);
  const mapReady = useCallback(() => setWorldReady(true), []);
  const land = useCallback((duration: number) => setLanding({start: performance.now(), duration}), []);
  const finishFlight = useCallback(() => {
    focusMap.current = true;
    setLanding(null);
    setArrival("map");
  }, []);
  useEffect(() => {
    if (arrival === "map" && focusMap.current) {
      focusMap.current = false;
      mapMain.current?.focus({ preventScroll: true });
    }
  }, [arrival]);
  function startFlight() {
    try { setArrivalTour(localStorage.getItem("vtOverheadTour") !== "seen"); }
    catch { setArrivalTour(true); }
    setArrival("flight");
  }
  const [s, set] = useState<any>(start),
    [panel, show] = useState(initialPanel),
    [portfolioTab, setPortfolioTab] = useState("Story"),
    [selected, pick] = useState(""),
    [query, search] = useState(""),
    [country, filter] = useState(""),
    [notice, say] = useState(""),
    [trail, follow] = useState<any>(null),
    [saved, save] = useState<string[]>([]),
    [demo, setDemo] = useState(false),
    [browsedId, browse] = useState(""),
    [portfolioId, setPortfolioId] = useState(""),
    [completed, setCompleted] = useState(0);
  const {record:passport,collect,collectCoin}=usePassportRecord();
  const stamps=passport.stamps;
  const timer = useRef<any>(null),
    requestId = useRef(0);
  const lastSnapshot = useRef({ version: -1, request: 0 });
  const [plotQuery, setPlotQuery] = useState("");
  const plots = edges([...plaza, ...s.rooms.map((r: any) => r.pos)]);
  const requestedPlot = plots.find((p) => String(p) === plotQuery);
  function buildPlot(p: Point) {
    setPlotQuery(String(p));
    show("Studio");
    history.pushState(
      { ...history.state },
      "",
      "/studio?plot=" + encodeURIComponent(String(p)),
    );
  }
  const rooms = s.rooms,
    room =
      selected === "tribe-center"
        ? {
            id: "tribe-center",
            name: "Tribe Center",
            pos: [0.5, 0],
            art: 0,
            story: "The meeting place for every neighbour.",
          }
        : rooms.find((r: any) => r.id === selected);
  const hub = {
    id: "tribe-center",
    name: "Tribe Center",
    art: 0,
    pos: [0.5, 0],
  };
  const browsed =
    browsedId === hub.id ? hub : rooms.find((r: any) => r.id === browsedId);
  const portfolio = rooms.find((r: any) => r.id === portfolioId);
  useEffect(()=>{
    if(room?.id) collect(room.id);
    if((panel==="Portfolio" || panel==="Embed") && portfolio) collect(portfolio.id,true);
    if(browsedId==="tribe-center" && !title) collect("tribe-center",true);
  },[room?.id,panel,portfolio?.id,browsedId,title,collect]);
  function inspect(r: any) {
    if (!r) return;
    pick("");
    browse(r.id);
    show("");
    history.replaceState(
      { ...history.state, vtWalk: "", vtBrowse: r.id },
      "",
      "/",
    );
  }
  function dismissGuide() {
    browse("");
    history.replaceState({ ...history.state, vtBrowse: "" }, "", "/");
  }
  function toast(t: string) {
    say(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => say(""), 3700);
  }
  function enter(r: any) {
    if (!r) return;
    browse("");
    pick(r.id);
    show("");
    history.replaceState(
      { ...history.state, vtWalk: r.id, vtBrowse: "" },
      "",
      "/",
    );
  }
  function home() {
    browse("");
    pick("");
    show("");
    setPlotQuery("");
    history.replaceState(null, "", "/");
  }
  function open(r: any, tab = "Story") {
    setPortfolioTab(tab);
    setPortfolioId(r.id);
    if (!selected) browse(r.id);
    show("Portfolio");
    history.pushState(
      { ...history.state, vtWalk: selected, vtBrowse: selected ? "" : r.id },
      "",
      "/p/" + encodeURIComponent(r.id),
    );
  }
  function close() {
    returnPortfolio.current=null
    show("");
    history.replaceState(
      { ...history.state, vtWalk: selected, vtBrowse: browsedId },
      "",
      "/",
    );
  }
  function toggleSave(id: string) {
    const a = saved.includes(id)
      ? saved.filter((x) => x !== id)
      : [...saved, id];
    save(a);
    localStorage.vtSaved = JSON.stringify(a);
  }
  async function api(action = "", data: any = {}) {
    if (document.cookie.includes("vt_demo=1")) {
      try {
        const result = rehearsal(action, data);
        set(result.state);
        return result.value;
      } catch (e) {
        toast((e as Error).message);
        throw e;
      }
    }
    const id = ++requestId.current;
    const res = await fetch("/api/v1/city", {
      method: action ? "POST" : "GET",
      headers: { "Content-Type": "application/json" },
      body: action ? JSON.stringify({ action, ...data }) : undefined,
      cache: "no-store",
    });
    if (!res.headers.get("content-type")?.includes("json"))
      throw Error("Service unavailable");
    const result = await res.json();
    if (!res.ok) {
      toast(result.error || "Request failed");
      throw Error(result.error);
    }
    const previous = lastSnapshot.current;
    const version = result.state.version;
    if (!document.cookie.includes("vt_demo=1") && (
      version > previous.version || (version === previous.version && id > previous.request)
    )) {
      lastSnapshot.current = { version, request: id };
      set(result.state);
    }
    return result.value;
  }
  function switchMode() {
    document.cookie =
      "vt_demo=" + (demo ? "0" : "1") + "; Path=/; SameSite=Lax";
    setDemo(!demo);
    follow(null);
    home();
    api(demo ? "" : "rehearse").catch(() => toast("Live city is unavailable."));
  }
  useEffect(() => {
    setCompleted(Number(localStorage.vtCompleted || 0));
    save(JSON.parse(localStorage.vtSaved || "[]"));
    const rehearsal = document.cookie.includes("vt_demo=1");
    setDemo(rehearsal);
    api(rehearsal ? "rehearse" : "").catch(() =>
      toast("Connecting to the city…"),
    );
    const interval = setInterval(() => {
      if (!document.hidden) api().catch(() => {});
    }, 3500);
    function sync(restoreCamera = false) {
      const [, p, id] = location.pathname.split("/");
      setPlotQuery(
        p === "studio"
          ? new URLSearchParams(location.search).get("plot") || ""
          : "",
      );
      const walking = restoreCamera ? history.state?.vtWalk || "" : "";
      pick(walking);
      if (["p", "embed"].includes(p)) {
        const target = decodeURIComponent(id || "");
        setPortfolioId(target);
        setPortfolioTab("Story");
        browse(walking ? "" : target);
        show(p === "p" ? "Portfolio" : "Embed");
      } else {
        browse(restoreCamera ? history.state?.vtBrowse || "" : "");
        show(
          (
            {
              collection: "Collection",
              authorize: "Authorize",
              studio: "Studio",
              account: "Account",
            } as any
          )[p] || "",
        );
      }
    }
    function key(e: KeyboardEvent) {
      if (mapMain.current?.inert) return;
      if ((e.target as HTMLElement).matches("input,textarea,select")) return;
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        const next = !document.cookie.includes("vt_demo=1");
        document.cookie =
          "vt_demo=" + (next ? "1" : "0") + "; Path=/; SameSite=Lax";
        setDemo(next);
        follow(null);
        home();
        api(next ? "rehearse" : "").catch(() =>
          toast("Live city is unavailable."),
        );
      }
      if (e.key === "/" && !document.querySelector("[role=dialog]")) {
        e.preventDefault();
        show("Explore");
      }
    }
    const restore = () => sync(true);
    history.replaceState({ ...history.state, vtWalk: "", vtBrowse: "" }, "");
    sync();
    window.addEventListener("popstate", restore);
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(interval);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("keydown", key);
    };
  }, []);
  async function begin(topic: string, ids?: string[], live?: any) {
    const value = ids
      ? { ids, reasons: ids.map(id => rooms.find((r:any)=>r.id===id)?.name ?? topic) }
      : await api("trail", { topic });
    if (!value.ids.length) return toast("The first studios are still growing.");
    const index = live?.live ? live.index : 0
    follow({ ...value, topic, index, liveId:live?.id, leader:live?.user, origin:live?.room });
    inspect(rooms.find((r: any) => r.id === value.ids[index]));
  }
  const liveTour = trail?.liveId && s.events.find((e:any)=>e.id===trail.liveId)
  useEffect(()=>{
    if(!trail?.liveId || !liveTour) return
    if(!liveTour.live) {follow(null);show("Passport");return}
    if(liveTour.index!==trail.index) {
      follow({...trail,index:liveTour.index})
      inspect(rooms.find((r:any)=>r.id===trail.ids[liveTour.index]))
    }
  },[trail?.liveId,liveTour?.live,liveTour?.index])
  async function advanceLiveTour() {
    try {await api("social",{kind:"tour-step",room:trail.origin,parent:trail.liveId,index:trail.index})}
    catch {}
  }
  useEffect(() => {
    if (!s.user) return;
    const tick = () => {
      if (!document.hidden) api("presence").catch(() => {});
    };
    tick();
    const id = setInterval(tick, 45000);
    return () => clearInterval(id);
  }, [s.user?.id]);
  const context = {
    plots,
    buildPlot,
    requestedPlot,
    plotQuery,
    browsed,
    inspect,
    dismissGuide,
    hub,
    s,
    api,
    show,
    close,
    room,
    enter,
    open,
    toast,
    saved,
    toggleSave,
    portfolioTab,
    stamps,
    demo,
    switchMode,
    home,
    begin,
    signInForRoom,
    trail,
  };
  const names = ["Explore", "Trails", "Passport", "Saved", "Community"],
    icons = [Compass, Route, BookOpen, Bookmark, Users];
  return (
    <MotionConfig reducedMotion="user">
      {title && <TitleScreen start={startFlight} />}
      {arrival === "flight" && <CloudFlight worldReady={worldReady} land={land} finish={finishFlight} />}
      <main ref={mapMain} inert={arrival !== "map"} tabIndex={-1}
        className={
          "world" + (arrival === "flight" ? " arrival-flight" : "") +
          (!room ? " waterfront-overview" : "")
        }
      >
        <World
          {...context}
          coinIds={passport.coins}
          collectCoin={collectCoin}
          rooms={rooms}
          landing={landing}
          tourAvailable={arrival === "map" && !panel && worldReady}
          arrivalTour={arrivalTour}
          consumeArrivalTour={() => setArrivalTour(false)}
          onWorldReady={mapReady}
          obscured={(title && worldReady) || ["Studio", "Demo review", "Account", "Authorize", "Portfolio", "Embed"].includes(panel)}
        />
            <header>
              <div className="world-id">
                <button
                  className="brand"
                  onClick={() => {
                    if (titleOnArrival && !room && !browsed && !trail && !panel) setArrival("title");
                    else home();
                  }}
                  aria-label="Vibe Tribe home"
                >
                  <span className="brand-mark" aria-hidden="true" />
                  <span className="brand-type">
                    {room ? "Vibe Tribe" : "World map"}
                    <small>{room ? "Sky atlas" : "Vibe Tribe"}</small>
                  </span>
                </button>
                <span className="map-tag">
                  <MapIcon />
                  World map
                </span>
                <span className="room-count">
                  <i />
                  {rooms.length} islands
                </span>
              </div>
              <button
                className="search"
                aria-label="Search rooms"
                onClick={() => show("Explore")}
              >
                <Search />
                <span>Search the city</span>
                <kbd>/</kbd>
              </button>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() => {
                    setPlotQuery("");
                    show("Studio");
                  }}
                >
                  <Plus />
                  Open a room
                </button>
                <button
                  className="avatar"
                  aria-label="Account"
                  onClick={() => {
                    history.pushState({ ...history.state }, "", "/account");
                    show("Account");
                  }}
                >
                  {s.user ? s.user.name.slice(0, 1) : <UserRound />}
                  <span className="account-caption">Account</span>
                </button>
              </div>
            </header>
            {demo && (
              <button className="demo" onClick={switchMode}>
                Rehearsal world · Exit
              </button>
            )}
            {!room && !trail && (
              <FieldGuide
                visited={stamps.length}
                saved={saved.length}
                completed={completed}
                onExplore={() => show("Explore")}
                onSaved={() => show(saved.length ? "Saved" : "Explore")}
                onTrails={() => show("Trails")}
              />
            )}
            {!room && (
              <nav>
                {names.map((n, i) => {
                  const Icon = icons[i];
                  return (
                    <button key={n} onClick={() => show(n)}>
                      <Icon />
                      {n}
                    </button>
                  );
                })}
              </nav>
            )}
            {trail && (
              <div className="trailbar">
                <button
                  aria-label="Leave trail"
                  onClick={async () => {
                    if(trail.liveId && trail.leader===s.user?.id) {
                      try {await api("social",{kind:"tour-end",room:trail.origin,parent:trail.liveId})}
                      catch {return}
                    }
                    follow(null);
                    home();
                  }}
                >
                  <X />
                </button>
                <div>
                  <b>
                    {trail.index + 1}/{trail.ids.length} · {trail.topic}
                  </b>
                  <small>{trail.reasons[trail.index]}</small>
                </div>
                <button
                  disabled={!!trail.liveId && trail.leader!==s.user?.id}
                  onClick={() => {
                    if(trail.liveId) {void advanceLiveTour();return}
                    const index = trail.index + 1;
                    if (index >= trail.ids.length) {
                      if (
                        trail.ids.every((id: string) => stamps.includes(id))
                      ) {
                        setCompleted(completed + 1);
                        localStorage.vtCompleted = String(completed + 1);
                      }
                      follow(null);
                      show("Passport");
                    } else {
                      follow({ ...trail, index });
                      inspect(
                        rooms.find((r: any) => r.id === trail.ids[index]),
                      );
                    }
                  }}
                >
                  {trail.liveId && trail.leader!==s.user?.id ? "Following leader" : trail.index + 1 === trail.ids.length ? "Finish" : "Next"}
                  <ArrowRight />
                </button>
              </div>
            )}
            <Dialog.Root
              open={!!panel}
              onOpenChange={(v) => {
                if (!v) close();
              }}
            >
              <Dialog.Portal>
                <Dialog.Overlay className={panel==="Passport"?"shade passport-shade":"shade"} />
                <Dialog.Content
                  aria-describedby={undefined}
                  className={
                    (panel==="Passport"?"sheet passport-sheet ":"sheet ") +
                    (["Portfolio", "Studio", "Demo review", "Embed"].includes(panel)
                      ? "wide"
                      : "")
                  }
                >
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {panel!=="Passport" && <div className="sheethead">
                      <Dialog.Title>
                        {panel === "Portfolio" ? "Public portfolio" : panel}
                      </Dialog.Title>
                      <Dialog.Close aria-label="Close">
                        <X />
                      </Dialog.Close>
                    </div>}
                    {panel === "Explore" && (
                      <>
                        <input
                          autoFocus
                          placeholder="Search names, skills or industries"
                          value={query}
                          onChange={(e) => search(e.target.value)}
                        />
                        <div className="row">
                          <select
                            aria-label="Country"
                            value={country}
                            onChange={(e) => filter(e.target.value)}
                          >
                            <option value="">All countries</option>
                            {Array.from(
                              new Set<string>(
                                rooms
                                  .map((r: any) => r.country)
                                  .filter(Boolean),
                              ),
                            ).map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                          <button
                            onClick={() =>
                              rooms.length &&
                              inspect(
                                rooms[Math.floor(Math.random() * rooms.length)],
                              )
                            }
                          >
                            <Shuffle />
                            Surprise me
                          </button>
                        </div>
                        {[...rooms]
                          .reverse()
                          .filter(
                            (r) =>
                              (!country || country === r.country) &&
                              [r.name, r.category, r.story, r.founder]
                                .join(" ")
                                .toLowerCase()
                                .includes(query.toLowerCase()),
                          )
                          .map((r) => (
                            <button
                              className="item island-result"
                              style={
                                {
                                  "--island-color":
                                    r.design?.color ??
                                    islandTheme(r.art).primary,
                                } as React.CSSProperties
                              }
                              key={r.id}
                              onClick={() => inspect(r)}
                            >
                              <CountryFrame country={r.country} />
                              <IslandPortrait island={r} />
                              <span>
                                {r.name}
                                <small>
                                  {r.category} · <CompanyCountry room={r} />{" "}
                                  {Date.now() - r.published < 86400000
                                    ? "· New arrival"
                                    : ""}
                                </small>
                              </span>
                              <ArrowRight />
                            </button>
                          ))}
                        <button onClick={() => show("Community")}>
                          <Users />
                          Community
                        </button>
                      </>
                    )}
                    {panel === "Trails" && (
                      <>
                        <h2>Neighbour Trails</h2>
                        <p>
                          Pick an interest. Follow the golden path and open each
                          portfolio to collect a stamp.
                        </p>
                        {Object.keys(interests).map((t) => (
                          <button
                            key={t}
                            className="item"
                            onClick={() => begin(t)}
                          >
                            <Route />
                            {t}
                            <ArrowRight />
                          </button>
                        ))}
                      </>
                    )}
                    {["Portfolio", "Embed"].includes(panel) &&
                      (portfolio ? (
                        <Portfolio
                          key={portfolio.id}
                          {...context}
                          room={portfolio}
                        />
                      ) : (
                        <p>This room is unavailable.</p>
                      ))}
                    {(panel === "Studio" || (panel === "Demo review" && demo)) && (
                      <Studio {...context} admin={panel === "Demo review"} />
                    )}
                    {["Account", "Authorize"].includes(panel) && (
                      <Account {...context} afterSignIn={afterPortfolioSignIn} chooseRole={panel === "Account"} authorize={panel === "Authorize"} />
                    )}
                    {panel==="Passport" && <Passport rooms={rooms} hub={hub} record={passport} userName={s.user?.name} visit={enter} meetGuide={inspect}
                      read={r=>r.id===hub.id?inspect(r):open(r)} tour={ids=>begin("Garden tour",ids)} toast={toast}/>}
                    {["Saved", "Collection"].includes(panel) && (
                      <Library {...context} panel={panel} />
                    )}
                    {panel === "Community" && <Community {...context} />}
                  </motion.div>
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            {notice && <output>{notice}</output>}
      </main>
    </MotionConfig>
  );
}
