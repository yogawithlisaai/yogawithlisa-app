import { Art } from "./art";

/** "rise by yoga with lisa rose", with the rising sun tile. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5 lowercase" style={{ color: "var(--espresso)" }}>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 flex-none items-center justify-center rounded-[12px]"
        style={{ backgroundColor: "var(--burgundy)" }}
      >
        <Art name="sun" className="h-8 w-8" />
      </span>
      <span className="whitespace-nowrap leading-tight">
        <span className="block text-xl leading-none" style={{ letterSpacing: "0.04em" }}>rise</span>{" "}
        <span className="block text-xs" style={{ color: "var(--mocha)", fontWeight: 400 }}>by yoga with lisa rose</span>
      </span>
    </span>
  );
}
