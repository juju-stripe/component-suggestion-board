"use client";

import { useState } from "react";
import { LayoutDashboard, List, Settings } from "lucide-react";
import { Suggestion } from "@/lib/supabase";
import { Dashboard } from "./dashboard";
import { SuggestionsList } from "./suggestions-list";

type View = "dashboard" | "list";

type Stats = {
  total: number;
  pending: number;
  accepted: number;
  thisWeek: number;
  byType: { component_request: number; token_style_request: number; other: number };
  byStatus: { pending: number; in_progress: number; accepted: number; declined: number };
};

export function AppShell({
  suggestions,
  stats,
  currentType,
  currentStatus,
}: {
  suggestions: Suggestion[];
  stats: Stats;
  currentType: string;
  currentStatus: string;
}) {
  const [view, setView] = useState<View>("dashboard");

  const navItems = [
    { id: "dashboard" as View, icon: LayoutDashboard },
    { id: "list" as View, icon: List },
  ];

  return (
    <div className="flex min-h-screen">
      <aside className="fixed left-0 top-0 z-50 flex h-screen w-16 flex-col items-center bg-[#111111] py-6">
        <div className="mb-8 flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xs font-black text-white">
          CS
        </div>

        <nav className="flex flex-1 flex-col items-center gap-2">
          {navItems.map(({ id, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                view === id
                  ? "bg-white/10 text-white"
                  : "text-gray-500 hover:text-gray-300"
              }`}
            >
              {view === id && (
                <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#C8F135]" />
              )}
              <Icon size={20} />
            </button>
          ))}
          <button className="flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:text-gray-300 transition-all">
            <Settings size={20} />
          </button>
        </nav>

        <div className="mt-auto flex h-8 w-8 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
          U
        </div>
      </aside>

      <main className="ml-16 flex-1 p-8">
        {view === "dashboard" ? (
          <Dashboard stats={stats} recent={suggestions.slice(0, 5)} />
        ) : (
          <SuggestionsList
            suggestions={suggestions}
            currentType={currentType}
            currentStatus={currentStatus}
          />
        )}
      </main>
    </div>
  );
}
