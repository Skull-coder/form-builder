"use client";

import { useState } from "react";
import Link from "next/link";
import { useGetForms, useCreateForm, useDeleteForm } from "~/hooks/form";

type FieldType = "TEXT" | "NUMBER" | "EMAIL" | "YES_NO" | "PASSWORD";

const FIELD_TYPE_ICONS: Record<FieldType, string> = {
  TEXT: "T",
  NUMBER: "#",
  EMAIL: "@",
  YES_NO: "Y/N",
  PASSWORD: "🔒",
};

export default function FormsPage() {
  const { data: forms, isLoading } = useGetForms();
  const createForm = useCreateForm();
  const deleteForm = useDeleteForm();

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    try {
      await createForm.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      setTitle("");
      setDescription("");
      setShowCreate(false);
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Failed to create form");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteForm.mutateAsync({ id: deleteTarget.id });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete form");
    }
  };

  return (
    <div className="px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Forms</h1>
          <p className="text-zinc-500 text-sm mt-0.5">
            {forms?.length ?? 0} form{(forms?.length ?? 0) !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-violet-500 hover:bg-violet-400 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          New Form
        </button>
      </div>

      {/* Forms grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-white/[0.03] border border-white/[0.05] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : forms && forms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {forms.map((form) => (
            <FormCard
              key={form.id}
              id={form.id}
              title={form.title}
              description={form.description}
              createdAt={new Date(form.createdAt)}
              onDelete={() => setDeleteTarget({ id: form.id, title: form.title })}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 border border-dashed border-white/[0.08] rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-violet-400">
              <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 9h8M8 12h8M8 15h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-zinc-300 font-semibold text-base">No forms yet</p>
          <p className="text-zinc-600 text-sm mt-1">Create your first form to start collecting responses</p>
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-2 mt-5 bg-violet-500 hover:bg-violet-400 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Create First Form
          </button>
        </div>
      )}

      {/* Create Modal */}
      {showCreate && (
        <Modal title="Create Form" onClose={() => { setShowCreate(false); setCreateError(null); }}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={55}
                placeholder="e.g. Contact Form"
                disabled={createForm.isPending}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/60 transition-all disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5 uppercase tracking-wider">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="Optional description..."
                disabled={createForm.isPending}
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/60 transition-all resize-none disabled:opacity-50"
              />
            </div>
            {createError && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3.5 py-2.5 text-sm text-red-400">
                {createError}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => { setShowCreate(false); setCreateError(null); }}
                disabled={createForm.isPending}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim() || createForm.isPending}
                className="px-4 py-2 text-sm bg-violet-500 hover:bg-violet-400 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {createForm.isPending ? "Creating..." : "Create Form"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <Modal title="Delete Form" onClose={() => { setDeleteTarget(null); setDeleteError(null); }}>
          <p className="text-sm text-zinc-400 mb-6">
            Are you sure you want to delete{" "}
            <span className="text-white font-medium">&quot;{deleteTarget.title}&quot;</span>? This action cannot be undone.
          </p>
          {deleteError && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3.5 py-2.5 text-sm text-red-400 mb-4">
              {deleteError}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button
              onClick={() => { setDeleteTarget(null); setDeleteError(null); }}
              disabled={deleteForm.isPending}
              className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteForm.isPending}
              className="px-4 py-2 text-sm bg-red-500 hover:bg-red-400 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {deleteForm.isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function FormCard({
  id,
  title,
  description,
  createdAt,
  onDelete,
}: {
  id: string;
  title: string;
  description: string | null;
  createdAt: Date;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="group relative bg-white/[0.03] border border-white/[0.06] rounded-xl p-4 hover:border-white/10 transition-all">
      <Link href={`/dashboard/forms/${id}`} className="block">
        <div className="flex items-start justify-between mb-3">
          <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-violet-400">
              <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
              <path d="M5 5.5h6M5 8h6M5 10.5h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <h3 className="font-semibold text-zinc-200 text-sm group-hover:text-white transition-colors mb-1 pr-6 line-clamp-1">
          {title}
        </h3>
        {description && (
          <p className="text-xs text-zinc-600 line-clamp-2 mb-3">{description}</p>
        )}
        <p className="text-xs text-zinc-700 mt-2">
          {createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      </Link>

      {/* 3-dot menu */}
      <div className="absolute top-3.5 right-3.5">
        <button
          onClick={(e) => { e.stopPropagation(); setMenuOpen((v) => !v); }}
          className="w-6 h-6 flex items-center justify-center rounded-md text-zinc-600 hover:text-zinc-300 hover:bg-white/[0.06] transition-all"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
            <circle cx="8" cy="3" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="8" cy="13" r="1.2" />
          </svg>
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-7 z-20 w-36 bg-[#1a1a1a] border border-white/[0.08] rounded-lg shadow-xl overflow-hidden">
              <Link
                href={`/dashboard/forms/${id}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.05] hover:text-white transition-colors"
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5"><path d="M11 2L14 5L6 13H3V10L11 2Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" /></svg>
                Edit Fields
              </Link>
              <Link
                href={`/f/${id}`}
                target="_blank"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-300 hover:bg-white/[0.05] hover:text-white transition-colors"
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5"><path d="M7 3H3v10h10V9M9 3h4v4M13 3L7.5 8.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
                View Form
              </Link>
              <div className="border-t border-white/[0.06]" />
              <button
                onClick={() => { setMenuOpen(false); onDelete(); }}
                className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5"><path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-[#111111] border border-white/[0.08] rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.06] transition-all"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}