import { CompanyCountry } from "./company-country";
import { IslandPortrait } from "./arrival";
import { islandTheme } from "../lib/island-theme";
import { useState } from "react";
import { RoomShare } from "./room-share";
import { RoomBoard } from "./room-board";
import {
  BookOpen,
  Megaphone,
  MessagesSquare,
  HandCoins,
  Bookmark,
  Share2,
  Link,
  ArrowRight,
  ArrowLeft,
  Play,
  X,
  Globe,
  Images,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { IslandVotes } from "./island-votes";
import { profileFor, type FeaturedWork } from "../lib/portfolios";
import { art } from "./world";
const sections = [
  { name: "Story", detail: "About the maker", icon: BookOpen },
  { name: "Featured work", detail: "Projects & previews", icon: Images },
  { name: "Updates", detail: "Launches & reposts", icon: Megaphone },
  {
    name: "Community",
    detail: "Polls, tours & guestbook",
    icon: MessagesSquare,
  },
  { name: "Support", detail: "Coins, goals & supporters", icon: HandCoins },
];
export function Portfolio({
  room: r,
  s,
  api,
  toast,
  show,
  saved,
  begin,
  signInForRoom,
  demo,
  toggleSave,
  portfolioTab = "Story",
}: any) {
  const p = profileFor(r),
    [sharing, setSharing] = useState(false),
    [photo, setPhoto] = useState(0),
    [playing, play] = useState(false);
  const url = location.origin + "/p/" + encodeURIComponent(r.id);
  const workList =
    p?.work ||
    r.work?.map((w: any) => ({
      ...w,
      kind: "Featured project",
      description: w.description || r.story,
      detail: w.description || r.story,
      image: art(r),
    })) ||
    [];
  const query = new URLSearchParams(location.search);
  const initialWork = query.get("work");
  const [work, inspect] = useState<FeaturedWork | null>(
    () =>
      workList.find((w: FeaturedWork) =>
        query.has("source")
          ? w.url === query.get("source") && w.name === initialWork
          : w.name === initialWork,
      ) ?? null,
  );
  const [tab, select] = useState(
    work && portfolioTab === "Story" ? "Featured work" : portfolioTab,
  );
  function change(section: string) {
    select(section);
    setSharing(false);
    inspect(null);
    play(false);
  }
  const board = {
    s,
    room: r,
    api,
    show: (panel: string) =>
      panel === "Account" ? signInForRoom(r.id, tab) : show(panel),
    begin,
    toast,
  };
  const ballot = <IslandVotes island={r} member={s.user === undefined ? undefined : !!s.user} signIn={() => signInForRoom(r.id, tab)}
    save={(id, value) => api("vote", {id, value})}/>;
  const localOnly = demo && r.owner !== "seed";
  const image = p?.gallery[photo] || art(r);
  return (
    <article
      className="portfolio"
      style={
        {
          "--studio-color": r.design?.color ?? islandTheme(r.art).primary,
        } as React.CSSProperties
      }
    >
      <div className="portfolio-intro">
        <div>
          <span className="portfolio-eyebrow">{p?.eyebrow || r.category}</span>
          <h1>{r.name}</h1>
          <p>{p?.introduction || r.story}</p>
          <div className="portfolio-meta">
            <span>
              <i />
              {r.category}
            </span>
            <CompanyCountry room={r} source />
            <span>Made by {p?.founder || r.founder || r.name}</span>
          </div>
        </div>
        <img
          className="portfolio-stamp"
          src={p?.gallery?.[0] || art(r)}
          alt={r.name + " preview"}
        />
      </div>
      <div className="portfolio-toolbar">
        <div
          className="portfolio-tabs"
          role="tablist"
          aria-label="Portfolio sections"
        >
          {sections.map(({ name, detail, icon: Icon }, i) => (
            <button
              key={name}
              role="tab"
              aria-label={name}
              aria-selected={tab === name}
              id={"portfolio-tab-" + i}
              aria-controls="portfolio-content"
              tabIndex={tab === name ? 0 : -1}
              onKeyDown={(e) => {
                const next =
                  e.key === "ArrowRight"
                    ? (i + 1) % sections.length
                    : e.key === "ArrowLeft"
                      ? (i + sections.length - 1) % sections.length
                      : e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? sections.length - 1
                          : -1;
                if (next < 0) return;
                e.preventDefault();
                change(sections[next].name);
                document.getElementById("portfolio-tab-" + next)?.focus();
              }}
              onClick={() => change(name)}
            >
              <Icon aria-hidden="true" size={18} />
              <strong>
                {name === "Featured work" ? (
                  <>
                    <span className="work-long">Featured </span>Work
                  </>
                ) : (
                  name
                )}
              </strong>
              <small>{detail}</small>
            </button>
          ))}
        </div>
        <div className="portfolio-tools" aria-label="Portfolio actions">
          <button
            aria-label={saved.includes(r.id) ? "Unsave room" : "Save room"}
            aria-pressed={saved.includes(r.id)}
            onClick={() => toggleSave(r.id)}
          >
            <Bookmark size={16} />
            {saved.includes(r.id) ? "Saved" : "Save"}
          </button>
          <button
            aria-label="Copy portfolio link"
            disabled={localOnly}
            title={localOnly ? "Rehearsal-only room" : "Copy portfolio link"}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                toast("Portfolio link copied");
              } catch {
                setSharing(true);
              }
            }}
          >
            <Link size={16} />
            Copy link
          </button>
          <button
            aria-label="Share portfolio"
            disabled={localOnly}
            title={
              localOnly
                ? "Publish in the live city to share this room"
                : "Share this room"
            }
            aria-expanded={sharing}
            onClick={() => setSharing(!sharing)}
          >
            <Share2 size={16} />
            Share, QR & embed
          </button>
        </div>
      </div>
      {sharing && (
        <RoomShare
          demo={demo}
          room={r}
          work={workList}
          initialProject={
            work
              ? workList.find(
                  (w: FeaturedWork) =>
                    w.name === work.name && w.url === work.url,
                )
              : undefined
          }
          toast={toast}
        />
      )}
      <section
        id="portfolio-content"
        role="tabpanel"
        aria-labelledby={
          "portfolio-tab-" +
          sections.findIndex((section) => section.name === tab)
        }
        className="portfolio-content"
        key={tab}
      >
        {tab === "Story" && (
          <>
            {ballot}
            <div className="portfolio-story">
              <div className="portfolio-visual">
                <div className="browser-frame">
                  <div className="browser-bar">
                    <span>● ● ●</span>
                    <small>
                      {p
                        ? "CAPTURED FROM THE MAKER’S WEBSITE"
                        : "STUDIO PREVIEW"}
                    </small>
                    <Globe size={13} />
                  </div>
                  <img
                    src={image}
                    alt={r.name + " website preview " + (photo + 1)}
                  />
                </div>
                {p && p.gallery.length > 1 && (
                  <div className="gallery-controls">
                    <span>
                      {String(photo + 1).padStart(2, "0")} /{" "}
                      {String(p.gallery.length).padStart(2, "0")} · Website
                      gallery
                    </span>
                    <button
                      aria-label="Previous website capture"
                      onClick={() =>
                        setPhoto(
                          (photo + p.gallery.length - 1) % p.gallery.length,
                        )
                      }
                    >
                      <ArrowLeft size={16} />
                    </button>
                    <button
                      aria-label="Next website capture"
                      onClick={() => setPhoto((photo + 1) % p.gallery.length)}
                    >
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </div>
              <div className="portfolio-about">
                <span className="portfolio-eyebrow">A LITTLE INTRODUCTION</span>
                <h2>Meet {p?.founder || r.founder || r.name}.</h2>
                <p>{p?.problem || r.problem || r.story}</p>
                <p>{p?.audience || r.audience}</p>
                <div className="studio-tags">
                  {(p?.highlights || [r.category]).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <button
                  className="primary"
                  onClick={() => change("Featured work")}
                >
                  Step inside the work
                  <ArrowRight size={16} />
                </button>
                <div className="studio-detail">
                  <small>ACCESS & PRICING</small>
                  <p>
                    {p?.price ||
                      r.price ||
                      "Ask the maker for current availability."}
                  </p>
                </div>
              </div>
            </div>
            <div className="portfolio-footer-row">
              <div>
                <strong>Availability for work</strong>
                <p>
                  {r.availability ||
                    "The maker hasn’t listed availability yet."}
                </p>
              </div>
              <button onClick={() => change("Updates")}>
                From the studio
                <ArrowRight size={16} />
              </button>
            </div>
            {r.testimonials?.trim() && (
              <section className="portfolio-testimonials">
                <h2>Customer testimonials</h2>
                {r.testimonials
                  .split(/\n+/)
                  .filter((t: string) => t.trim())
                  .map((t: string, i: number) => (
                    <blockquote key={i}>{t}</blockquote>
                  ))}
              </section>
            )}
            {r.audio && <audio controls src={r.audio} />}
          </>
        )}
        {tab === "Featured work" &&
          (work ? (
            <div className="work-detail">
              <button
                className="back-to-work"
                onClick={() => {
                  inspect(null);
                  play(false);
                }}
              >
                <ArrowLeft size={15} />
                All featured work
              </button>
              <div className="work-detail-grid">
                <div className="work-media">
                  {playing && work.video ? (
                    <iframe
                      title={work.name}
                      src={
                        "https://www.youtube-nocookie.com/embed/" +
                        work.video +
                        "?autoplay=1"
                      }
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <>
                      <img
                        src={work.image}
                        alt={work.name + " source preview"}
                      />
                      {work.video && (
                        <button
                          className="film-play"
                          onClick={() => play(true)}
                        >
                          <Play />
                          Watch here
                        </button>
                      )}
                    </>
                  )}
                </div>
                <div>
                  <span className="portfolio-eyebrow">{work.kind}</span>
                  <h2>{work.name}</h2>
                  <p>{work.description}</p>
                  <p>{work.detail}</p>
                  <small className="source-caption">
                    {p
                      ? "This preview was captured from the maker’s public website."
                      : "Artwork from the maker’s approved portfolio."}
                  </small>
                  {!p && work.url && (
                    <a
                      href={work.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open project <ExternalLink size={14} />
                    </a>
                  )}
                  {work.video && (
                    <small className="source-caption">
                      Playing loads the original video from YouTube.
                    </small>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="section-intro">
                <div>
                  <span className="portfolio-eyebrow">THINGS THEY’VE MADE</span>
                  <h2>A closer look at the work.</h2>
                </div>
                <p>Open a project to explore it here.</p>
              </div>
              <div className="work-grid">
                {workList.map((w: FeaturedWork, i: number) => (
                  <button
                    className="work-card"
                    key={w.name + i}
                    onClick={() => {
                      inspect(w);
                      play(false);
                    }}
                  >
                    <div className="work-card-image">
                      <img
                        src={w.image}
                        alt={w.name + " preview"}
                        loading="lazy"
                      />
                      <span>
                        {w.video ? <Play size={17} /> : <Images size={17} />}
                      </span>
                    </div>
                    <div className="work-card-copy">
                      <small>{w.kind}</small>
                      <h3>
                        {w.name}
                        <ArrowRight size={18} />
                      </h3>
                      <p>{w.description}</p>
                    </div>
                  </button>
                ))}
              </div>
              {!workList.length && (
                <p>The maker hasn’t added featured work yet.</p>
              )}
              {r.video && <video controls src={r.video} />}
            </>
          ))}
        {tab === "Updates" && (
          <>
            <div className="section-intro">
              <div>
                <span className="portfolio-eyebrow">
                  NOTES FROM THE NEIGHBOURHOOD
                </span>
                <h2>From the studio.</h2>
              </div>
              <p>
                {p
                  ? "Dated releases and observations from the public website."
                  : "News shared by the maker."}
              </p>
            </div>
            <RoomBoard {...board} section="Updates" />
            {p ? (
              <div className="studio-journal">
                {[...p.journal]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((j, i) => (
                    <article key={i}>
                      <div className="journal-date">
                        <CalendarDays size={18} />
                        <time dateTime={j.date}>
                          {new Date(j.date + "T12:00:00Z").toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              timeZone: "UTC",
                            },
                          )}
                        </time>
                        <span>{j.kind}</span>
                      </div>
                      <div>
                        <h3>{j.title}</h3>
                        <p>{j.text}</p>
                        {j.kind === "Website snapshot" && (
                          <small>
                            Observed on this date; no release date was
                            published.
                          </small>
                        )}
                      </div>
                    </article>
                  ))}
              </div>
            ) : (
              <p>
                {r.updates ||
                  (s.events.some(
                    (e: any) => e.room === r.id && e.kind === "launch",
                  )
                    ? ""
                    : "The first studio note is still to come.")}
              </p>
            )}
          </>
        )}
        {(tab === "Support" || tab === "Community") && (
          <RoomBoard {...board} section={tab} />
        )}
      </section>
      <div className="portfolio-bottom">
        {tab !== "Story" && ballot}
        <button onClick={() => change("Community")}>
          Meet the community
          <ArrowRight size={15} />
        </button>
      </div>
      {p && (
        <details className="portfolio-sources">
          <summary>About these previews & sources</summary>
          <p>
            Public website captures and original summaries, checked 5 December
            2026. Brand names and website imagery belong to their respective
            owners. Example dashboards and template profiles are labelled as
            demonstrations.
          </p>
          {p.sources.map((source) => (
            <a key={source} href={source} target="_blank" rel="noreferrer">
              {new URL(source).hostname}
              <ExternalLink size={12} />
            </a>
          ))}
        </details>
      )}
    </article>
  );
}
export function Library({ panel, s, saved, open, begin, toast }: any) {
  const ids =
    panel === "Saved"
      ? saved
      : new URLSearchParams(location.search).get("rooms")?.split(",") || [];
  const list = ids
    .map((id: string) => s.rooms.find((r: any) => r.id === id))
    .filter(Boolean);
  return (
    <>
      <h2>{list.length} rooms</h2>
      {!list.length && <p>Bookmark a portfolio to add it here.</p>}
      {list.map((r: any) => (
        <button
          key={r.id}
          className="item stamp island-result"
          style={
            {
              "--island-color": r.design?.color ?? islandTheme(r.art).primary,
            } as React.CSSProperties
          }
          onClick={() => open(r)}
        >
          <IslandPortrait island={r} />
          {r.name}
          <ArrowRight />
        </button>
      ))}
      {!!list.length && (
        <div className="row">
          <button
            onClick={() =>
              navigator.clipboard
                .writeText(
                  location.origin +
                    "/collection?rooms=" +
                    list.map((r: any) => r.id).join(","),
                )
                .then(() => toast("Public collection link copied"))
            }
          >
            Share collection
          </button>
          <button
            onClick={() =>
              begin(
                "Garden tour",
                list.map((r: any) => r.id),
              )
            }
          >
            Tour these rooms
          </button>
        </div>
      )}
    </>
  );
}
