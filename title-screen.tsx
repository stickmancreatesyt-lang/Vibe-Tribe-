import { ArrowRight, ArrowUpRight } from "lucide-react";

const letters: Record<string, string[]> = {
  V: [
    "1100011",
    "1100011",
    "1100011",
    "1100011",
    "0110110",
    "0111110",
    "0011100",
  ],
  I: ["11111", "01110", "01110", "01110", "01110", "01110", "11111"],
  B: [
    "1111110",
    "1100011",
    "1100011",
    "1111110",
    "1100011",
    "1100011",
    "1111110",
  ],
  E: ["111111", "110000", "110000", "111110", "110000", "110000", "111111"],
  T: [
    "1111111",
    "1111111",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
    "0011100",
  ],
  R: [
    "1111110",
    "1100011",
    "1100011",
    "1111110",
    "1111000",
    "1101100",
    "1100110",
  ],
};
function Wordmark() {
  let x = 1;
  const glyphs = Array.from("VIBE TRIBE", (letter, i) => {
    if (letter === " ") {
      x += 3.6;
      return null;
    }
    const rows = letters[letter],
      start = x;
    x += rows[0].length + 1.8;
    const d = rows
      .flatMap((row, y) =>
        Array.from(row, (v, j) =>
          v === "1" ? "M" + (start + j) + " " + (1 + y) + "h1v1h-1z" : "",
        ),
      )
      .join("");
    return (
      <g key={i}>
        <path
          d={d}
          stroke="#101010"
          strokeWidth=".99"
          strokeLinejoin="miter"
          transform="translate(0 .28)"
        />
        <path d={d} fill={i < 4 ? "#101010" : "#83ea39"} />
      </g>
    );
  });
  return (
    <svg viewBox={"0 0 " + x + " 9.2"} aria-hidden="true">
      {glyphs}
    </svg>
  );
}

export function TitleScreen({ start }: { start: () => void }) {
  return (
    <section className="sky-opening" aria-labelledby="sky-headline">
      <div className="sky-weather" aria-hidden="true"><div className="sky-clouds">
        {["distant", "high", "west", "east", "horizon", "left", "right"].map((position, i) => (
          <img key={position} className={`sky-cloud cloud-${position}`}
            src={i % 2 ? "/arrival/billow.webp" : "/arrival/bank.webp"} alt="" draggable={false} />
        ))}
      </div></div>
      <header className="sky-mast">
        <span className="sky-brand" role="img" aria-label="Vibe Tribe"><Wordmark /></span>
        <a href="/studio">Build an island <ArrowUpRight aria-hidden="true" size={16}/></a>
      </header>
      <h1 id="sky-headline">
        <span className="sky-first"><span>CAN I</span>{" "}<span>SHOW YOU</span></span>{" "}
        <span className="sky-last">MY PROJECT<span className="sky-question">?</span></span>
      </h1>
      <button type="button" onClick={start} className="sky-start">
        Start <span><ArrowRight aria-hidden="true" size={16}/></span>
      </button>
    </section>
  );
}
