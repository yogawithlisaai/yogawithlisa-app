"use client";

import { useState } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Art } from "@/components/rise/art";
import { Sheet } from "@/components/rise/sheet";
import { useSession } from "@/lib/use-session";
import * as api from "./api";
import type { Comment, Filter, Member, Post, Target, Topic } from "./api";

const FILTERS: { id: Filter; label: string; hostOnly?: boolean }[] = [
  { id: "all", label: "For you" },
  { id: "questions", label: "Questions" },
  { id: "events", label: "Events" },
  { id: "saved", label: "Saved" },
  { id: "reports", label: "Reports", hostOnly: true },
];

const EMPTY: Record<Filter, string> = {
  all: "It's quiet in here. Be the first to say hello.",
  questions: "No questions yet. Ask the first one.",
  events: "No events posted yet.",
  saved: "Posts you save will show up here.",
  reports: "Nothing to review.",
};

const fieldClass =
  "w-full rounded-[18px] border border-[var(--color-line)] bg-white px-4 py-3 text-base text-[var(--espresso)] placeholder:text-[var(--muted)]";

function ErrorText({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="mt-3 text-sm" style={{ color: "var(--burgundy)" }}>{children}</p>;
}

function Avatar({ member }: { member: Member }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-base"
      style={{
        fontWeight: 500,
        backgroundColor: member.is_host ? "var(--burgundy)" : "var(--blush)",
        color: member.is_host ? "var(--blush)" : "var(--burgundy)",
      }}
    >
      {member.display_name.trim()[0]?.toUpperCase()}
    </span>
  );
}

function Byline({ member, meta }: { member: Member; meta: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate" style={{ fontWeight: 500 }}>
        {member.display_name}
        {member.is_host && (
          <span
            className="tag ml-2 rounded-[8px] px-1.5 py-0.5"
            style={{ backgroundColor: "var(--blush)", color: "var(--burgundy)" }}
          >
            host
          </span>
        )}
      </span>
      <span className="block text-sm" style={{ color: "var(--muted)" }}>{meta}</span>
    </span>
  );
}

function MoreButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="-mr-2 flex h-11 w-11 flex-none items-center justify-center rounded-full"
      style={{ color: "var(--muted)" }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" />
      </svg>
    </button>
  );
}

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinejoin: "round" } as const;

function JoinCard({ userId, suggested, onJoined }: { userId: string; suggested: string; onJoined: () => void }) {
  const { supabase } = useSession();
  const [name, setName] = useState(suggested);
  const [agreed, setAgreed] = useState(false);
  const join = useMutation({ mutationFn: () => api.join(supabase, userId, name), onSuccess: onJoined });
  return (
    <form
      className="mx-auto mt-8 max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        join.mutate();
      }}
    >
      <div className="rise-card flex h-52 items-center justify-center" style={{ backgroundColor: "var(--evergreen)" }}>
        <Art name="rose-blush" className="h-44 w-44" />
      </div>
      <h2 className="mt-6 text-2xl">join the wild roses</h2>
      <p className="mt-2" style={{ color: "#5a463b" }}>
        A place to share your practice, ask questions, and cheer each other on.
      </p>
      <label className="mt-6 block">
        <span className="block" style={{ fontWeight: 500 }}>Your name in the community</span>
        <span className="mb-2 block text-sm" style={{ color: "var(--muted)" }}>
          Other members will see this. It doesn&rsquo;t have to be your full name.
        </span>
        <input
          required
          minLength={2}
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={fieldClass}
        />
      </label>
      <ul className="mt-6 list-disc space-y-1.5 pl-5" style={{ color: "#5a463b" }}>
        <li>Be kind. Everyone starts somewhere.</li>
        <li>Share your own experience, not medical advice.</li>
        <li>What members share here stays here.</li>
        <li>No spam or selling.</li>
        <li>Members are 18 or older.</li>
      </ul>
      <label className="mt-5 flex min-h-[44px] items-center gap-3">
        <input
          type="checkbox"
          required
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="h-5 w-5 accent-[#7a2e3a]"
        />
        I&rsquo;ll follow these guidelines
      </label>
      {join.isError && <ErrorText>{join.error.message}</ErrorText>}
      <button type="submit" disabled={join.isPending} className="rise-btn mt-5 w-full disabled:opacity-60">
        {join.isPending ? "Joining..." : "Join the community"}
      </button>
    </form>
  );
}

