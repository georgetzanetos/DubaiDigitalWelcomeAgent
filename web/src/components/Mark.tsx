// The folded-palm mark: four paper folds either side of a crease (brand kit page 3).
const PATH =
  "M0 4.8 20.16 17.28V31.68L0 19.2Z M24.96 15.36 48 0V14.4L24.96 29.76Z M24.96 34.56 48 19.2V32.64L24.96 48Z M0 24 20.16 36.48V48L0 35.52Z";

export function Mark({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={PATH} />
    </svg>
  );
}

/** App icon and chat avatar: the mark in Honey Cream on a Deep Teal tile. */
export function MarkTile({ size = 38, className = "" }: { size?: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-deep-teal text-honey ${className}`}
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
    >
      <Mark size={Math.round(size * 0.55)} />
    </span>
  );
}
