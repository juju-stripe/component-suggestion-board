import { supabase, Suggestion } from "@/lib/supabase";
import { FilterBar } from "./filter-bar";
import { SuggestionCard } from "./suggestion-card";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: { type?: string; status?: string };
}) {
  let query = supabase
    .from("suggestions")
    .select("*")
    .order("created_at", { ascending: false });

  if (searchParams.type && searchParams.type !== "all") {
    query = query.eq("type", searchParams.type);
  }
  if (searchParams.status && searchParams.status !== "all") {
    query = query.eq("status", searchParams.status);
  }

  const { data } = await query;
  const items: Suggestion[] = data ?? [];

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Component Suggestions</h1>
      <p className="mt-1 text-sm text-gray-500">
        Design system feedback from Figma
      </p>

      <FilterBar
        currentType={searchParams.type ?? "all"}
        currentStatus={searchParams.status ?? "all"}
      />

      <p className="mb-4 text-sm text-gray-600">
        {items.length} suggestion{items.length !== 1 && "s"}
      </p>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">
          No suggestions yet.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((s) => (
            <SuggestionCard key={s.id} suggestion={s} />
          ))}
        </div>
      )}
    </main>
  );
}
