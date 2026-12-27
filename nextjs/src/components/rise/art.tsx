/**
 * The Rise art set: round, thick, simple shapes. Same drawings as the approved Rise mockup.
 * Reuse these; don't redraw them or add photos of stock/AI people in their place.
 */
export type ArtName = "sun" | "rose" | "rose-blush" | "sprout" | "drops" | "breath";

const petals = (fill: string) => (
  <>
    <circle cx="50" cy="28" r="17" fill={fill} />
    <circle cx="71" cy="44" r="17" fill={fill} />
    <circle cx="63" cy="69" r="17" fill={fill} />
    <circle cx="37" cy="69" r="17" fill={fill} />
    <circle cx="29" cy="44" r="17" fill={fill} />
  </>
);

const SHAPES: Record<ArtName, React.ReactNode> = {
  sun: (
    <>
      <g stroke="#F3E1DE" strokeWidth="7" strokeLinecap="round">
        <path d="M50 20V28" />
        <path d="M24 32L30 38" />
        <path d="M76 32L70 38" />
      </g>
      <path d="M22 70A28 28 0 0 1 78 70Z" fill="#AD8A6B" />
      <path d="M32 70A18 18 0 0 1 68 70Z" fill="#CDA6A1" />
      <path d="M16 78H84" stroke="#F3E1DE" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  rose: (
    <>
      {petals("#CDA6A1")}
      <circle cx="50" cy="51" r="15" fill="#7A2E3A" />
      <circle cx="50" cy="51" r="6" fill="#AD8A6B" />
    </>
  ),
  "rose-blush": (
    <>
      {petals("#F3E1DE")}
      <circle cx="50" cy="51" r="14" fill="#CDA6A1" />
      <circle cx="50" cy="51" r="6" fill="#7A2E3A" />
    </>
  ),
  sprout: (
    <>
      <path d="M50 86V46" stroke="#253E3F" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="36" cy="44" rx="15" ry="9" transform="rotate(-30 36 44)" fill="#9BB5A3" />
      <ellipse cx="64" cy="36" rx="15" ry="9" transform="rotate(30 64 36)" fill="#253E3F" />
      <circle cx="50" cy="86" r="5" fill="#8A5E45" />
    </>
  ),
  drops: (
    <>
      <path d="M50 50C40 40 35 30 39 22A12.5 12.5 0 0 1 61 22C65 30 60 40 50 50Z" fill="#D9BB9E" />
      <path d="M50 50C60 60 65 70 61 78A12.5 12.5 0 0 1 39 78C35 70 40 60 50 50Z" fill="#8A5E45" />
    </>
  ),
  breath: (
    <>
      <g fill="none" strokeLinecap="round" strokeWidth="7">
        <path d="M14 38H58A10 10 0 1 0 48 28" stroke="#CDA6A1" />
        <path d="M14 56H72A11 11 0 1 1 61 67" stroke="#7A2E3A" />
        <path d="M14 74H44" stroke="#D9BB9E" />
      </g>
      <circle cx="80" cy="30" r="5" fill="#AD8A6B" />
      <circle cx="58" cy="82" r="4" fill="#CDA6A1" />
    </>
  ),
};

export function Art({ name, className = "" }: { name: ArtName; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      {SHAPES[name]}
    </svg>
  );
}

/** Picks the art shown for a class until it has its own photo. */
export function artForClass(style: string | null | undefined): ArtName {
  const s = (style ?? "").toLowerCase();
  if (/breath|pranayama/.test(s)) return "breath";
  if (/yin|restor|gentle/.test(s)) return "rose";
  if (/medit|mindful/.test(s)) return "drops";
  return "sprout";
}
