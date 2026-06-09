"use client";

import { useState, useOptimistic, useTransition } from "react";
import { Suggestion } from "@/lib/supabase";
import { updateStatus } from "./actions";

const statusOptions = ["pending", "in_progress", "accepted", "declined"] as const;

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  accepted: "Accepted",
  declined: "Declined",
};

const typeColors: Record<string, string> = {
  component_request: "bg-blue-100 text-blue-800",
  token_style_request: "bg-orange-100 text-orange-800",
  other: "bg-gray-100 text-gray-700",
};

const typeLabels: Record<string, string> = {
  component_request: "Component",
  token_style_request: "Token / Style",
  other: "Other",
};

function relativeTime(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function FigmaIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 38 57" fill="currentColor" className="shrink-0">
      <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
      <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
      <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
      <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
      <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
    </svg>
  );
}

export function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const [expanded, setExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(suggestion.status);

  const figmaUrl =
    suggestion.figma_file_key && suggestion.component_node_id
      ? `https://www.figma.com/file/${suggestion.figma_file_key}?node-id=${suggestion.component_node_id}`
      : null;

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as Suggestion["status"];
    startTransition(async () => {
      setOptimisticStatus(newStatus);
      await updateStatus(suggestion.id, newStatus);
    });
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeColors[suggestion.type]}`}>
          {typeLabels[suggestion.type]}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[optimisticStatus]}`}>
          {statusLabels[optimisticStatus]}
        </span>
        {suggestion.component_name && (
          <span className="inline-flex items-center gap-1 rounded bg-purple-50 px-2 py-0.5 text-xs text-purple-700">
            🔗 {suggestion.component_name}
          </span>
        )}
      </div>

      <h2 className="mt-3 font-semibold">{suggestion.title}</h2>

      <div className="mt-2 text-sm text-gray-600">
        <p className={expanded ? "" : "line-clamp-3"}>{suggestion.description}</p>
        {suggestion.description.length > 150 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 text-xs font-medium text-blue-600 hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      {figmaUrl && (
        <a
          href={figmaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium text-gray-700 transition hover:border-purple-300 hover:text-purple-700"
        >
          <FigmaIcon />
          Open in Figma
        </a>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>{suggestion.submitter_name ?? "Anonymous"}</span>
          <span>&middot;</span>
          <span>{relativeTime(suggestion.created_at)}</span>
        </div>

        <select
          value={optimisticStatus}
          onChange={handleStatusChange}
          disabled={isPending}
          className="rounded border border-gray-300 px-2 py-1 text-xs disabled:opacity-50"
        >
          {statusOptions.map((opt) => (
            <option key={opt} value={opt}>
              {statusLabels[opt]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
