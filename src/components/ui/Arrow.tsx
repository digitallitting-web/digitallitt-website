export function Arrow({ className = "size-4", dir = "right" }: { className?: string; dir?: "right" | "down" | "up-right" }) {
  const r = { right: 0, down: 90, "up-right": -45 }[dir];
  return (
    <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: `${r}deg` }}>
      <path d="M3 10h14M11 4l6 6-6 6" />
    </svg>
  );
}