function Composer({ me, onClose, onPosted }: { me: Member; onClose: () => void; onPosted: () => void }) {
  const { supabase } = useSession();
  const [topic, setTopic] = useState<Topic>("Practice");
  const [body, setBody] = useState("");
  const post = useMutation({
    mutationFn: () => api.createPost(supabase, me.user_id, topic, body),
    onSuccess: onPosted,
  });
  return (
    <Sheet title="new post" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) post.mutate();
        }}
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Topic">
          {api.TOPICS.filter((t) => t !== "Event" || me.is_host).map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)} className="rise-chip">
              {t}
            </button>
          ))}
        </div>
        <textarea
          required
          autoFocus
          rows={6}
          maxLength={2000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-label="Your post"
          placeholder={topic === "Question" ? "What would you like to ask?" : "How was your practice today?"}
          className={`${fieldClass} mt-4 resize-none`}
        />
        {post.isError && <ErrorText>{post.error.message}</ErrorText>}
        <button type="submit" disabled={post.isPending || !body.trim()} className="rise-btn mt-3 w-full disabled:opacity-60">
          {post.isPending ? "Posting..." : "Post"}
        </button>
      </form>
    </Sheet>
  );
}

function ActionsSheet({ me, target, onClose, onChanged }: { me: Member; target: Target; onClose: () => void; onChanged: () => void }) {
  const { supabase } = useSession();
  const [step, setStep] = useState<"menu" | "report" | "block" | "delete" | "reported">("menu");
  const mine = target.author.user_id === me.user_id;
  const run = useMutation({ mutationFn: (fn: () => Promise<void>) => fn() });
  const done = () => {
    onChanged();
    onClose();
  };
  const row = "flex min-h-[52px] w-full items-center border-b text-left disabled:opacity-60";
  const rowStyle = { borderColor: "var(--hairline)" };
  const titles = { menu: `${target.kind} options`, report: "what's wrong?", block: "block member?", delete: "delete this?", reported: "thank you" };

  return (
    <Sheet key={step} title={titles[step]} onClose={onClose}>
      {step === "menu" && (
        <>
          {!mine && (
            <>
              <button type="button" className={row} style={rowStyle} onClick={() => setStep("report")}>Report {target.kind}</button>
              <button type="button" className={row} style={rowStyle} onClick={() => setStep("block")}>
                Block {target.author.display_name}
              </button>
            </>
          )}
          {me.is_host && !mine && (
            <button
              type="button"
              className={row}
              style={rowStyle}
              disabled={run.isPending}
              onClick={() => run.mutate(() => api.moderate(supabase, target, !target.hidden), { onSuccess: done })}
            >
              {target.hidden ? "Show to members again" : "Hide from members"}
            </button>
          )}
          {(mine || me.is_host) && (
            <button type="button" className={row} style={{ ...rowStyle, color: "var(--burgundy)" }} onClick={() => setStep("delete")}>
              Delete {target.kind}
            </button>
          )}
        </>
      )}
      {step === "report" &&
        api.REPORT_REASONS.map((reason) => (
          <button
            key={reason}
            type="button"
            className={row}
            style={rowStyle}
            disabled={run.isPending}
            onClick={() =>
              run.mutate(() => api.report(supabase, me.user_id, target, reason), { onSuccess: () => setStep("reported") })
            }
          >
            {reason}
          </button>
        ))}
      {step === "reported" && (
        <>
          <p>Lisa will review this {target.kind}. You can also block this member so you don&rsquo;t see each other&rsquo;s posts.</p>
          <button type="button" className="rise-btn mt-5 w-full" onClick={onClose}>Done</button>
        </>
      )}
      {step === "block" && (
        <>
          <p>You and {target.author.display_name} won&rsquo;t see each other&rsquo;s posts or comments. They won&rsquo;t be told.</p>
          <button
            type="button"
            className="rise-btn mt-5 w-full disabled:opacity-60"
            disabled={run.isPending}
            onClick={() => run.mutate(() => api.block(supabase, me.user_id, target.author.user_id), { onSuccess: done })}
          >
            Block {target.author.display_name}
          </button>
        </>
      )}
      {step === "delete" && (
        <>
          <p>This {target.kind} will be gone for good{target.kind === "post" ? ", along with its comments" : ""}.</p>
          <button
            type="button"
            className="rise-btn mt-5 w-full disabled:opacity-60"
            disabled={run.isPending}
            onClick={() => run.mutate(() => api.remove(supabase, target), { onSuccess: done })}
          >
            Delete {target.kind}
          </button>
        </>
      )}
      {run.isError && <ErrorText>{(run.error as Error).message}</ErrorText>}
    </Sheet>
  );
}

