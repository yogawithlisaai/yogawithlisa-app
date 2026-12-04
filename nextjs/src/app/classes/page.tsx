import { redirect } from "next/navigation";

/** /classes was renamed to /library — keep old links, bookmarks, and emails working. */
export default function ClassesRedirect({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const qs = new URLSearchParams(
    Object.entries(searchParams).flatMap(([key, value]): [string, string][] =>
      value === undefined ? [] : Array.isArray(value) ? value.map((v) => [key, v]) : [[key, value]],
    ),
  ).toString();
  redirect(qs ? `/library?${qs}` : "/library");
}
