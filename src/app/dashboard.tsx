"use client";

import { Suggestion } from "@/lib/supabase";

type Stats = {
  total: number;
  pending: number;
  accepted: number;
  thisWeek: number;
  byType: { component_request: number; token_style_request: number; other: number };
  byStatus: { pending: number; in_progress: number; accepted: number; declined: number };
};

const statusColors: Record<string, string> = {
  pending: "bg-yellow-400",
  in_progress: "bg-blurple-500",
  accepted: "bg-emerald-500",
  declined: "bg-red-400",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  accepted: "Accepted",
  declined: "Declined",
};

const typeLabels: Record<string, string> = {
  component_request: "Component Requests",
  token_style_request: "Token / Style",
  other: "Other",
};

const typeBadgeColors: Record<string, string> = {
  component_request: "bg-blurple-50 text-blurple-500",
  token_style_request: "bg-blurple-50 text-blurple-500",
  other: "bg-blurple-50 text-blurple-500",
};

function relativeTime(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function Dashboard({ stats, recent }: { stats: Stats; recent: Suggestion[] }) {
  const totalStatus = stats.byStatus.pending + stats.byStatus.in_progress + stats.byStatus.accepted + stats.byStatus.declined;
  const maxTypeCount = Math.max(stats.byType.component_request, stats.byType.token_style_request, stats.byType.other, 1);

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-blurple-500">Component Suggestions</h1>
        <p className="mt-1 text-sm text-gray-500">Design System Feedback</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl bg-blurple-50 p-6">
          <p className="text-sm font-medium text-blurple-500">Total</p>
          <p className="mt-2 text-5xl font-black tracking-tight text-blurple-900">{stats.total}</p>
          <p className="mt-1 text-xs text-gray-500">Suggestions</p>
        </div>
        <div className="rounded-xl bg-blurple-500 p-6">
          <p className="text-sm font-medium text-blurple-200">Pending</p>
          <p className="mt-2 text-5xl font-black tracking-tight text-white">{stats.pending}</p>
          <p className="mt-1 text-xs text-blurple-200">Requests</p>
        </div>
        <div className="rounded-xl bg-blurple-50 p-6">
          <p className="text-sm font-medium text-blurple-500">Accepted</p>
          <p className="mt-2 text-5xl font-black tracking-tight text-blurple-900">{stats.accepted}</p>
          <p className="mt-1 text-xs text-gray-500">&nbsp;</p>
        </div>
        <div className="rounded-xl bg-blurple-50 p-6">
          <p className="text-sm font-medium text-blurple-500">This Week</p>
          <p className="mt-2 text-5xl font-black tracking-tight text-blurple-900">{stats.thisWeek}</p>
          <p className="mt-1 text-xs text-gray-500">New</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-blurple-50 p-6">
          <h3 className="mb-4 text-sm font-semibold text-blurple-500">Breakdown by Type</h3>
          <div className="space-y-3">
            {(Object.entries(stats.byType) as [string, number][]).map(([type, count]) => (
              <div key={type}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600">{typeLabels[type]}</span>
                  <span className="text-xs font-bold text-blurple-900">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-blurple-100">
                  <div
                    className="h-full rounded-full bg-blurple-500 transition-all"
                    style={{ width: `${(count / maxTypeCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-blurple-50 p-6">
          <h3 className="mb-4 text-sm font-semibold text-blurple-500">Recent Activity</h3>
          <div className="space-y-3">
            {recent.length === 0 ? (
              <p className="text-xs text-gray-400">No suggestions yet</p>
            ) : (
              recent.map((s) => (
                <div key={s.id} className="flex items-center gap-3">
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${typeBadgeColors[s.type]}`}>
                    {typeLabels[s.type].split(" ")[0]}
                  </span>
                  <span className="flex-1 truncate text-xs font-medium text-gray-800">{s.title}</span>
                  <span className="shrink-0 text-[10px] text-gray-400">{relativeTime(s.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="rounded-xl bg-blurple-50 p-6">
          <h3 className="mb-4 text-sm font-semibold text-blurple-500">Status Breakdown</h3>
          {totalStatus > 0 ? (
            <>
              <div className="flex h-4 overflow-hidden rounded-full">
                {(Object.entries(stats.byStatus) as [string, number][]).map(([status, count]) =>
                  count > 0 ? (
                    <div
                      key={status}
                      className={`${statusColors[status]} transition-all`}
                      style={{ width: `${(count / totalStatus) * 100}%` }}
                    />
                  ) : null
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-4">
                {(Object.entries(stats.byStatus) as [string, number][]).map(([status, count]) => (
                  <div key={status} className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`} />
                    <span className="text-xs text-gray-600">
                      {statusLabels[status]} ({count})
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-gray-400">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
