import { ArrowLeft, ArrowRight } from "lucide-react";

export default function GlideControls({
  island,
  height,
  steer,
  land,
}: {
  island: string;
  height: number;
  steer: (direction: number) => void;
  land: () => void;
}) {
  return (
    <section className="glide-hud" aria-label={"Paragliding to " + island}>
      <div className="glide-instrument">
        <svg
          className="glide-emblem"
          width="36"
          height="36"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 19C5 3 34 2 37 18L32 15 26 16 20 14 13 16 8 15Z"
            fill="#f8a16e"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="m4 19 14 10m18-11L22 29m-9-13 6 12m7-12-5 12"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <circle cx="20" cy="29" r="2.2" fill="currentColor" />
          <path
            d="m19 33-2 3m5-3 2 3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <div className="glide-destination">
          <span>Gliding to</span>
          <strong>{island}</strong>
        </div>
        <div
          className="glide-altitude"
          role="meter"
          aria-label="Height above landing"
          aria-valuemin={0}
          aria-valuemax={17}
          aria-valuenow={height}
          aria-valuetext={height + " meters"}
        >
          {height}
          <small> m</small>
        </div>
      </div>
      <div className="glide-controls">
        <span className="glide-keys">
          <kbd>A</kbd>
          <kbd>D</kbd> steer <i>·</i> <kbd>W</kbd> dive <kbd>S</kbd> brake
        </span>
        <div className="glide-touch">
          {[-1, 1].map((direction) => {
            const Icon = direction < 0 ? ArrowLeft : ArrowRight;
            return (
              <button
                type="button"
                key={direction}
                aria-label={direction < 0 ? "Steer left" : "Steer right"}
                onPointerDown={(event) => {
                  if (!event.isPrimary) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  steer(direction);
                }}
                onLostPointerCapture={() => steer(0)}
              >
                <Icon size={18} />
              </button>
            );
          })}
        </div>
        <button type="button" className="glide-skip" onClick={land}>
          Land now
        </button>
      </div>
    </section>
  );
}
