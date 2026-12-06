import { social } from "./social";
import {
  blank,
  edges,
  interests,
  plaza,
  seedRooms,
  migrateSeedRooms,
} from "./world";
const cache = "vt-rehearsal-v1";
const actor = {
  id: "rehearsal-owner",
  name: "Garden host",
  admin: true,
  paid: true,
  connected: true,
  coins: 100,
  keys: [],
};
function initial() {
  return {
    rooms: seedRooms().map((r) => ({ ...r, score: r.base, vote: 0 })),
    user: { ...actor },
    communityDemo: false,
    people: [{ ...actor, online: true }],
    events: [],
    drafts: [],
  };
}
export function rehearsal(action: string, b: any) {
  const s = action === "restore" ? initial() : JSON.parse(localStorage.getItem(cache) || "null") || initial();
  migrateSeedRooms(s);
  const initializeCommunity =
    !s.communityDemo && s.rooms.some((r: any) => r.id === "tommyyipxyz");
  if (initializeCommunity) {
    const room = "tommyyipxyz";
    const neighbour = {
      id: "rehearsal-neighbour",
      name: "Rehearsal neighbour",
      coins: 100,
      admin: true,
    };
    s.people.push(neighbour);
    const data = {
      rooms: s.rooms,
      users: [s.user, neighbour],
      events: s.events,
    };
    const post = (actor: any, kind: string, fields: any) =>
      social(data, actor, { room, kind, ...fields });
    const invitation = post(neighbour, "friend", { target: s.user.id });
    post(s.user, "accept", { parent: invitation.id, text: "Accepted" });
    post(neighbour, "launch", {
      text: "Rehearsal update: the recording studio is open for a walkthrough.",
    });
    post(neighbour, "poll", {
      text: "Which stop should the practice tour visit next?",
      options: ["The launchpad", "The library"],
    });
    const goal = post(s.user, "goal", {
      text: "Rehearsal studio lighting",
      amount: 40,
    });
    post(neighbour, "donate", {
      parent: goal.id,
      amount: 10,
      text: "For the practice recording session.",
    });
    post(neighbour, "guestbook", {
      text: "I found the studio by following the bridges.",
    });
    s.communityDemo = true;
  }
  const draft = s.drafts.find((d: any) => d.id === b.id);
  let value;
  switch (action) {
    case "social":
      const data = {
        rooms: s.rooms,
        users: [s.user, ...s.people.filter((p: any) => p.id !== s.user.id)],
        events: s.events,
      };
      value = social(data, s.user, b);
      s.events = data.events;
      break;
    case "workspace":
      if (b.role === "viewer" || b.role === "builder")
        s.user.workspace = b.role;
      break;
    case "":
    case "rehearse":
    case "presence":
      break;
    case "trail": {
      const refs = interests[b.topic] || [];
      const rooms = refs
        .map((a: number) => s.rooms.find((r: any) => r.art === a))
        .filter(Boolean);
      value = {
        ids: rooms.map((r: any) => r.id),
        reasons: rooms.map((r: any) => r.story),
      };
      break;
    }
    case "vote": {
      const r = s.rooms.find((r: any) => r.id === b.id);
      r.score += b.value - r.vote;
      r.vote = b.value;
      break;
    }
    case "create":
      value = {
        ...blank(),
        requestedPlot: b.requestedPlot,
        id: crypto.randomUUID(),
        owner: actor.id,
        status: "draft",
        history: [],
        revision: 0,
      };
      s.drafts.push(value);
      break;
    case "update":
    case "submit": {
      if (!draft || draft.status === "submitted")
        throw Error("This draft is in review.");
      if (b.png)
        throw Error(
          "Use a furnished studio in offline rehearsal. Test PNG uploads in the live city.",
        );
      if (
        action === "submit" &&
        (!b.name || !b.story || !/^https?:\/\//.test(b.url))
      )
        throw Error("Add a name, story and website.");
      Object.assign(draft, b, {
        revision: draft.revision + 1,
        status: action === "submit" ? "submitted" : "draft",
      });
      value = draft;
      break;
    }
    case "approve":
    case "return": {
      if (!draft || draft.status !== "submitted")
        throw Error("Open a submitted draft.");
      if (action === "approve") {
        const prev = s.rooms.find((r: any) => r.id === draft.slug);
        if (
          !prev &&
          !edges([...plaza, ...s.rooms.map((r: any) => r.pos)]).some(
            (p) => String(p) === String(b.pos),
          )
        )
          throw Error("Choose a free neighbouring tile.");
        draft.slug = prev?.id || "rehearsal-" + draft.id;
        s.rooms = s.rooms.filter((r: any) => r.id !== draft.slug);
        s.rooms.push({
          ...draft,
          id: draft.slug,
          pos: prev?.pos || b.pos,
          score: prev?.score || 0,
          vote: prev?.vote || 0,
          base: 0,
          published: Date.now(),
        });
      }
      draft.status = action === "return" ? "returned" : "approved";
      draft.history.push({
        at: Date.now(),
        status: draft.status,
        note: b.note,
      });
      draft.revision++;
      value = draft;
      break;
    }
    case "empty":
      s.events = [];
      s.rooms = [];
      s.drafts = [];
      break;
    case "restore":
      break;
    default:
      throw Error(
        "This action requires the live city. Exit rehearsal from the map.",
      );
  }
  if (initializeCommunity || (action && action !== "presence"))
    localStorage.setItem(cache, JSON.stringify(s));
  return { state: s, value };
}
