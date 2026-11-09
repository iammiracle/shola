// The diagonal hatch dividers from the old landing page, generated instead of
// 24 hand-written <line>s each. Rendered to static SVG (no client JS).
const OFFSETS = Array.from({ length: 24 }, (_, i) => 11 + i * 7)

export function Hatch({
  orientation,
  className,
}: {
  orientation: "vertical" | "horizontal"
  className?: string
}) {
  const vertical = orientation === "vertical"
  return (
    <svg
      className={className}
      viewBox={vertical ? "0 0 16 172" : "0 0 172 16"}
      fill="none"
      stroke="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {OFFSETS.map((offset) => (
        <line
          key={offset}
          y1="-0.5"
          x2="18.0278"
          y2="-0.5"
          transform={
            vertical
              ? `matrix(-0.83205 -0.5547 -0.5547 0.83205 15 ${offset})`
              : `matrix(-0.5547 0.83205 0.83205 0.5547 ${offset} 1)`
          }
        />
      ))}
    </svg>
  )
}
