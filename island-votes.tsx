import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, Layers3 } from "lucide-react";
import { height } from "../lib/world";

type VotedIsland = {
  id: string;
  name: string;
  score?: number;
  base?: number;
  vote?: number;
};
export function IslandVotes({
  island,
  member,
  signIn,
  save,
}: {
  island: VotedIsland;
  member: boolean | undefined;
  signIn: () => void;
  save: (id: string, value: number) => Promise<unknown>;
}) {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const score = island.score ?? island.base ?? 0;
  const tiles = height(score);
  async function cast(direction: number) {
    if (member === undefined) return;
    if (!member) return signIn();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await save(island.id, island.vote === direction ? 0 : direction);
    } catch {
      // The shared API displays the server's recovery message.
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="island-ballot" aria-label={"Vote on " + island.name}>
      <div className="ballot-buttons">
        <button
          type="button"
          aria-label="Upvote room"
          aria-pressed={island.vote === 1}
          disabled={busy || member === undefined}
          onClick={() => cast(1)}
        >
          <ArrowUp size={15} />
          Upvote
        </button>
        <button
          type="button"
          aria-label="Downvote room"
          aria-pressed={island.vote === -1}
          disabled={busy || member === undefined}
          onClick={() => cast(-1)}
        >
          <ArrowDown size={15} />
          Downvote
        </button>
      </div>
      <div className="ballot-score" role="status" aria-live="polite">
        <Layers3 size={15} aria-hidden="true" />
        <strong>
          {tiles} {tiles === 1 ? "tile" : "tiles"} high
        </strong>
        <span>
          {score} net {Math.abs(score) === 1 ? "vote" : "votes"}
        </span>
      </div>
      <small>One tile per 10 net votes. Next level at {tiles * 10}.</small>
    </section>
  );
}
