// The logo: a small RFM grid, strongest top right where the best customers sit, and the name.
// Pressing it goes to the start screen.

// [x, y, fill] for each square: top rows bought recently, right columns often. Literal class
// names so Tailwind generates them.
const cells = [
  [0, 0, 'fill-heat-3'],
  [7, 0, 'fill-heat-4'],
  [14, 0, 'fill-heat-5'],
  [0, 7, 'fill-heat-2'],
  [7, 7, 'fill-heat-3'],
  [14, 7, 'fill-heat-4'],
  [0, 14, 'fill-heat-2'],
  [7, 14, 'fill-heat-2'],
  [14, 14, 'fill-heat-3'],
] as const;

export function Logo({ onHome }: { onHome(): void }) {
  return (
    <button
      type="button"
      aria-label="RFM Matrix: start screen"
      onClick={onHome}
      className="flex items-center gap-2 rounded-control font-semibold hover:text-action-text"
    >
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20">
        {cells.map(([x, y, fill]) => (
          <rect key={`${x},${y}`} x={x} y={y} width="6" height="6" rx="1.5" className={fill} />
        ))}
      </svg>
      RFM Matrix
    </button>
  );
}
