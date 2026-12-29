import { LETTERS, OPEN_WIDTH, letterPath } from "@/lib/wordmark";

const paths = Array.from({ length: LETTERS }, (_, i) => letterPath(i, 1));

/** The Beemmainteriors name. It takes the text colour of its parent and the width it is given. */
export function Wordmark({ className = "", decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <svg
      viewBox={`0 -745 ${OPEN_WIDTH} 760`}
      className={`block h-auto fill-current ${className}`}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Beemmainteriors" })}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