function CommentsSheet({ me, post, onClose, onChanged }: { me: Member; post: Post; onClose: () => void; onChanged: () => void }) {
  const { supabase } = useSession();
  const qc = useQueryClient();
  const [body, setBody] = useState("");
  const [acting, setActing] = useState<Comment | null>(null);
  const key = ["community", "comments", post.id];
  const comments = useQuery({ queryKey: key, queryFn: () => api.getComments(supabase, post.id) });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key });
    onChanged();
  };
  const add = useMutation({
    mutationFn: () => api.addComment(supabase, me.user_id, post.id, body),
    onSuccess: () => {
      setBody("");
      refresh();
    },
  });
  return (
    <Sheet title="comments" onClose={onClose}>
      <p className="whitespace-pre-wrap break-words rounded-[18px] p-4" style={{ backgroundColor: "var(--paper)" }}>{post.body}</p>
      <div className="mt-4">
        {comments.isPending && <p style={{ color: "var(--muted)" }}>Loading comments...</p>}
        {comments.isError && <ErrorText>{comments.error.message}</ErrorText>}
        {comments.data?.length === 0 && <p style={{ color: "var(--muted)" }}>No comments yet. Say something kind.</p>}
        <ul className="space-y-4">
          {comments.data?.map((c) => (
            <li key={c.id}>
              <div className="flex items-center gap-3">
                <Avatar member={c.author} />
                <Byline member={c.author} meta={timeMeta(c)} />
                <MoreButton label={`Options for ${c.author.display_name}'s comment`} onClick={() => setActing(c)} />
              </div>
              <p className="whitespace-pre-wrap break-words pl-14">{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
      <form
        className="mt-5 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (body.trim()) add.mutate();
        }}
      >
        <textarea
          rows={1}
          maxLength={1000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-label="Add a comment"
          placeholder="Add a comment"
          className={`${fieldClass} min-w-0 flex-1 resize-none`}
        />
        <button type="submit" disabled={add.isPending || !body.trim()} className="rise-btn rise-btn-soft disabled:opacity-60">
          Send
        </button>
      </form>
      {add.isError && <ErrorText>{add.error.message}</ErrorText>}
      {acting && (
        <ActionsSheet
          me={me}
          target={{ kind: "comment", id: acting.id, author: acting.author, hidden: !!acting.hidden_at }}
          onClose={() => setActing(null)}
          onChanged={refresh}
        />
      )}
    </Sheet>
  );
}

const timeMeta = (x: { created_at: string; hidden_at: string | null }, topic?: string) =>
  [api.timeAgo(x.created_at), topic, x.hidden_at ? "Hidden from members" : null].filter(Boolean).join(" · ");

function PostCard({ me, post, onOpen, onActions, onChanged }: { me: Member; post: Post; onOpen: () => void; onActions: () => void; onChanged: () => void }) {
  const { supabase } = useSession();
  // Shown at once on tap; the refetch that follows settles it.
  const [liked, setLiked] = useState(post.liked);
  const [saved, setSaved] = useState(post.saved);
  const likes = post.likes + (liked === post.liked ? 0 : liked ? 1 : -1);
  const like = useMutation({
    mutationFn: (on: boolean) => api.toggle(supabase, "community_likes", me.user_id, post.id, on),
    onMutate: setLiked,
    onError: (_e, on) => setLiked(!on),
    onSuccess: onChanged,
  });
  const save = useMutation({
    mutationFn: (on: boolean) => api.toggle(supabase, "community_saves", me.user_id, post.id, on),
    onMutate: setSaved,
    onError: (_e, on) => setSaved(!on),
    onSuccess: onChanged,
  });
  const action = "flex min-h-[44px] items-center gap-2 rounded-[14px] px-2 text-sm";
  return (
    <article className="rounded-[28px] border bg-white p-4 sm:p-5" style={{ borderColor: "var(--hairline)" }}>
      <div className="flex items-center gap-3">
        <Avatar member={post.author} />
        <Byline member={post.author} meta={timeMeta(post, post.topic)} />
        <MoreButton label={`Options for ${post.author.display_name}'s post`} onClick={onActions} />
      </div>
      <p className="mt-3 whitespace-pre-wrap break-words text-base">{post.body}</p>
      <div className="-mx-2 mt-2 flex gap-2" style={{ color: "var(--muted)" }}>
        <button
          type="button"
          aria-pressed={liked}
          aria-label={`Like, ${likes} so far`}
          disabled={like.isPending}
          onClick={() => like.mutate(!liked)}
          className={action}
          style={liked ? { color: "var(--burgundy)" } : undefined}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" {...line} fill={liked ? "currentColor" : "none"} aria-hidden="true">
            <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />
          </svg>
          {likes}
        </button>
        <button type="button" aria-label={`Comments, ${post.comments}`} onClick={onOpen} className={action}>
          <svg width="20" height="20" viewBox="0 0 24 24" {...line} aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" /></svg>
          {post.comments}
        </button>
        <button
          type="button"
          aria-pressed={saved}
          aria-label="Save post"
          disabled={save.isPending}
          onClick={() => save.mutate(!saved)}
          className={`${action} ml-auto`}
          style={saved ? { color: "var(--burgundy)" } : undefined}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" {...line} fill={saved ? "currentColor" : "none"} aria-hidden="true">
            <path d="M6 3h12v18l-6-4-6 4z" />
          </svg>
        </button>
      </div>
    </article>
  );
}

function Reports({ onReview }: { onReview: (t: Target) => void }) {
  const { supabase } = useSession();
  const reports = useQuery({ queryKey: ["community", "reports"], queryFn: () => api.getReports(supabase) });
  if (reports.isPending) return <p style={{ color: "var(--muted)" }}>Loading reports...</p>;
  if (reports.isError) return <ErrorText>{reports.error.message}</ErrorText>;
  if (reports.data.length === 0) return <Empty filter="reports" />;
  return (
    <ul className="space-y-4">
      {reports.data.map((r) => (
        <li key={r.id} className="rounded-[28px] border p-5" style={{ borderColor: "var(--hairline)" }}>
          <p className="tag" style={{ color: "var(--burgundy)" }}>{r.reason}</p>
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {r.target.author.display_name}&rsquo;s {r.target.kind}, reported {api.timeAgo(r.created_at)}
          </p>
          <p className="mt-2 whitespace-pre-wrap break-words">{r.body}</p>
          <ReviewButtons target={r.target} onReview={onReview} />
        </li>
      ))}
    </ul>
  );
}

function ReviewButtons({ target, onReview }: { target: Target; onReview: (t: Target) => void }) {
  const { supabase } = useSession();
  const decide = useMutation({
    mutationFn: (hide: boolean) => api.moderate(supabase, target, hide),
    onSuccess: () => onReview(target),
  });
  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={decide.isPending} onClick={() => decide.mutate(true)} className="rise-btn disabled:opacity-60">Hide it</button>
        <button type="button" disabled={decide.isPending} onClick={() => decide.mutate(false)} className="rise-btn rise-btn-soft disabled:opacity-60">Keep it</button>
      </div>
      {decide.isError && <ErrorText>{decide.error.message}</ErrorText>}
    </>
  );
}

function Empty({ filter }: { filter: Filter }) {
  return (
    <div className="rise-card p-8 text-center" style={{ backgroundColor: "var(--paper)" }}>
      <Art name="rose" className="mx-auto w-24" />
      <p className="mt-3">{EMPTY[filter]}</p>
    </div>
  );
}

function Feed({ me }: { me: Member }) {
  const { supabase } = useSession();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [composing, setComposing] = useState(false);
  const [open, setOpen] = useState<Post | null>(null);
  const [acting, setActing] = useState<Target | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ["community"] });

  const feed = useInfiniteQuery({
    queryKey: ["community", "posts", filter],
    queryFn: ({ pageParam }) => api.getPosts(supabase, me.user_id, filter, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => (last.length === api.PAGE_SIZE ? last[last.length - 1].created_at : undefined),
    enabled: filter !== "reports",
  });
  const posts = feed.data?.pages.flat() ?? [];

  return (
    <div className="mx-auto max-w-2xl">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl">community</h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>Hello, wild roses.</p>
        </div>
        <button
          type="button"
          aria-label="New post"
          onClick={() => setComposing(true)}
          className="flex h-14 w-14 flex-none items-center justify-center rounded-[18px]"
          style={{ backgroundColor: "var(--espresso)", color: "var(--blush)" }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </header>

      <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {FILTERS.filter((f) => !f.hostOnly || me.is_host).map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)} className="rise-chip whitespace-nowrap">
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {filter === "reports" ? (
          <Reports onReview={refresh} />
        ) : feed.isPending ? (
          <div className="h-40 animate-pulse rounded-[28px]" style={{ backgroundColor: "var(--chip)" }} aria-label="Loading posts" />
        ) : feed.isError ? (
          <div className="text-center">
            <ErrorText>The community didn&rsquo;t load.</ErrorText>
            <button type="button" onClick={() => feed.refetch()} className="rise-btn mt-4">Try again</button>
          </div>
        ) : posts.length === 0 ? (
          <Empty filter={filter} />
        ) : (
          <div className="space-y-4">
            {posts.map((p) => (
              <PostCard
                key={p.id}
                me={me}
                post={p}
                onOpen={() => setOpen(p)}
                onActions={() => setActing({ kind: "post", id: p.id, author: p.author, hidden: !!p.hidden_at })}
                onChanged={refresh}
              />
            ))}
            {feed.hasNextPage && (
              <button type="button" disabled={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()} className="rise-btn rise-btn-soft w-full disabled:opacity-60">
                {feed.isFetchingNextPage ? "Loading..." : "Show more"}
              </button>
            )}
          </div>
        )}
      </div>

      {composing && (
        <Composer
          me={me}
          onClose={() => setComposing(false)}
          onPosted={() => {
            setComposing(false);
            setFilter("all");
            refresh();
          }}
        />
      )}
      {open && <CommentsSheet me={me} post={open} onClose={() => setOpen(null)} onChanged={refresh} />}
      {acting && <ActionsSheet me={me} target={acting} onClose={() => setActing(null)} onChanged={refresh} />}
    </div>
  );
}

export function Community({ userId, suggestedName }: { userId: string; suggestedName: string }) {
  const { supabase } = useSession();
  const me = useQuery({ queryKey: ["community", "me", userId], queryFn: () => api.getMe(supabase, userId) });
  if (me.isPending) return <p style={{ color: "var(--muted)" }}>Loading...</p>;
  if (me.isError) {
    return (
      <div className="text-center">
        <ErrorText>The community didn&rsquo;t load.</ErrorText>
        <button type="button" onClick={() => me.refetch()} className="rise-btn mt-4">Try again</button>
      </div>
    );
  }
  if (!me.data) {
    return (
      <>
        <h1 className="mx-auto max-w-md text-4xl sm:text-5xl">community</h1>
        <JoinCard userId={userId} suggested={suggestedName} onJoined={() => me.refetch()} />
      </>
    );
  }
  return <Feed me={me.data} />;
}
