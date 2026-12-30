"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useQueryClient } from "@tanstack/react-query";
import { Art, artForClass, type ArtName } from "@/components/rise/art";
import { localToday } from "@/lib/dates";
import { PRACTICE_LOGS_QUERY_KEY } from "../hooks/use-practice-logs";
import { BreathSheet } from "./breath-sheet";

const PROMPTS = ["Pick a class for me", "Recipe for focus", "I feel anxious", "Tell me about Bali"];

type Card = { key: string; href: string; art: ArtName; tag: string; title: string };

/** Turns what the guide looked up into tappable cards, so every suggestion opens a real screen. */
function cardsFor(message: UIMessage): Card[] {
  const cards: Card[] = [];
  for (const part of message.parts as any[]) {
    if (part.state !== "output-available") continue;
    if (part.type === "tool-suggestClasses") {
      for (const c of part.output.matches.slice(0, 3)) {
        cards.push({
          key: `class-${c.id}`,
          href: `/library/${c.id}`,
          art: artForClass(c.style),
          tag: `${c.style} · ${c.durationMinutes} min`,
          title: c.title,
        });
      }
    }
    if (part.type === "tool-suggestRecipes") {
      for (const r of part.output.matches) {
        cards.push({ key: `recipe-${r.id}`, href: `/recipes#${r.id}`, art: "drops", tag: "recipe", title: r.title });
      }
    }
    if (part.type === "tool-getRetreats") {
      for (const r of part.output.retreats) {
        cards.push({
          key: `retreat-${r.id}`,
          href: r.id === "bali-aethera" ? "/retreats/bali" : "/retreats",
          art: r.id === "bali-aethera" ? "rose" : "sprout",
          tag: r.location,
          title: r.title,
        });
      }
    }
  }
  return cards.filter((c, i) => cards.findIndex((x) => x.key === c.key) === i);
}

function breathingRounds(message: UIMessage): number | null {
  const part = (message.parts as any[]).findLast(
    (p) => p.type === "tool-startBreathing" && p.state === "output-available",
  );
  return part ? part.output.rounds : null;
}

function Bubble({ mine, children }: { mine?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] whitespace-pre-wrap break-words px-4 py-3 text-[0.9375rem] leading-relaxed ${
          mine ? "rounded-[22px] rounded-br-[6px]" : "rounded-[22px] rounded-bl-[6px]"
        }`}
        style={
          mine
            ? { backgroundColor: "var(--espresso)", color: "var(--paper)" }
            : { backgroundColor: "var(--chip)", color: "var(--espresso)" }
        }
      >
        {children}
      </div>
    </div>
  );
}

/** Home's conversation with Rise (MindShift). The breathing timer is free; the chat is for members. */
export function TalkToRise({ isMember }: { isMember: boolean }) {
  const qc = useQueryClient();
  const [input, setInput] = useState("");
  const [breathing, setBreathing] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const { messages, sendMessage, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: "/api/mindshift/chat", body: () => ({ today: localToday() }) }),
    // Rise may have logged a practice, so refresh streaks and history.
    onFinish: () => qc.invalidateQueries({ queryKey: PRACTICE_LOGS_QUERY_KEY }),
  });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, status]);

  function ask(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    if (!isMember) {
      setLocked(true);
      return;
    }
    sendMessage({ text: clean });
    setInput("");
  }

  return (
    <section aria-labelledby="talk-to-rise">
      <h2 id="talk-to-rise" className="tag">rise ~ your guide</h2>

      <div ref={log} role="log" aria-live="polite" className="mt-3 max-h-[52dvh] space-y-3 overflow-y-auto">
        <Bubble>
          Tell me how you feel or how your practice went. I can log it, pick a class or recipe, or breathe with you.
        </Bubble>
        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("").trim();
          const cards = m.role === "assistant" ? cardsFor(m) : [];
          const rounds = m.role === "assistant" ? breathingRounds(m) : null;
          return (
            <div key={m.id} className="space-y-2">
              {text && <Bubble mine={m.role === "user"}>{text}</Bubble>}
              {cards.map((c) => (
                <Link key={c.key} href={c.href} className="rise-row hover:bg-[var(--paper)]">
                  <span
                    className="flex h-12 w-12 flex-none items-center justify-center rounded-[14px]"
                    style={{ backgroundColor: "var(--blush)" }}
                  >
                    <Art name={c.art} className="h-9 w-9" />
                  </span>
                  <span className="min-w-0">
                    <span className="tag block">{c.tag}</span>
                    <span className="block leading-snug" style={{ fontWeight: 500 }}>{c.title}</span>
                  </span>
                </Link>
              ))}
              {rounds && (
                <button type="button" onClick={() => setBreathing(rounds)} className="rise-btn rise-btn-soft">
                  Start {rounds} {rounds === 1 ? "round" : "rounds"}
                </button>
              )}
            </div>
          );
        })}
        {status === "submitted" && <Bubble>One breath…</Bubble>}
      </div>

      {error && (
        <div role="alert" className="mt-3 flex items-center justify-between gap-3 text-sm" style={{ color: "var(--burgundy)" }}>
          <span>Rise couldn&rsquo;t answer just now.</span>
          <button type="button" className="rise-chip" onClick={() => regenerate()}>Try again</button>
        </div>
      )}

      {locked && (
        <div className="rise-card mt-3 p-5" style={{ backgroundColor: "var(--blush)" }}>
          <p style={{ fontWeight: 500 }}>Talking with Rise is part of membership.</p>
          <p className="mt-1 text-sm">Try it free for 7 days, then $16.99 a month. Card required, cancel anytime.</p>
          <Link href="/pricing" className="rise-btn mt-4 w-full">See membership</Link>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {/* 19 rounds of 16 seconds is just over 5 minutes. */}
        <button type="button" className="rise-chip" onClick={() => setBreathing(19)}>5 min breathwork</button>
        {messages.length === 0 &&
          PROMPTS.map((p) => (
            <button key={p} type="button" className="rise-chip" onClick={() => ask(p)}>{p}</button>
          ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-4 flex items-center gap-2 rounded-[22px] border py-2 pl-4 pr-2 focus-within:border-[var(--espresso)]"
        style={{ borderColor: "var(--color-line)" }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          aria-label="Talk to Rise"
          placeholder="Talk to Rise..."
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--muted)]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={busy || !input.trim()}
          className="flex h-11 w-11 flex-none items-center justify-center rounded-[14px] disabled:opacity-60"
          style={{ backgroundColor: "var(--wild-rose)" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </button>
      </form>
      <p className="mt-2 text-xs" style={{ color: "var(--muted)" }}>
        Rise is an AI guide, not medical care. Your messages are processed by Anthropic.
      </p>

      {breathing && <BreathSheet rounds={breathing} onClose={() => setBreathing(null)} />}
    </section>
  );
}
