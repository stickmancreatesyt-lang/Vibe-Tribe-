"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUp, MapPin, MessageCircle, X } from "lucide-react";
import type { Neighbour } from "../lib/scene/pedestrians";
import { neighbourReply, streetQuestions } from "../lib/neighbour-dialogue";
import { DialogueLine } from "./dialogue-line";

type Turn = { question: string; answer: string };
export default function NeighbourChat({
  person,
  room,
  close,
  coin,
}: {
  coin?: React.ReactNode;
  person: Neighbour;
  room: Parameters<typeof neighbourReply>[0];
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    log = useRef<HTMLDivElement>(null),
    follow = useRef(true);
  const [turns, setTurns] = useState<Turn[]>([]),
    [draft, setDraft] = useState("");
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const el = log.current;
    const last = el?.lastElementChild;
    if (!el || !last) return;
    const scroll = () => { if (follow.current) el.scrollTop = el.scrollHeight; };
    scroll();
    const observer = new ResizeObserver(scroll);
    observer.observe(last);
    return () => observer.disconnect();
  }, [turns]);
  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    follow.current = true;
    setTurns((prev) => [
      ...prev,
      { question: text, answer: neighbourReply(room, text) },
    ]);
    setDraft("");
  }
  return (
    <dialog
      className="neighbour-chat"
      role="dialog"
      aria-labelledby="neighbour-chat-title"
      ref={dialog}
      style={{ "--coat": person.color } as CSSProperties}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) {
          const r = dialog.current.getBoundingClientRect();
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            close();
        }
      }}
    >
      <div className="neighbour-heading">
        <span className="neighbour-monogram" aria-hidden="true">
          {person.name[0]}
        </span>
        <div>
          <h2 id="neighbour-chat-title">Chat with {person.name}</h2>
          <p>
            <MapPin size={13} aria-hidden="true" />
            {room.name} · {person.courier ? "Island courier" : "Resident"}
          </p>
        </div>
        <button
          className="end-chat"
          onClick={close}
          autoFocus
          aria-label="End conversation"
        >
          <X size={19} />
        </button>
      </div>
      <div
        ref={log}
        className="neighbour-log"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        aria-relevant="additions"
        onScroll={e => { const el = e.currentTarget; follow.current = el.scrollHeight-el.scrollTop-el.clientHeight < 8; }}
      >
        <p className="neighbour-line">
          <DialogueLine active={turns.length === 0} text={person.courier
            ? `Hi! I carry the post for ${room.name}. What would you like to know about our project?`
            : `Hey! I live on ${room.name} island. What would you like to know about the project?`}/>
        </p>
        {turns.map((turn, i) => (
          <div className="neighbour-turn" key={i}>
            <p className="visitor-line">
              <span className="sr-only">You asked </span>
              {turn.question}
            </p>
            <p className="neighbour-line">
              <span className="sr-only">{person.name} replied </span>
              <DialogueLine text={turn.answer} active={i === turns.length-1}/>
            </p>
          </div>
        ))}
      </div>
      <div className="neighbour-questions" aria-label="Suggested questions">
        {streetQuestions.map((question) => (
          <button key={question} onClick={() => ask(question)}>
            {question}
          </button>
        ))}
      </div>
      {coin}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(draft);
        }}
      >
        <MessageCircle size={16} aria-hidden="true" />
        <input
          aria-label={"Ask " + person.name + " a question"}
          placeholder="Ask your own question…"
          maxLength={360}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button aria-label="Send question" disabled={!draft.trim()}>
          <ArrowUp size={17} />
        </button>
      </form>
    </dialog>
  );
}
