import { z } from "zod";
import { need } from "./problem";

export function areFriends(events: any[], a: string, b: string) {
  return (
    !!a &&
    !!b &&
    a !== b &&
    events.some(
      (e) =>
        e.kind === "accept" && e.members.includes(a) && e.members.includes(b),
    )
  );
}
export const goalTotal = (events: any[], goal: string) =>
  events.reduce(
    (sum, e) => sum + (e.kind === "donate" && e.parent === goal ? e.amount : 0),
    0,
  );
export const tourStops = (tour: any, rooms: any[]) =>
  tour.stops ?? [
    tour.room,
    ...rooms
      .filter((r) => r.id !== tour.room)
      .slice(0, 3)
      .map((r) => r.id),
  ];
export const pollChoices = (poll: any): string[] =>
  poll.options ?? ["Yes", "No"];
const kinds = z.enum([
  "follow",
  "friend",
  "accept",
  "message",
  "invite",
  "group",
  "launch",
  "repost",
  "meetup",
  "rsvp",
  "chat",
  "poll",
  "answer",
  "guestbook",
  "goal",
  "donate",
  "thanks",
  "tour",
  "reply",
  "tour-live",
  "tour-step",
  "tour-end",
]);
const line = z.string().trim().max(3000);
export function social(s: any, u: any, b: any) {
  need(u, "Sign in first", 401);
  const kind = kinds.parse(b.kind);
  const room = s.rooms.find((r: any) => r.id === b.room);
  need(room, "Choose a published room");
  const parent = b.parent && s.events.find((e: any) => e.id === b.parent);
  const target = s.users.find((v: any) => v.id === b.target);
  const host = room.owner === u.id || u.admin === true;
  if (["launch", "goal", "meetup", "thanks"].includes(kind))
    need(host, "Only the room host can do that.", 403);
  if (["friend", "message", "invite", "group"].includes(kind))
    need(target && target.id !== u.id, "Choose another member");
  if (
    [
      "accept",
      "rsvp",
      "answer",
      "thanks",
      "reply",
      "repost",
      "tour-live",
      "tour-step",
      "tour-end",
    ].includes(kind) ||
    (kind === "donate" && b.parent)
  )
    need(
      parent &&
        parent.room === room.id &&
        (!parent.private || parent.members.includes(u.id)),
      "That activity is unavailable.",
    );
  else need(!b.parent, "Unexpected parent activity");
  const message = line.parse(b.text ?? "");
  if (
    [
      "launch",
      "goal",
      "poll",
      "guestbook",
      "tour",
      "thanks",
      "message",
      "chat",
      "reply",
    ].includes(kind)
  )
    need(message, "Write a message first.");
  const repeat = () =>
    s.events.find(
      (e: any) =>
        e.kind === kind &&
        e.user === u.id &&
        e.room === room.id &&
        e.parent === (parent?.id || undefined),
    );
  if (kind === "tour-live" || kind === "tour-step" || kind === "tour-end") {
    need(
      parent.kind === "tour" && parent.user === u.id,
      "Only the tour leader can move the group.",
      403,
    );
    if (kind === "tour-end") {
      parent.live = false;
      return parent;
    }
    if (kind === "tour-live") {
      if (!parent.live) {
        parent.live = true;
        parent.index = 0;
      }
    } else {
      need(
        parent.live && b.index === parent.index,
        "The tour has already moved.",
        409,
      );
      parent.index++;
      if (parent.index >= tourStops(parent, s.rooms).length)
        parent.live = false;
    }
    return parent;
  }
  if (kind === "friend") {
    need(!areFriends(s.events, u.id, target.id), "Already friends");
    const pending = s.events.find(
      (e: any) =>
        e.kind === "friend" && e.user === u.id && e.target === target.id,
    );
    if (pending) return pending;
  }
  if (kind === "accept") {
    need(
      parent.kind === "friend" && parent.target === u.id,
      "Invitation required",
    );
    if (repeat()) return repeat();
  }
  if (kind === "repost") {
    need(
      parent.kind === "launch" && areFriends(s.events, u.id, parent.user),
      "Accept a friend request with the maker first.",
      403,
    );
    if (repeat()) return repeat();
  }
  if (kind === "thanks") {
    need(parent.kind === "donate", "Choose a contribution");
    const previous = s.events.find(
      (e: any) => e.kind === "thanks" && e.parent === parent.id,
    );
    if (previous) return previous;
  }
  if (kind === "reply") need(parent.private, "Choose a private conversation");
  if (kind === "rsvp") need(parent.kind === "meetup", "Choose a meetup");
  if (kind === "answer")
    need(
      parent.kind === "poll" && pollChoices(parent).includes(message),
      "Choose a poll option",
    );
  const options =
    kind === "poll"
      ? z
          .array(z.string().trim().min(1).max(80))
          .min(2)
          .max(6)
          .parse(b.options ?? ["Yes", "No"])
      : undefined;
  if (options)
    need(
      new Set(options.map((v) => v.toLowerCase())).size === options.length,
      "Give each poll option a different name.",
    );
  const stops =
    kind === "tour"
      ? z.array(z.string()).min(2).max(12).parse(b.stops)
      : undefined;
  if (stops)
    need(
      stops[0] === room.id &&
        new Set(stops).size === stops.length &&
        stops.every((id) => s.rooms.some((r: any) => r.id === id)),
      "Start here and choose distinct published islands.",
    );
  const amount = ["goal", "donate"].includes(kind)
    ? z.number().int().min(1).max(100000).parse(b.amount)
    : 0;
  const receipt =
    kind === "donate" && b.receipt !== undefined
      ? z.string().uuid().parse(b.receipt)
      : undefined;
  if (kind === "donate") {
    const prior =
      receipt &&
      s.events.find(
        (e: any) =>
          e.kind === "donate" && e.user === u.id && e.receipt === receipt,
      );
    if (prior) {
      need(
        prior.amount === amount &&
          prior.room === room.id &&
          prior.parent === (parent?.id || undefined) &&
          prior.text === message,
        "This receipt belongs to a different contribution.",
        409,
      );
      return prior;
    }
    if (parent) {
      need(parent.kind === "goal", "Choose a community goal");
      need(
        goalTotal(s.events, parent.id) + amount <= parent.amount,
        "This contribution exceeds the remaining goal.",
        409,
      );
    }
    const owner = s.users.find((v: any) => v.id === room.owner);
    need(
      room.owner !== u.id && (owner || room.owner === "seed"),
      "Choose another maker’s room.",
    );
    need(u.coins >= amount, "Insufficient practice coins");
    u.coins -= amount;
    if (owner) owner.coins += amount;
    else room.communityCoins = (room.communityCoins ?? 0) + amount;
  }
  if (["follow", "rsvp", "answer"].includes(kind) && repeat()) {
    const old = repeat();
    if (kind === "answer") {
      old.text = message;
      return old;
    }
    s.events = s.events.filter((e: any) => e.id !== old.id);
    return;
  }
  let members = [u.id];
  if (kind === "reply" || kind === "accept") members = parent.members;
  else if (kind === "thanks") members = [u.id, parent.user];
  else if (target) members.push(target.id);
  if (kind === "group")
    members = [
      ...new Set([
        ...members,
        ...s.users
          .filter(
            (v: any) => Array.isArray(b.members) && b.members.includes(v.id),
          )
          .map((v: any) => v.id),
      ]),
    ];
  const event = {
    id: crypto.randomUUID(),
    kind,
    user: u.id,
    name: u.name,
    room: room.id,
    at: Date.now(),
    text: kind === "repost" ? parent.text : message,
    parent: parent?.id || undefined,
    target: target?.id,
    amount,
    options,
    stops,
    receipt,
    members,
    private: [
      "friend",
      "accept",
      "message",
      "invite",
      "group",
      "reply",
      "thanks",
    ].includes(kind),
  };
  s.events.unshift(event);
  return event;
}
