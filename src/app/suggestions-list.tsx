"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suggestion } from "@/lib/supabase";
import { SuggestionCard } from "./suggestion-card";

const types = [
  { value: "all", label: "All" },
  { value: "component_request", label: "Component" },
  { value: "token_style_request", label: "Token / Style" },
  { value: "other", label: "Other" },
];

const statuses = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
];

export function SuggestionsList({
  suggestions,
  currentType,
  currentStatus,
}: {
  suggestions: Suggestion[];
  currentType: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  }

  return (
    <div className="mx-auto max-w-[900px]">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-blurple-500">Suggestions</h1>
        <p className="mt-1 text-sm text-gray-500">{suggestions.length} result{suggestions.length !== 1 && "s"}</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Type</span>
          {types.map((t) => (
            <button
              key={t.value}
              onClick={() => update("type", t.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                currentType === t.value
                  ? "bg-blurple-500 text-white"
                  : "bg-blurple-50 text-blurple-500 hover:bg-blurple-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Status</span>
          {statuses.map((s) => (
            <button
              key={s.value}
              onClick={() => update("status", s.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                currentStatus === s.value
                  ? "bg-blurple-500 text-white"
                  : "bg-blurple-50 text-blurple-500 hover:bg-blurple-100"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {suggestions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-blurple-50 p-16 text-center">
          <div className="mb-3 text-4xl">📭</div>
          <p className="text-lg font-semibold text-blurple-500">No suggestions found</p>
          <p className="mt-1 text-sm text-gray-400">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {suggestions.map((s) => (
            <SuggestionCard key={s.id} suggestion={s} />
          ))}
        </div>
      )}
    </div>
  );
}
