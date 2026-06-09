"use client";

import { useRouter, useSearchParams } from "next/navigation";

const types = [
  { value: "all", label: "All" },
  { value: "component_request", label: "Component Requests" },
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

export function FilterBar({
  currentType,
  currentStatus,
}: {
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
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="sticky top-0 z-10 -mx-4 mb-4 mt-6 flex flex-wrap gap-4 bg-gray-50 px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Type:</span>
        {types.map((t) => (
          <button
            key={t.value}
            onClick={() => update("type", t.value)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              currentType === t.value
                ? "bg-gray-900 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-gray-500">Status:</span>
        {statuses.map((s) => (
          <button
            key={s.value}
            onClick={() => update("status", s.value)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              currentStatus === s.value
                ? "bg-gray-900 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
