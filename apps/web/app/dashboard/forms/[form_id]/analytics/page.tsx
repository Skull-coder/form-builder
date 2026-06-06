"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useGetSubmissions } from "~/hooks/submission";
import { useGetForms } from "~/hooks/form";

export default function AnalyticsPage() {
  const params = useParams<{ form_id: string }>();
  const formId = params.form_id;

  const { data: forms } = useGetForms();
  const form = forms?.find((f) => f.id === formId);

  const { data, isLoading, error } = useGetSubmissions(formId);

  if (isLoading) {
    return (
      <div className="px-8 py-8 max-w-full">
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-6">
          <Link href="/dashboard/forms" className="hover:text-zinc-400 transition-colors">Forms</Link>
          <span>/</span>
          <Link href={`/dashboard/forms/${formId}`} className="hover:text-zinc-400 transition-colors">{form?.title ?? "..."}</Link>
          <span>/</span>
          <span className="text-zinc-400">Analytics</span>
        </div>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-white/[0.03] border border-white/[0.05] rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-8 py-8 max-w-full">
        <div className="flex items-center gap-2 text-xs text-zinc-600 mb-6">
          <Link href="/dashboard/forms" className="hover:text-zinc-400 transition-colors">Forms</Link>
          <span>/</span>
          <Link href={`/dashboard/forms/${formId}`} className="hover:text-zinc-400 transition-colors">{form?.title ?? "..."}</Link>
          <span>/</span>
          <span className="text-zinc-400">Analytics</span>
        </div>
        <div className="text-center py-16 border border-dashed border-white/[0.08] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 text-red-400">
              <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6v4M10 14h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-zinc-300 font-medium text-sm">Failed to load submissions</p>
          <p className="text-zinc-600 text-xs mt-1">Please try again later.</p>
        </div>
      </div>
    );
  }

  const { fields, submissions } = data;
  const sortedFields = [...fields].sort((a, b) => a.index - b.index);

  // Build a map of fieldId -> value for each submission
  const submissionRows = submissions.map((sub) => {
    const responseMap = new Map<string, string>();
    for (const r of sub.responses) {
      responseMap.set(r.fieldId, r.value);
    }
    return {
      id: sub.id,
      createdAt: sub.createdAt,
      values: sortedFields.map((f) => responseMap.get(f.id) ?? ""),
    };
  });

  return (
    <div className="px-8 py-8 max-w-full">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-600 mb-6">
        <Link href="/dashboard/forms" className="hover:text-zinc-400 transition-colors">Forms</Link>
        <span>/</span>
        <Link href={`/dashboard/forms/${formId}`} className="hover:text-zinc-400 transition-colors">{form?.title ?? "..."}</Link>
        <span>/</span>
        <span className="text-zinc-400">Analytics</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">{form?.title ?? "Analytics"}</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {submissions.length} submission{submissions.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href={`/dashboard/forms/${formId}`}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
            <path d="M10 13l-5-5 5-5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Form
        </Link>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/[0.08] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 text-violet-400">
              <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 10h6M10 7v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-zinc-300 font-medium text-sm">No submissions yet</p>
          <p className="text-zinc-600 text-xs mt-1">
            Share the form link to start collecting responses.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="border border-white/[0.06] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                  <th className="text-left py-3 px-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Submission ID
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-zinc-500 uppercase tracking-wider">
                    Submitted At
                  </th>
                  {sortedFields.map((field) => (
                    <th
                      key={field.id}
                      className="text-left py-3 px-4 text-xs font-medium text-zinc-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {field.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {submissionRows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={`border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors ${
                      idx === submissionRows.length - 1 ? "border-b-0" : ""
                    }`}
                  >
                    <td className="py-3 px-4 text-zinc-600 text-xs font-mono">{idx + 1}</td>
                    <td className="py-3 px-4 text-zinc-400 text-xs font-mono truncate max-w-[200px]">
                      {row.id}
                    </td>
                    <td className="py-3 px-4 text-zinc-500 text-xs whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    {row.values.map((value, vi) => (
                      <td
                        key={vi}
                        className="py-3 px-4 text-zinc-300 text-xs max-w-[300px] truncate"
                      >
                        {formatValue(value)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function formatValue(value: string): string {
  if (value === "") return "—";
  if (value === "yes") return "Yes ✅";
  if (value === "no") return "No ❌";
  return value;
}
