"use client";
import { useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Map,
  BookOpen,
  X,
  Compass,
  Footprints,
  Bookmark,
  Link,
  DoorOpen,
} from "lucide-react";
import {
  upperFloorNames,
  districtBuildings,
  districtContent,
} from "../lib/scene/district";
import { islandPlots, buildingName, storeys } from "../lib/scene/district-layout";
import { plaza } from "../lib/world";
import { islandTheme } from "../lib/island-theme";
export function DistrictUI({
  room,
  rooms,
  inside,
  reading,
  read,
  floor,
  rideLift,
  visited,
  visit,
  leave,
  travel,
  jetty,
  open,
  saved,
  save,
  toast,
  navigation,
  cancel,
}: any) {
  const [expanded, expand] = useState(false);
  const plots = islandPlots(room.design);
  const hub = room.id === "tribe-center";
  const near = rooms.filter(
    (r: any) =>
      r.id !== room.id &&
      (hub ? plaza.some((p) => adjacent(p, r.pos)) : adjacent(room.pos, r.pos)),
  );
  const center = !hub && plaza.some((p) => adjacent(p, room.pos));
  const content =
    inside >= 0 && !hub
      ? districtContent(room, districtBuildings[inside].key)
      : null;
  const copy = () =>
    navigator.clipboard
      .writeText(location.origin + "/p/" + encodeURIComponent(room.id))
      .then(() => toast("Island address copied"))
      .catch(() => toast("Could not copy the address"));
  return (
    <div
      className="district-ui"
      style={
        {
          "--island-color": room.design?.color ?? islandTheme(room.art).primary,
          "--island-light": islandTheme(room.art).accent,
        } as React.CSSProperties
      }
    >
      <section className="island-directory">
        <button
          className="directory-title"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          <Compass size={19} />
          <span>
            <small>{hub ? "Bridge directory" : "Island directory"}</small>
            <b>{room.name}</b>
          </span>
          <span className="chapter-count">
            {hub ? rooms.length + " islands" : `${plots.filter(b => visited.includes(b.slot)).length}/${plots.length}`}
          </span>
        </button>
        {expanded && (
          <div className="directory-body">
            {!hub && (
              <>
                <p>
                  {plots.length === 8 ? "Eight buildings. Eight chapters." : room.name + " · " + plots.length + (plots.length === 1 ? " building" : " buildings")}
                  <br />
                  Choose a doorway and your explorer will walk there.
                </p>
                <div className="building-directory">
                  {plots.map(({key, slot:i}) => (
                    <button
                      key={key}
                      onClick={() => {
                        visit(i);
                        expand(false);
                      }}
                    >
                      <span>
                        {visited.includes(i) ? (
                          <Check size={13} />
                        ) : (
                          String(i + 1).padStart(2, "0")
                        )}
                      </span>
                      {buildingName(room, i)}
                      <ArrowRight size={13} />
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="bridge-directory">
              {!hub && jetty && (
                <button
                  onClick={() => {
                    jetty();
                    expand(false);
                  }}
                >
                  Walk to the jetty <ArrowRight size={13} />
                </button>
              )}
              <small>CONNECTED BY FOOTBRIDGE</small>
              {center && (
                <button
                  onClick={() => {
                    travel("tribe-center");
                    expand(false);
                  }}
                >
                  <Footprints size={14} />
                  Tribe Center
                  <ArrowRight size={13} />
                </button>
              )}
              {near.map((r: any) => (
                <button
                  key={r.id}
                  style={
                    {
                      "--destination-color": islandTheme(r.art).primary,
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    travel(r.id);
                    expand(false);
                  }}
                >
                  <Footprints size={14} color="var(--destination-color)" />
                  {r.name}
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
      {navigation && (
        <div className="walking-status" role="status">
          <Footprints size={15} />
          <span>{navigation}</span>
          <button aria-label="Stop walking route" onClick={cancel}>
            <X size={14} />
          </button>
        </div>
      )}
      {content && !reading && (
        <div className="interior-caption">
          <span>
            {room.name} / {buildingName(room, inside)}
          </span>
          <label className="lift-label">
            Lift{" "}
            <select
              aria-label="Choose a floor"
              value={floor}
              onChange={(e) => rideLift(Number(e.target.value))}
            >
              {upperFloorNames
                .slice(0, storeys(room.art, inside, room.design))
                .map((name, i) => (
                  <option key={i} value={i}>
                    {i === 0 ? "G" : i} · {name}
                  </option>
                ))}
            </select>
          </label>
          <button onClick={() => read(true)}>
            Examine exhibit <kbd>E</kbd>
          </button>
          <button onClick={leave}>Exit to street</button>
        </div>
      )}
      {content && reading && (
        <section
          className="chapter-panel"
          aria-label={buildingName(room, inside) + " story"}
        >
          <div className="chapter-top">
            <span>CHAPTER {String(inside + 1).padStart(2, "0")} / 08</span>
            <button onClick={() => read(false)} aria-label="Close exhibit">
              <X size={16} />
            </button>
          </div>
          <div className="chapter-scroll">
            <div className="chapter-place">
              <i style={{ background: districtBuildings[inside].color }} />
              {buildingName(room, inside)}
            </div>
            <h2>{content.title}</h2>
            <p>{content.text}</p>
            {content.image && (
              <img
                className="chapter-image"
                src={content.image}
                alt={room.name + " website"}
              />
            )}
            {content.items?.map((item: any, i: number) => (
              <article className="chapter-item" key={i}>
                {item.image && <img src={item.image} alt={item.title} />}
                <small>
                  {item.date && <time dateTime={item.date}>{item.date}</time>}
                  {item.kind && " · " + item.kind}
                </small>
                <h3>{item.title}</h3>
                {item.text && <p>{item.text}</p>}
                {item.kind === "Website snapshot" && (
                  <small>
                    Observed on this date; this is not a release date.
                  </small>
                )}
              </article>
            ))}
            {inside === 5 && !content.items?.length && (
              <p className="chapter-empty">
                This maker hasn’t published dated milestones yet. The newsroom
                has the latest verified notes.
              </p>
            )}
            {inside === 2 && !content.items?.length && (
              <p className="chapter-empty">
                The maker hasn’t added featured projects yet.
              </p>
            )}
            {inside === 4 && !content.items?.length && (
              <p className="chapter-empty">
                There are no published updates yet.
              </p>
            )}
            <div className="chapter-actions">
              {[6, 7].includes(inside) ? (
                <>
                  <button onClick={() => save(room.id)}>
                    <Bookmark size={15} />
                    {saved.includes(room.id)
                      ? "Saved island"
                      : "Save this island"}
                  </button>
                  <button onClick={copy}>
                    <Link size={15} />
                    Copy island link
                  </button>
                </>
              ) : (
                <button
                  onClick={() =>
                    open(
                      room,
                      inside === 2
                        ? "Featured work"
                        : inside === 4
                          ? "Updates"
                          : "Story",
                    )
                  }
                >
                  <BookOpen size={15} />
                  Explore the full portfolio
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
          <button className="leave-building" onClick={leave}>
            <ArrowLeft size={15} />
            Exit to street
          </button>
        </section>
      )}
    </div>
  );
}
function adjacent(a: number[], b: number[]) {
  const q = a[0] - b[0],
    r = a[1] - b[1];
  return Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) === 1;
}
