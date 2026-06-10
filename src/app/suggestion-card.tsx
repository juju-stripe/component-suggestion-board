"use client";

import { useState, useEffect, useOptimistic, useTransition } from "react";
import { Suggestion } from "@/lib/supabase";
import { updateStatus } from "./actions";

const statusOptions = ["pending", "in_progress", "accepted", "declined"] as const;

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-600 text-white",
  accepted: "bg-green-600 text-white",
  declined: "bg-red-600 text-white",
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

const borderColors: Record<string, string> = {
  component_request: "border-l-blue-500",
  token_style_request: "border-l-orange-500",
  other: "border-l-gray-400",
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

function Avatar({ name }: { name: string }) {
  const letter = (name || "A").charAt(0).toUpperCase();
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-100 text-xs font-semibold text-purple-700">
      {letter}
    </div>
  );
}

function ComponentPreview({ fileKey, nodeId }: { fileKey: string; nodeId: string }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/figma-preview?fileKey=${encodeURIComponent(fileKey)}&nodeId=${encodeURIComponent(nodeId)}`)
      .then((res) => res.ok ? res.json() : null)
      .then((data) => { if (data?.url) setImageUrl(data.url); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [fileKey, nodeId]);

  if (!loading && !imageUrl) return null;

  return (
    <div className="mb-3 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
      {loading ? (
        <div className="h-40 animate-pulse bg-gray-100" />
      ) : (
        <img src={imageUrl!} alt="Component preview" className="h-40 w-full object-contain p-3" />
      )}
    </div>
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

  function handleStatusChange(newStatus: Suggestion["status"]) {
    startTransition(async () => {
      setOptimisticStatus(newStatus);
      await updateStatus(suggestion.id, newStatus);
    });
  }

  const submitterName = suggestion.submitter_name ?? "Anonymous";

  return (
    <div className={`rounded-xl border border-gray-200 border-l-4 ${borderColors[suggestion.type]} bg-white p-5 shadow-md`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeColors[suggestion.type]}`}>
          {typeLabels[suggestion.type]}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[optimisticStatus]}`}>
          {statusLabels[optimisticStatus]}
        </span>
        {suggestion.component_name && (
          <span className="rounded bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
            {suggestion.component_name}
          </span>
        )}
        {figmaUrl && (
          <a
            href={figmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-purple-300 px-3 py-1 text-xs font-medium text-purple-700 transition hover:bg-purple-50"
          >
            <FigmaIcon />
            Open in Figma →
          </a>
        )}
      </div>

      {suggestion.figma_file_key && suggestion.component_node_id && (
        <ComponentPreview fileKey={suggestion.figma_file_key} nodeId={suggestion.component_node_id} />
      )}

      <h2 className="mt-3 text-lg font-bold">{suggestion.title}</h2>

      <div className="mt-2 text-sm text-gray-500">
        <p className={expanded ? "" : "line-clamp-3"}>{suggestion.description}</p>
        {suggestion.description.length > 150 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 text-xs font-medium text-purple-600 hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-2.5">
          <Avatar name={submitterName} />
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="font-medium text-gray-700">{submitterName}</span>
            <span>&middot;</span>
            <span>{relativeTime(suggestion.created_at)}</span>
          </div>
        </div>

        <div className="relative">
          <select
            value={optimisticStatus}
            onChange={(e) => handleStatusChange(e.target.value as Suggestion["status"])}
            disabled={isPending}
            className={`appearance-none rounded-full px-3 py-1 pr-7 text-xs font-medium transition disabled:opacity-50 ${statusStyles[optimisticStatus]} cursor-pointer`}
          >
            {statusOptions.map((opt) => (
              <option key={opt} value={opt}>
                {statusLabels[opt]}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 opacity-70" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
    </div>
  );
}
