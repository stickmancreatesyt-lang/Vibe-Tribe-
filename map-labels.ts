export type MapLabel = { x: number; y: number; width: number; height: number };

// Label centres stay close to their projected rooftops. On small screens use
// staggered rows and short leader lines so neighbouring names remain distinct.
export function arrangeMapLabels(
  labels: MapLabel[],
  width: number,
  height: number,
) {
  const placed: MapLabel[] = [];
  const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v));
  return labels.map((label) => {
    let best: MapLabel | undefined,
      bestCost = Infinity;
    search: for (const dy of [0, -1, 1, -2, 2, -3, 3, -4, 4])
      for (const dx of [0, -1, 1]) {
        const x = clamp(
          label.x + dx * 18,
          label.width / 2 + 4,
          width - label.width / 2 - 4,
        );
        const y = clamp(
          label.y + dy * (label.height + 4),
          label.height / 2 + 4,
          height - label.height / 2 - 4,
        );
        let cost = (x - label.x) ** 2 + (y - label.y) ** 2;
        for (const other of placed) {
          const overlapX =
            (label.width + other.width) / 2 + 4 - Math.abs(x - other.x);
          const overlapY =
            (label.height + other.height) / 2 + 3 - Math.abs(y - other.y);
          if (overlapX > 0 && overlapY > 0)
            cost += 1e5 + overlapX * overlapY * 30;
        }
        if (cost < bestCost) {
          bestCost = cost;
          best = { ...label, x, y };
        }
        if (cost === 0) break search;
      }
    placed.push(best!);
    return best!;
  });
}
