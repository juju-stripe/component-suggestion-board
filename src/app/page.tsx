import { supabase, Suggestion } from "@/lib/supabase";
import { AppShell } from "./app-shell";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string }>;
}) {
  const params = await searchParams;

  const { data: allData } = await supabase
    .from("suggestions")
    .select("*")
    .order("created_at", { ascending: false });

  const allItems: Suggestion[] = allData ?? [];

  let filtered = allItems;
  if (params.type && params.type !== "all") {
    filtered = filtered.filter((s) => s.type === params.type);
  }
  if (params.status && params.status !== "all") {
    filtered = filtered.filter((s) => s.status === params.status);
  }

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const stats = {
    total: allItems.length,
    pending: allItems.filter((s) => s.status === "pending").length,
    accepted: allItems.filter((s) => s.status === "accepted").length,
    thisWeek: allItems.filter((s) => new Date(s.created_at) > weekAgo).length,
    byType: {
      component_request: allItems.filter((s) => s.type === "component_request").length,
      token_style_request: allItems.filter((s) => s.type === "token_style_request").length,
      other: allItems.filter((s) => s.type === "other").length,
    },
    byStatus: {
      pending: allItems.filter((s) => s.status === "pending").length,
      in_progress: allItems.filter((s) => s.status === "in_progress").length,
      accepted: allItems.filter((s) => s.status === "accepted").length,
      declined: allItems.filter((s) => s.status === "declined").length,
    },
  };

  return (
    <AppShell
      suggestions={filtered}
      stats={stats}
      currentType={params.type ?? "all"}
      currentStatus={params.status ?? "all"}
    />
  );
}
