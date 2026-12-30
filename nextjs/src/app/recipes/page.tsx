"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/rise/app-shell";
import { Sheet } from "@/components/rise/sheet";
import { MembershipSection } from "@/components/membership-section";

type Recipe = {
  id: string;
  title: string;
  photo: string;
  tags: string[];
  description: string;
  ingredients?: string[];
  steps?: string[];
};

function scrollToMembership() {
  document.getElementById("membership")?.scrollIntoView({ behavior: "smooth" });
}

export default function Recipes() {
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [open, setOpen] = useState<Recipe | null>(null);

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["recipes"],
    queryFn: async () => {
      const res = await fetch("/api/recipes");
      if (!res.ok) throw new Error("Could not load recipes");
      return res.json() as Promise<{ recipes: Recipe[]; isMember: boolean }>;
    },
  });
  const recipes = data?.recipes ?? [];
  const isMember = data?.isMember ?? false;
  const allTags = Array.from(new Set(recipes.flatMap((r) => r.tags))).sort();

  const filtered = useMemo(() => {
    if (activeTags.length === 0) return recipes;
    return recipes.filter((r) => activeTags.every((t) => r.tags.includes(t)));
  }, [recipes, activeTags]);

  // Rise links to a recipe as /recipes#id. Open it once the list has loaded.
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !data) return;
    opened.current = true;
    const wanted = data.recipes.find((r) => r.id === window.location.hash.slice(1));
    if (wanted && data.isMember) setOpen(wanted);
  }, [data]);

  function toggleTag(tag: string) {
    setActiveTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  function handleOpen(r: Recipe) {
    if (!isMember) {
      scrollToMembership();
      return;
    }
    setOpen(r);
  }

  return (
    <AppShell>
      <h1 className="text-4xl sm:text-5xl">recipes</h1>
      <p className="mt-2 max-w-md" style={{ color: "var(--muted)" }}>
        Plant-rich food to go with your practice.
        {data && !isMember && " Ingredients and steps are part of membership."}
      </p>

      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {allTags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-pressed={activeTags.includes(tag)}
            onClick={() => toggleTag(tag)}
            className="rise-chip whitespace-nowrap"
          >
            {tag}
          </button>
        ))}
      </div>

      {isError ? (
        <div className="rise-card mt-6 p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
          <p>Recipes didn&rsquo;t load.</p>
          <button type="button" className="rise-btn mt-5" onClick={() => refetch()}>Try again</button>
        </div>
      ) : isPending ? (
        <p className="mt-6" style={{ color: "var(--muted)" }}>Loading…</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
          {filtered.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => handleOpen(r)} className="w-full text-left">
                <img
                  src={r.photo}
                  alt=""
                  loading="lazy"
                  className="aspect-square w-full rounded-[22px] object-cover"
                  style={{ backgroundColor: "var(--blush)" }}
                />
                <span className="mt-2.5 block leading-snug" style={{ fontWeight: 500 }}>{r.title}</span>
                <span className="tag mt-1 block">{r.tags.slice(0, 2).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!isPending && !isError && filtered.length === 0 && (
        <p className="py-12 text-center" style={{ color: "var(--muted)" }}>No recipes match those filters yet.</p>
      )}

      {data && !isMember && <div className="mt-12"><MembershipSection /></div>}

      {open && (
        <Sheet title={open.title} onClose={() => setOpen(null)}>
          <img src={open.photo} alt="" className="aspect-[4/3] w-full rounded-[22px] object-cover" />
          <p className="tag mt-4">{open.tags.join(" · ")}</p>
          <p className="mt-2">{open.description}</p>
          <h3 className="mt-6 text-xl">ingredients</h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">{open.ingredients?.map((i, n) => <li key={n}>{i}</li>)}</ul>
          <h3 className="mt-6 text-xl">steps</h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5">{open.steps?.map((i, n) => <li key={n}>{i}</li>)}</ol>
        </Sheet>
      )}
    </AppShell>
  );
}
