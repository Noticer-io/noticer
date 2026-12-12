// The one Noticer name mark, used on every page: plain type, no drawn logo.
export function Wordmark({ className = "", size = 22 }: { className?: string; size?: number }) {
  return (
    <span
      className={`nt-wordmark ${className}`}
      style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: size, lineHeight: 1, letterSpacing: "-0.01em" }}
    >
      Noticer
    </span>
  );
}
