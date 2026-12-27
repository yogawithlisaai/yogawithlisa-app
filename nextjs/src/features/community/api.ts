import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Community reads and writes go straight to Supabase as the signed-in member. Who can see or do
 * what is enforced by RLS and column grants in supabase/migrations/0007_community.sql, so nothing
 * here is a security boundary.
 */
export const TOPICS = ["Practice", "Question", "Win", "Event"] as const;
export type Topic = (typeof TOPICS)[number];
export const REPORT_REASONS = ["Unkind or unsafe", "Spam or selling", "Medical misinformation", "Something else"] as const;
export type Filter = "all" | "questions" | "events" | "saved" | "reports";

export type Member = { user_id: string; display_name: string; is_host: boolean };
export type Post = {
  id: number;
  topic: Topic;
  body: string;
  created_at: string;
  hidden_at: string | null;
  author: Member;
  likes: number;
  comments: number;
  liked: boolean;
  saved: boolean;
};
export type Comment = { id: number; body: string; created_at: string; hidden_at: string | null; author: Member };

export const PAGE_SIZE = 20;
const AUTHOR = "author:community_profiles!community_posts_author_id_fkey(user_id,display_name,is_host)";
const POST_COLUMNS = `id,topic,body,created_at,hidden_at,${AUTHOR},likes:community_likes(count),comments:community_comments(count)`;

function fail(error: { message: string; code?: string } | null) {
  if (!error) return;
  if (error.message.includes("community_rate_limit")) {
    throw new Error("That's a lot at once. Take a breath and try again in a few minutes.");
  }
  if (error.code === "23505") throw new Error("duplicate");
  throw new Error("Something went wrong. Please try again.");
}

export async function getMe(db: SupabaseClient, userId: string): Promise<Member | null> {
  const { data, error } = await db
    .from("community_profiles")
    .select("user_id,display_name,is_host")
    .eq("user_id", userId)
    .maybeSingle();
  fail(error);
  return data;
}

export async function join(db: SupabaseClient, userId: string, displayName: string) {
  const { error } = await db.from("community_profiles").insert({ user_id: userId, display_name: displayName.trim() });
  if (error?.code === "23505") throw new Error("That name is taken. Try adding an initial.");
  fail(error);
}

export async function getPosts(db: SupabaseClient, userId: string, filter: Filter, before?: string): Promise<Post[]> {
  let ids: number[] | null = null;
  if (filter === "saved") {
    const { data, error } = await db.from("community_saves").select("post_id").eq("user_id", userId);
    fail(error);
    ids = (data ?? []).map((r) => r.post_id);
    if (ids.length === 0) return [];
  }

  let query = db.from("community_posts").select(POST_COLUMNS).order("created_at", { ascending: false }).limit(PAGE_SIZE);
  if (ids) query = query.in("id", ids);
  if (filter === "questions") query = query.eq("topic", "Question");
  if (filter === "events") query = query.eq("topic", "Event");
  if (before) query = query.lt("created_at", before);
  const { data, error } = await query;
  fail(error);
  const rows = (data ?? []) as any[];
  if (rows.length === 0) return [];

  const postIds = rows.map((r) => r.id);
  const [likes, saves] = await Promise.all([
    db.from("community_likes").select("post_id").eq("user_id", userId).in("post_id", postIds),
    db.from("community_saves").select("post_id").eq("user_id", userId).in("post_id", postIds),
  ]);
  const liked = new Set((likes.data ?? []).map((r) => r.post_id));
  const saved = new Set((saves.data ?? []).map((r) => r.post_id));
  return rows.map((r) => ({
    ...r,
    likes: r.likes[0]?.count ?? 0,
    comments: r.comments[0]?.count ?? 0,
    liked: liked.has(r.id),
    saved: saved.has(r.id),
  }));
}

export async function createPost(db: SupabaseClient, userId: string, topic: Topic, body: string) {
  const { error } = await db.from("community_posts").insert({ author_id: userId, topic, body: body.trim() });
  fail(error);
}

export async function toggle(
  db: SupabaseClient,
  table: "community_likes" | "community_saves",
  userId: string,
  postId: number,
  on: boolean,
) {
  const { error } = on
    ? await db.from(table).insert({ post_id: postId, user_id: userId })
    : await db.from(table).delete().eq("post_id", postId).eq("user_id", userId);
  if (error?.code === "23505") return; // already on, e.g. from another tab
  fail(error);
}

export async function getComments(db: SupabaseClient, postId: number): Promise<Comment[]> {
  const { data, error } = await db
    .from("community_comments")
    .select("id,body,created_at,hidden_at,author:community_profiles!community_comments_author_id_fkey(user_id,display_name,is_host)")
    .eq("post_id", postId)
    .order("created_at")
    .limit(200);
  fail(error);
  return (data ?? []) as any;
}

export async function addComment(db: SupabaseClient, userId: string, postId: number, body: string) {
  const { error } = await db.from("community_comments").insert({ post_id: postId, author_id: userId, body: body.trim() });
  fail(error);
}

export type Target = { kind: "post" | "comment"; id: number; author: Member; hidden: boolean };
const tableFor = (t: Target) => (t.kind === "post" ? "community_posts" : "community_comments");

export async function remove(db: SupabaseClient, t: Target) {
  const { error } = await db.from(tableFor(t)).delete().eq("id", t.id);
  fail(error);
}

export async function report(db: SupabaseClient, userId: string, t: Target, reason: string) {
  const { error } = await db.from("community_reports").insert({
    reporter_id: userId,
    reason,
    ...(t.kind === "post" ? { post_id: t.id } : { comment_id: t.id }),
  });
  if (error?.code === "23505") return; // reported before
  fail(error);
}

export async function block(db: SupabaseClient, userId: string, otherId: string) {
  const { error } = await db.from("community_blocks").insert({ blocker_id: userId, blocked_id: otherId });
  if (error?.code === "23505") return;
  fail(error);
}

/** Host only: hide or restore something, and close its open reports either way. */
export async function moderate(db: SupabaseClient, t: Target, hide: boolean) {
  const { error } = await db
    .from(tableFor(t))
    .update({ hidden_at: hide ? new Date().toISOString() : null })
    .eq("id", t.id);
  fail(error);
  const { error: e2 } = await db
    .from("community_reports")
    .update({ resolved_at: new Date().toISOString() })
    .eq(t.kind === "post" ? "post_id" : "comment_id", t.id)
    .is("resolved_at", null);
  fail(e2);
}

export type Report = { id: number; reason: string; created_at: string; body: string; target: Target };

export async function getReports(db: SupabaseClient): Promise<Report[]> {
  const { data, error } = await db
    .from("community_reports")
    .select(
      `id,reason,created_at,
       post:community_posts(id,body,hidden_at,author:community_profiles!community_posts_author_id_fkey(user_id,display_name,is_host)),
       comment:community_comments(id,body,hidden_at,author:community_profiles!community_comments_author_id_fkey(user_id,display_name,is_host))`,
    )
    .is("resolved_at", null)
    .order("created_at", { ascending: false })
    .limit(100);
  fail(error);
  return ((data ?? []) as any[]).map((r) => {
    const item = r.post ?? r.comment;
    return {
      id: r.id,
      reason: r.reason,
      created_at: r.created_at,
      body: item.body,
      target: { kind: r.post ? "post" : "comment", id: item.id, author: item.author, hidden: !!item.hidden_at },
    };
  });
}

export function timeAgo(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m`;
  if (min < 1440) return `${Math.floor(min / 60)}h`;
  if (min < 10080) return `${Math.floor(min / 1440)}d`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
