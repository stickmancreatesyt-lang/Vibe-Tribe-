import { useId, useRef, useState, type FormEvent } from "react";
import { Coins, BookOpen, Flag, Route, Heart, Megaphone } from "lucide-react";
import { areFriends, goalTotal, pollChoices, tourStops } from "../lib/social";

type BoardProps = {
  s: any;
  room: any;
  api: Function;
  show: Function;
  begin: Function;
  toast: Function;
  section?: "Updates" | "Community" | "Support";
};
function NeighbourWalk({ room, rooms, begin }: any) {
  const distance = (r: any) =>
    Math.max(
      Math.abs(r.pos[0] - room.pos[0]),
      Math.abs(r.pos[1] - room.pos[1]),
      Math.abs(r.pos[0] + r.pos[1] - room.pos[0] - room.pos[1]),
    );
  const closest = rooms
    .filter((r: any) => r.id !== room.id)
    .sort(
      (a: any, b: any) =>
        distance(a) - distance(b) || a.name.localeCompare(b.name),
    )
    .slice(0, 2);
  if (!closest.length) return <p>Tours unlock when another island opens.</p>;
  const route = [room, ...closest];
  return (
    <div className="neighbour-walk">
      <ol aria-label="Suggested tour stops">
        {route.map((r) => (
          <li key={r.id}>
            <img
              src={
                r.image
                  ? "/api/v1/image/" + encodeURIComponent(r.image)
                  : "/" + r.art + ".webp"
              }
              alt=""
            />
            <span>{r.name}</span>
          </li>
        ))}
      </ol>
      <button
        onClick={() =>
          begin(
            "Neighbourhood walk",
            route.map((r) => r.id),
          )
        }
      >
        <Route size={15} />
        Walk these {route.length} islands
      </button>
    </div>
  );
}
export function RoomBoard({
  s,
  room,
  api,
  show,
  begin,
  toast,
  section = "Community",
}: BoardProps) {
  const boardId = useId();
  const jumps =
    section === "Community"
      ? ["Polls", "Tours", "Guestbook"]
      : section === "Support"
        ? [
            "Give coins",
            "Goals",
            "Supporters",
            ...(s.user ? ["My history"] : []),
          ]
        : [];
  const sectionId = (label: string) => boardId + "-" + label.replace(/ /g, "-");
  function jump(label: string) {
    const block = document.getElementById(sectionId(label));
    if (!block) return;
    if (block instanceof HTMLDetailsElement) block.open = true;
    (block.querySelector<HTMLElement>("h3,summary") ?? block).focus({
      preventScroll: true,
    });
    block.scrollIntoView({ block: "start" });
  }
  const [busy, setBusy] = useState(false),
    lock = useRef(false);
  const [error, fail] = useState(""),
    [active, compose] = useState("");
  const [goal, chooseGoal] = useState(""),
    [amount, coins] = useState("5"),
    [note, writeNote] = useState("");
  const [options, choices] = useState(["Yes", "No"]),
    [stops, route] = useState<string[]>([room.id]);
  const [destination, dest] = useState(""),
    receipt = useRef({ body: "", id: "" });
  const u = s.user,
    host = u && (room.owner === u.id || u.admin);
  const events = s.events.filter((e: any) => e.room === room.id);
  const items = (kind: string) => events.filter((e: any) => e.kind === kind);
  const goals = items("goal"),
    donations = items("donate");
  const availableGoals = goals.filter(
    (e: any) => goalTotal(events, e.id) < e.amount,
  );
  const thanksFor = (id: string) =>
    events.find((e: any) => e.kind === "thanks" && e.parent === id);
  const nameOf = (id: string) =>
    s.rooms.find((r: any) => r.id === id)?.name ?? id;
  const wall = new Map<string, { name: string; amount: number }>();
  for (const d of donations)
    wall.set(d.user, {
      name: d.name,
      amount: (wall.get(d.user)?.amount ?? 0) + d.amount,
    });
  function toggle(key: string) {
    compose(key === active ? "" : key);
    fail("");
  }
  async function send(
    kind: string,
    data: any,
    success: string,
    after?: (result: any) => void,
  ) {
    if (!u) {
      show("Account");
      return;
    }
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail("");
    try {
      const result = await api("social", { room: room.id, kind, ...data });
      after?.(result);
      toast(success);
    } catch (err) {
      fail(err instanceof Error ? err.message : "Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function messageForm(
    kind: string,
    label: string,
    button: string,
    extra: any = {},
    parent?: string,
  ) {
    return (
      <form
        key={kind + (parent ?? "")}
        onSubmit={(ev: FormEvent<HTMLFormElement>) => {
          ev.preventDefault();
          const form = ev.currentTarget;
          void send(
            kind,
            { ...extra, parent, text: new FormData(form).get("message") },
            button + " · Saved",
            () => {
              form.reset();
              compose("");
            },
          );
        }}
      >
        <label>
          {label}
          <textarea required name="message" maxLength={3000} rows={2} />
        </label>
        <button className="primary" disabled={busy}>
          {button}
        </button>
      </form>
    );
  }
  function byline(e: any) {
    return (
      <small>
        {e.name} ·{" "}
        <time dateTime={new Date(e.at).toISOString()}>
          {new Date(e.at).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </time>
      </small>
    );
  }
  return (
    <section
      className="room-board"
      data-section={section}
      aria-label={room.name + " " + section}
    >
      {jumps.length > 0 && (
        <div
          className="board-jumps"
          role="group"
          aria-label={"Jump to " + section.toLowerCase() + " features"}
        >
          {jumps.map((label) => (
            <button key={label} onClick={() => jump(label)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {section === "Updates" && (
        <>
          {host && (
            <>
              <button onClick={() => toggle("launch")}>
                <Megaphone size={16} />
                Post a launch update
              </button>
              {active === "launch" &&
                messageForm("launch", "Launch update", "Publish update")}
            </>
          )}
          {events
            .filter((e: any) => ["launch", "repost"].includes(e.kind))
            .map((e: any) => {
              const original =
                e.kind === "repost"
                  ? events.find((v: any) => v.id === e.parent)
                  : e;
              const friends = areFriends(s.events, u?.id, e.user);
              const invitation = s.events.find(
                (v: any) =>
                  v.kind === "friend" &&
                  ((v.target === e.user && v.user === u?.id) ||
                    (v.user === e.user && v.target === u?.id)),
              );
              const shared = events.some(
                (v: any) =>
                  v.kind === "repost" && v.parent === e.id && v.user === u?.id,
              );
              return (
                <article key={e.id} className="board-entry">
                  {byline(e)}
                  <h3>
                    {e.kind === "launch"
                      ? "Launch update"
                      : "Reposted from " + (original?.name ?? "the maker")}
                  </h3>
                  <p>{e.text}</p>
                  {e.kind === "launch" && u && e.user !== u.id && !friends && (
                    <button
                      disabled={busy || invitation?.user === u.id}
                      onClick={() => {
                        if (invitation?.target === u.id)
                          void send(
                            "accept",
                            {
                              room: invitation.room,
                              parent: invitation.id,
                              text: "Accepted",
                            },
                            "Friend request accepted",
                          );
                        else
                          void send(
                            "friend",
                            { target: e.user },
                            "Friend request sent",
                          );
                      }}
                    >
                      {invitation?.target === u.id
                        ? "Accept friend request"
                        : invitation
                          ? "Friend request sent"
                          : "Add " + e.name + " as a friend"}
                    </button>
                  )}
                  {e.kind === "launch" && friends && (
                    <button
                      disabled={busy || shared}
                      onClick={() =>
                        send("repost", { parent: e.id }, "Launch reposted")
                      }
                    >
                      {shared ? "Reposted" : "Repost update"}
                    </button>
                  )}
                </article>
              );
            })}
        </>
      )}
      {section === "Community" && (
        <>
          <section id={sectionId("Polls")}>
            <h3 tabIndex={-1}>
              <Flag />
              Visitor polls
            </h3>
            <button onClick={() => (u ? toggle("poll") : show("Account"))}>
              Create a poll
            </button>
            {active === "poll" && (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const form = ev.currentTarget;
                  void send(
                    "poll",
                    { text: new FormData(form).get("question"), options },
                    "Poll published",
                    () => {
                      compose("");
                      choices(["Yes", "No"]);
                    },
                  );
                }}
              >
                <label>
                  Question
                  <input name="question" maxLength={3000} required />
                </label>
                {options.map((v, i) => (
                  <label key={i}>
                    Option {i + 1}
                    <input
                      required
                      maxLength={80}
                      value={v}
                      onChange={(ev) =>
                        choices(
                          options.map((old, j) =>
                            j === i ? ev.target.value : old,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                <div>
                  {options.length < 6 && (
                    <button
                      type="button"
                      onClick={() => choices([...options, ""])}
                    >
                      Add option
                    </button>
                  )}
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => choices(options.slice(0, -1))}
                    >
                      Remove last option
                    </button>
                  )}
                </div>
                <button className="primary" disabled={busy}>
                  Publish poll
                </button>
              </form>
            )}
            {!items("poll").length && <p>No visitor polls yet.</p>}
            {items("poll").map((poll: any) => (
              <article key={poll.id} className="board-entry">
                <h4>{poll.text}</h4>
                {pollChoices(poll).map((option) => {
                  const totalVotes = items("answer").filter(
                    (e: any) => e.parent === poll.id,
                  ).length;
                  const votes = items("answer").filter(
                    (e: any) => e.parent === poll.id && e.text === option,
                  );
                  return (
                    <button
                      className="poll-result"
                      style={
                        {
                          "--vote-fill":
                            (totalVotes
                              ? (votes.length / totalVotes) * 100
                              : 0) + "%",
                        } as React.CSSProperties
                      }
                      key={option}
                      aria-pressed={votes.some((e: any) => e.user === u?.id)}
                      disabled={busy}
                      onClick={() =>
                        send(
                          "answer",
                          { parent: poll.id, text: option },
                          "Vote saved",
                        )
                      }
                    >
                      <span>{option}</span>
                      <span>
                        {votes.length} {votes.length === 1 ? "vote" : "votes"}
                      </span>
                    </button>
                  );
                })}
              </article>
            ))}
          </section>
          <section id={sectionId("Tours")}>
            <h3 tabIndex={-1}>
              <Route />
              Guided tours
            </h3>
            <button onClick={() => (u ? toggle("tour") : show("Account"))}>
              Plan a guided tour
            </button>
            {active === "tour" && (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const form = ev.currentTarget;
                  void send(
                    "tour",
                    { text: new FormData(form).get("title"), stops },
                    "Tour published",
                    () => {
                      compose("");
                      route([room.id]);
                      dest("");
                    },
                  );
                }}
              >
                <label>
                  Tour title
                  <input name="title" required maxLength={160} />
                </label>
                <ol>
                  {stops.map((id, i) => (
                    <li key={id}>
                      {nameOf(id)}{" "}
                      {i > 0 && (
                        <button
                          type="button"
                          aria-label={"Remove " + nameOf(id)}
                          onClick={() => route(stops.filter((v) => v !== id))}
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
                <label>
                  Next island
                  <select
                    value={destination}
                    onChange={(ev) => dest(ev.target.value)}
                  >
                    <option value="">Choose a stop</option>
                    {s.rooms
                      .filter((r: any) => !stops.includes(r.id))
                      .map((r: any) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                  </select>
                </label>
                <button
                  type="button"
                  disabled={!destination || stops.length >= 12}
                  onClick={() => {
                    route([...stops, destination]);
                    dest("");
                  }}
                >
                  Add stop
                </button>
                <button className="primary" disabled={busy || stops.length < 2}>
                  Publish tour
                </button>
              </form>
            )}
            {!items("tour").length && (
              <NeighbourWalk room={room} rooms={s.rooms} begin={begin} />
            )}
            {items("tour").map((t: any) => (
              <article key={t.id} className="board-entry">
                <h4>{t.text}</h4>
                <p>{tourStops(t, s.rooms).map(nameOf).join(" → ")}</p>
                {t.user === u?.id && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      send(
                        "tour-live",
                        { parent: t.id },
                        "You’re leading the tour",
                        (live) => begin(t.text, tourStops(t, s.rooms), live),
                      )
                    }
                  >
                    {t.live ? "Resume leading" : "Lead live tour"}
                  </button>
                )}
                <button
                  onClick={() =>
                    begin(t.text, tourStops(t, s.rooms), t.live ? t : undefined)
                  }
                >
                  {t.live ? "Join live tour" : "Walk this route"}
                </button>
              </article>
            ))}
          </section>
          <section id={sectionId("Guestbook")}>
            <h3 tabIndex={-1}>
              <BookOpen />
              Visitor guestbook
            </h3>
            {u ? (
              messageForm(
                "guestbook",
                "Leave a message for the makers",
                "Sign guestbook",
              )
            ) : (
              <button onClick={() => show("Account")}>
                Sign in to sign the guestbook
              </button>
            )}
            {!items("guestbook").length && (
              <p>Be the first to leave a message.</p>
            )}
            {items("guestbook").map((e: any) => (
              <article className="board-entry" key={e.id}>
                {byline(e)}
                <p>{e.text}</p>
              </article>
            ))}
          </section>
        </>
      )}
      {section === "Support" && (
        <>
          <section id={sectionId("Give coins")}>
            <h3 tabIndex={-1}>
              <Coins />
              Support {room.name}
            </h3>
            <p>
              {u
                ? "Your balance · " + u.coins + " practice coins"
                : "Members can contribute practice coins."}{" "}
              · No cash value
            </p>
            {u && room.owner !== u.id && (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const data = {
                    amount: Number(amount),
                    text: note.trim(),
                    parent: goal || undefined,
                  };
                  const body = JSON.stringify(data);
                  if (receipt.current.body !== body)
                    receipt.current = { body, id: crypto.randomUUID() };
                  void send(
                    "donate",
                    { ...data, receipt: receipt.current.id },
                    "Contribution recorded",
                    () => {
                      receipt.current = { body: "", id: "" };
                      writeNote("");
                      chooseGoal("");
                    },
                  );
                }}
              >
                <label>
                  Contribute to
                  <select
                    value={goal}
                    onChange={(ev) => chooseGoal(ev.target.value)}
                  >
                    <option value="">General room support</option>
                    {availableGoals.map((g: any) => (
                      <option key={g.id} value={g.id}>
                        {g.text}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Coins to donate
                  <input
                    type="number"
                    required
                    step={1}
                    min={1}
                    max={Math.min(
                      100000,
                      u.coins,
                      goal
                        ? (goals.find((g: any) => g.id === goal)?.amount ?? 0) -
                            goalTotal(events, goal)
                        : 100000,
                    )}
                    value={amount}
                    onChange={(ev) => coins(ev.target.value)}
                  />
                </label>
                <div className="coin-presets" aria-label="Quick coin amounts">
                  {[1, 5, 10, 25].map((n) => (
                    <button
                      type="button"
                      key={n}
                      aria-pressed={Number(amount) === n}
                      disabled={
                        n > u.coins ||
                        (goal &&
                          n >
                            (goals.find((g: any) => g.id === goal)?.amount ??
                              0) -
                              goalTotal(events, goal))
                      }
                      onClick={() => coins(String(n))}
                    >
                      {n} coins
                    </button>
                  ))}
                </div>
                <label>
                  Public donation note (optional)
                  <input
                    value={note}
                    maxLength={3000}
                    onChange={(ev) => writeNote(ev.target.value)}
                  />
                </label>
                <button className="primary" disabled={busy || !u.coins}>
                  Donate coins
                </button>
              </form>
            )}
            {!u && (
              <button onClick={() => show("Account")}>
                Sign in to support
              </button>
            )}
          </section>
          <section id={sectionId("Goals")}>
            <h3 tabIndex={-1}>
              <Flag />
              Community goals
            </h3>
            {host && (
              <button onClick={() => toggle("goal")}>
                Create a community goal
              </button>
            )}
            {active === "goal" && (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  const f = new FormData(ev.currentTarget);
                  void send(
                    "goal",
                    { text: f.get("goal"), amount: Number(f.get("amount")) },
                    "Community goal opened",
                    () => compose(""),
                  );
                }}
              >
                <label>
                  Goal name
                  <input name="goal" required maxLength={150} />
                </label>
                <label>
                  Target coins
                  <input
                    name="amount"
                    type="number"
                    required
                    step={1}
                    min={1}
                    max={100000}
                  />
                </label>
                <button className="primary" disabled={busy}>
                  Publish goal
                </button>
              </form>
            )}
            {!goals.length && <p>No open goals yet.</p>}
            {goals.map((g: any) => {
              const total = goalTotal(events, g.id);
              return (
                <article className="board-entry" key={g.id}>
                  <h4>{g.text}</h4>
                  <progress value={total} max={g.amount} aria-label={g.text} />
                  <p>
                    {total} / {g.amount} coins
                    {total >= g.amount ? " · Funded" : ""}
                  </p>
                </article>
              );
            })}
          </section>
          <section id={sectionId("Supporters")}>
            <h3 tabIndex={-1}>
              <Heart />
              Supporter wall
            </h3>
            {donations.length > 0 && (
              <p>
                {wall.size} {wall.size === 1 ? "supporter" : "supporters"} ·{" "}
                {donations.reduce((n: number, e: any) => n + e.amount, 0)} coins
                contributed
              </p>
            )}
            {!donations.length && <p>The first supporter will appear here.</p>}
            {[...wall.entries()]
              .sort((a, b) => b[1].amount - a[1].amount)
              .map(([id, d]) => (
                <div className="supporter-line" key={id}>
                  <strong>{d.name}</strong>
                  <span>{d.amount} coins</span>
                </div>
              ))}
            {donations.map((e: any) => (
              <article key={e.id} className="board-entry">
                {byline(e)}
                <p>
                  {e.amount} coins ·{" "}
                  {goals.find((g: any) => g.id === e.parent)?.text ??
                    "Room support"}
                </p>
                {e.text && <blockquote>{e.text}</blockquote>}
                {host &&
                  (thanksFor(e.id) ? (
                    <small>Thank-you sent</small>
                  ) : active === e.id ? (
                    messageForm(
                      "thanks",
                      "Private message to " + e.name,
                      "Send thank-you",
                      {},
                      e.id,
                    )
                  ) : (
                    <button onClick={() => toggle(e.id)}>Thank {e.name}</button>
                  ))}
              </article>
            ))}
          </section>
          {u && (
            <details className="board-history" id={sectionId("My history")}>
              <summary>My donation history</summary>
              {!s.events.some(
                (e: any) => e.kind === "donate" && e.user === u.id,
              ) && <p>You haven’t donated yet.</p>}
              {s.events
                .filter((e: any) => e.kind === "donate" && e.user === u.id)
                .map((d: any) => {
                  const thanks = s.events.find(
                    (e: any) => e.kind === "thanks" && e.parent === d.id,
                  );
                  return (
                    <article key={d.id} className="board-entry">
                      <h4>
                        {nameOf(d.room)} · {d.amount} coins
                      </h4>
                      {byline(d)}
                      {d.text && <p>{d.text}</p>}
                      {thanks && (
                        <blockquote>
                          From {thanks.name} · {thanks.text}
                        </blockquote>
                      )}
                    </article>
                  );
                })}
            </details>
          )}
        </>
      )}
    </section>
  );
}
