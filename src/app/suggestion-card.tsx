"use client";

import { useState, useRef, useEffect, useOptimistic, useTransition } from "react";
import { Suggestion } from "@/lib/supabase";
import { updateStatus, deleteSuggestion } from "./actions";

const statusOptions = ["pending", "in_progress", "accepted", "declined"] as const;

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blurple-100 text-blurple-700",
  accepted: "bg-emerald-100 text-emerald-700",
  declined: "bg-red-100 text-red-700",
};

const statusDotColors: Record<string, string> = {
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

const typeColors: Record<string, string> = {
  component_request: "bg-blue-100 text-blue-700",
  token_style_request: "bg-orange-100 text-orange-700",
  other: "bg-gray-100 text-gray-600",
};

const typeLabels: Record<string, string> = {
  component_request: "Component",
  token_style_request: "Token / Style",
  other: "Other",
};

const borderColors: Record<string, string> = {
  component_request: "border-l-blue-500",
  token_style_request: "border-l-orange-500",
  other: "border-l-gray-300",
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

function StatusDropdown({
  status,
  onChange,
  disabled,
}: {
  status: string;
  onChange: (s: Suggestion["status"]) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${statusStyles[status]}`}
      >
        <span className={`h-2 w-2 rounded-full ${statusDotColors[status]}`} />
        {statusLabels[status]}
        <svg className="h-3 w-3 opacity-60" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl bg-white py-1 shadow-lg ring-1 ring-black/5">
          {statusOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => { onChange(opt); setOpen(false); }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs transition hover:bg-gray-50 ${
                opt === status ? "font-semibold" : ""
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${statusDotColors[opt]}`} />
              {statusLabels[opt]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(suggestion.status);

  function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    startTransition(async () => {
      await deleteSuggestion(suggestion.id);
    });
  }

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
  const letter = submitterName.charAt(0).toUpperCase();

  return (
    <div className={`rounded-2xl border border-gray-200 border-l-4 ${borderColors[suggestion.type]} bg-white p-5 shadow-sm`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${typeColors[suggestion.type]}`}>
          {typeLabels[suggestion.type]}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusStyles[optimisticStatus]}`}>
          {statusLabels[optimisticStatus]}
        </span>
        {suggestion.component_name && (
          <span className="rounded-md bg-blurple-50 px-2 py-0.5 text-[11px] font-medium text-blurple-600">
            {suggestion.component_name}
          </span>
        )}
        {figmaUrl && (
          <a
            href={figmaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-blurple-200 px-3 py-1 text-[11px] font-medium text-blurple-600 transition hover:bg-blurple-50"
          >
            <FigmaIcon />
            Open in Figma →
          </a>
        )}
      </div>

      <h2 className="mt-3 text-lg font-bold tracking-tight">{suggestion.title}</h2>

      {suggestion.preview_image_url && (
        <a href={suggestion.preview_image_url} target="_blank" rel="noopener noreferrer" className="mt-3 block">
          <div className="overflow-hidden rounded-lg border border-gray-100 bg-white">
            <img
              src={suggestion.preview_image_url}
              alt={suggestion.component_name ?? "Component preview"}
              className="max-h-[140px] w-full object-contain"
            />
          </div>
        </a>
      )}

      <div className="mt-2 text-sm text-gray-500">
        <p className={expanded ? "" : "line-clamp-3"}>{suggestion.description}</p>
        {suggestion.description.length > 150 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-1 text-xs font-medium text-blurple-500 hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blurple-100 text-[11px] font-semibold text-blurple-600">
            {letter}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="font-medium text-gray-700">{submitterName}</span>
            <span>&middot;</span>
            <span>{relativeTime(suggestion.created_at)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StatusDropdown
            status={optimisticStatus}
            onChange={handleStatusChange}
            disabled={isPending}
          />
          <button
            onClick={handleDelete}
            onBlur={() => setConfirmDelete(false)}
            disabled={isPending}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${
              confirmDelete
                ? "bg-red-600 text-white hover:bg-red-700"
                : "text-gray-400 hover:bg-red-50 hover:text-red-600"
            }`}
          >
            {confirmDelete ? "Confirm?" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
