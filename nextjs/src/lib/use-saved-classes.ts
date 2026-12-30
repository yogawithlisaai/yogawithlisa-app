"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "./use-session";

/** The signed-in visitor's saved class ids. Row level security limits every query to their own rows. */
export function useSavedClasses() {
  const { session, isPending, supabase } = useSession();
  const qc = useQueryClient();
  const userId = session?.user.id;
  const key = ["class-saves", userId];

  const query = useQuery({
    queryKey: key,
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("class_saves")
        .select("class_id")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data.map((r) => r.class_id as string);
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ classId, saved }: { classId: string; saved: boolean }) => {
      const { error } = saved
        ? await supabase.from("class_saves").delete().eq("class_id", classId).eq("user_id", userId!)
        : await supabase.from("class_saves").insert({ class_id: classId });
      if (error) throw error;
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),
  });

  return {
    signedIn: !!userId,
    sessionPending: isPending,
    ids: query.data ?? [],
    isLoading: !!userId && query.isPending,
    isError: query.isError,
    refetch: query.refetch,
    toggle,
  };
}
