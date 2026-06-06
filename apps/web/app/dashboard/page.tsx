"use client";

import Link from "next/link";
import { useMe } from "~/hooks/auth";
import { useGetForms } from "~/hooks/form";

export default function DashboardPage() {
  const { data: user } = useMe();
  const { data: forms, isLoading } = useGetForms();

  const totalForms = forms?.length ?? 0;

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-zinc-500 text-sm mb-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
        <h1 className="text-2xl font-bold text-white">
          Good to see you, {user?.fullName?.split(" ")[0] ?? "there"} 👋
        </h1>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          label="Total Forms"
          value={isLoading ? "—" : String(totalForms)}
          icon={
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 7h6M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
          accent="violet"
        />
        <StatCard
          label="Published Forms"
          value={isLoading ? "—" : String(totalForms)}
          icon={
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 10l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
          accent="emerald"
        />
        <StatCard
          label="Total Fields"
          value="—"
          icon={
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
              <path d="M4 6h12M4 10h8M4 14h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
          accent="amber"
        />
      </div>

      {/* Recent forms */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Recent Forms</h2>
          <Link
            href="/dashboard/forms"
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
          >
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-white/[0.03] border border-white/[0.05] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : forms && forms.length > 0 ? (
          <div className="space-y-2">
            {forms.slice(0, 5).map((form) => (
              <Link
                key={form.id}
                href={`/dashboard/forms/${form.id}`}
                className="flex items-center justify-between px-4 py-3.5 bg-white/[0.03] border border-white/[0.05] rounded-xl hover:border-white/10 hover:bg-white/[0.05] transition-all group"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">{form.title}</p>
                  {form.description && (
                    <p className="text-xs text-zinc-600 mt-0.5 truncate max-w-xs">{form.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-600">
                    {new Date(form.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                  <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-400 transition-colors">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-white/[0.08] rounded-xl">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mx-auto mb-3">
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-violet-400">
                <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 9h8M8 12h8M8 15h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <p className="text-zinc-400 font-medium text-sm">No forms yet</p>
            <p className="text-zinc-600 text-xs mt-1">Create your first form to get started</p>
            <Link
              href="/dashboard/forms"
              className="inline-flex items-center gap-1.5 mt-4 bg-violet-500 hover:bg-violet-400 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
            >
              <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Create Form
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: "violet" | "emerald" | "amber";
}) {
  const colors = {
    violet: "bg-violet-500/10 text-violet-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    amber: "bg-amber-500/10 text-amber-400",
  };

  return (
    <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors[accent]}`}>{icon}</span>
      </div>
      <p className="text-2xl font-bold text-white mb-0.5">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}