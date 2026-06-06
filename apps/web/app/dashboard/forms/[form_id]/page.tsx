"use client";

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  useGetFormFields,
  useCreateFormField,
  useUpdateFormField,
  useDeleteFormField,
  useReorderFormFields,
} from "~/hooks/form-fields";
import { useGetForms, useUpdateForm, useDeleteForm } from "~/hooks/form";

type FieldType = "TEXT" | "NUMBER" | "EMAIL" | "YES_NO" | "PASSWORD";

const FIELD_TYPES: { value: FieldType; label: string; icon: string }[] = [
  { value: "TEXT", label: "Text", icon: "T" },
  { value: "NUMBER", label: "Number", icon: "#" },
  { value: "EMAIL", label: "Email", icon: "@" },
  { value: "YES_NO", label: "Yes / No", icon: "Y/N" },
  { value: "PASSWORD", label: "Password", icon: "🔒" },
];

const TYPE_COLORS: Record<FieldType, string> = {
  TEXT: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  NUMBER: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  EMAIL: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  YES_NO: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  PASSWORD: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function FormBuilderPage() {
  const params = useParams<{ form_id: string }>();
  const formId = params.form_id;
  const router = useRouter();

  const { data: forms } = useGetForms();
  const form = forms?.find((f) => f.id === formId);

  const { data: fields, isLoading: fieldsLoading } = useGetFormFields(formId);
  const createField = useCreateFormField();
  const updateField = useUpdateFormField();
  const deleteField = useDeleteFormField();
  const reorderFields = useReorderFormFields();
  const updateForm = useUpdateForm();
  const deleteFormMutation = useDeleteForm();

  // Add field modal
  const [showAdd, setShowAdd] = useState(false);
  const [addLabel, setAddLabel] = useState("");
  const [addType, setAddType] = useState<FieldType>("TEXT");
  const [addDescription, setAddDescription] = useState("");
  const [addRequired, setAddRequired] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Edit field modal
  const [editField, setEditField] = useState<{
    id: string;
    label: string;
    labelKey: string;
    type: FieldType;
    description: string;
    isRequired: boolean;
    index: number;
    formId: string;
  } | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete field
  const [deleteFieldTarget, setDeleteFieldTarget] = useState<{ id: string; label: string } | null>(null);
  const [deleteFieldError, setDeleteFieldError] = useState<string | null>(null);

  // Edit form title/desc
  const [editFormOpen, setEditFormOpen] = useState(false);
  const [editFormTitle, setEditFormTitle] = useState("");
  const [editFormDesc, setEditFormDesc] = useState("");
  const [editFormError, setEditFormError] = useState<string | null>(null);

  // Delete form
  const [deleteFormOpen, setDeleteFormOpen] = useState(false);
  const [deleteFormError, setDeleteFormError] = useState<string | null>(null);

  // Share
  const [copied, setCopied] = useState(false);

  // Drag state
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleAddField = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    try {
      await createField.mutateAsync({
        formId,
        label: addLabel.trim(),
        type: addType,
        description: addDescription.trim() || undefined,
        isRequired: addRequired,
      });
      setAddLabel("");
      setAddType("TEXT");
      setAddDescription("");
      setAddRequired(false);
      setShowAdd(false);
    } catch (err: unknown) {
      setAddError(err instanceof Error ? err.message : "Failed to add field");
    }
  };

  const handleUpdateField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editField) return;
    setEditError(null);
    try {
      await updateField.mutateAsync({
        fieldId: editField.id,
        label: editField.label.trim(),
        labelKey: editField.labelKey,
        type: editField.type,
        description: editField.description.trim() || undefined,
        isRequired: editField.isRequired,
      });
      setEditField(null);
    } catch (err: unknown) {
      setEditError(err instanceof Error ? err.message : "Failed to update field");
    }
  };

  const handleDeleteField = async () => {
    if (!deleteFieldTarget) return;
    setDeleteFieldError(null);
    try {
      await deleteField.mutateAsync({ fieldId: deleteFieldTarget.id });
      setDeleteFieldTarget(null);
    } catch (err: unknown) {
      setDeleteFieldError(err instanceof Error ? err.message : "Failed to delete field");
    }
  };

  const handleUpdateForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditFormError(null);
    try {
      await updateForm.mutateAsync({
        id: formId,
        title: editFormTitle.trim(),
        description: editFormDesc.trim() || undefined,
      });
      setEditFormOpen(false);
    } catch (err: unknown) {
      setEditFormError(err instanceof Error ? err.message : "Failed to update form");
    }
  };

  const handleDeleteForm = async () => {
    setDeleteFormError(null);
    try {
      await deleteFormMutation.mutateAsync({ id: formId });
      router.push("/dashboard/forms");
    } catch (err: unknown) {
      setDeleteFormError(err instanceof Error ? err.message : "Failed to delete form");
    }
  };

  // Share handler
  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/f/${formId}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Drag reorder
  const handleDragStart = useCallback((index: number) => {
    setDragIndex(index);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent, dropIndex: number) => {
      e.preventDefault();
      if (dragIndex === null || dragIndex === dropIndex || !fields) {
        setDragIndex(null);
        setDragOverIndex(null);
        return;
      }
      const field = fields[dragIndex];
      if (!field) return;
      setDragIndex(null);
      setDragOverIndex(null);
      try {
        await reorderFields.mutateAsync({
          formId,
          fieldId: field.id,
          index: dropIndex + 1, // 1-based positive index
        });
      } catch {
        // silent fail; invalidation will restore server state
      }
    },
    [dragIndex, fields, formId, reorderFields]
  );

  const sortedFields = fields ? [...fields].sort((a, b) => a.index - b.index) : [];

  return (
    <div className="px-8 py-8 max-w-3xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-zinc-600 mb-6">
        <Link href="/dashboard/forms" className="hover:text-zinc-400 transition-colors">Forms</Link>
        <span>/</span>
        <span className="text-zinc-400">{form?.title ?? "..."}</span>
      </div>

      {/* Form header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">{form?.title ?? "Loading..."}</h1>
          {form?.description && (
            <p className="text-zinc-500 text-sm mt-1">{form.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0 ml-4">
          <Link
            href={`/f/${formId}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M7 3H3v10h10V9M9 3h4v4M13 3L7.5 8.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Preview
          </Link>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              {copied ? (
                <path d="M4 8l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <>
                  <path d="M11 10h2a1 1 0 001-1V3a1 1 0 00-1-1H7a1 1 0 00-1 1v2M5 6h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
            </svg>
            {copied ? "Copied!" : "Share"}
          </button>
          <Link
            href={`/dashboard/forms/${formId}/analytics`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
              <path d="M5 8h3M5 5.5h6M5 10.5h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
            Analytics
          </Link>
          <button
            onClick={() => {
              setEditFormTitle(form?.title ?? "");
              setEditFormDesc(form?.description ?? "");
              setEditFormOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M11 2L14 5L6 13H3V10L11 2Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
            </svg>
            Edit
          </button>
          <button
            onClick={() => setDeleteFormOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 border border-red-500/20 rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
              <path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Delete
          </button>
        </div>
      </div>

      {/* Fields section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-zinc-300">Fields</h2>
          {!fieldsLoading && (
            <span className="bg-white/[0.06] text-zinc-500 text-xs px-2 py-0.5 rounded-full">
              {sortedFields.length}
            </span>
          )}
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 bg-violet-500 hover:bg-violet-400 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Add Field
        </button>
      </div>

      {/* Field list */}
      {fieldsLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-white/[0.03] border border-white/[0.05] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : sortedFields.length > 0 ? (
        <div className="space-y-2">
          {sortedFields.map((field, idx) => (
            <div
              key={field.id}
              draggable
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={() => { setDragIndex(null); setDragOverIndex(null); }}
              className={`flex items-center gap-3 px-4 py-3.5 bg-white/[0.03] border rounded-xl transition-all cursor-grab active:cursor-grabbing group ${
                dragOverIndex === idx
                  ? "border-violet-500/50 bg-violet-500/5"
                  : "border-white/[0.06] hover:border-white/10"
              }`}
            >
              {/* drag handle */}
              <div className="text-zinc-700 group-hover:text-zinc-500 transition-colors shrink-0">
                <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                  <circle cx="5.5" cy="4.5" r="1" /><circle cx="10.5" cy="4.5" r="1" />
                  <circle cx="5.5" cy="8" r="1" /><circle cx="10.5" cy="8" r="1" />
                  <circle cx="5.5" cy="11.5" r="1" /><circle cx="10.5" cy="11.5" r="1" />
                </svg>
              </div>

              {/* index */}
              <span className="text-xs text-zinc-700 w-5 text-center shrink-0">{field.index}</span>

              {/* type badge */}
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border shrink-0 ${TYPE_COLORS[field.type]}`}>
                {FIELD_TYPES.find((t) => t.value === field.type)?.icon ?? field.type}
              </span>

              {/* label */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-zinc-200 font-medium truncate">{field.label}</p>
                {field.description && (
                  <p className="text-xs text-zinc-600 truncate">{field.description}</p>
                )}
              </div>

              {/* required badge */}
              {field.isRequired && (
                <span className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded shrink-0">
                  Required
                </span>
              )}

              {/* actions */}
              <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setEditField({
                    id: field.id,
                    label: field.label,
                    labelKey: field.labelKey,
                    type: field.type,
                    description: field.description ?? "",
                    isRequired: field.isRequired,
                    index: field.index,
                    formId: field.formId,
                  })}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-600 hover:text-zinc-200 hover:bg-white/[0.06] transition-all"
                >
                  <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                    <path d="M11 2L14 5L6 13H3V10L11 2Z" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  onClick={() => setDeleteFieldTarget({ id: field.id, label: field.label })}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                    <path d="M3 4h10M6 4V3h4v1M5 4l.5 9h5L11 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border border-dashed border-white/[0.08] rounded-xl">
          <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5 text-violet-400">
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-zinc-500 text-sm">No fields yet</p>
          <p className="text-zinc-700 text-xs mt-0.5">Add fields to build your form</p>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 mt-4 bg-violet-500 hover:bg-violet-400 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
          >
            <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
              <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Add First Field
          </button>
        </div>
      )}

      {/* ─── Modals ─── */}

      {/* Add Field Modal */}
      {showAdd && (
        <Modal title="Add Field" onClose={() => { setShowAdd(false); setAddError(null); }}>
          <form onSubmit={handleAddField} className="space-y-4">
            <div>
              <label className="field-label">Label <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={addLabel}
                onChange={(e) => setAddLabel(e.target.value)}
                required maxLength={100}
                placeholder="e.g. Full Name"
                disabled={createField.isPending}
                className="form-input"
              />
            </div>
            <div>
              <label className="field-label">Type <span className="text-red-400">*</span></label>
              <select
                value={addType}
                onChange={(e) => setAddType(e.target.value as FieldType)}
                disabled={createField.isPending}
                className="form-input"
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea
                value={addDescription}
                onChange={(e) => setAddDescription(e.target.value)}
                rows={2} maxLength={300}
                placeholder="Optional helper text"
                disabled={createField.isPending}
                className="form-input resize-none"
              />
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div
                onClick={() => setAddRequired((v) => !v)}
                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  addRequired ? "bg-violet-500 border-violet-500" : "border-white/20 bg-white/[0.04]"
                }`}
              >
                {addRequired && (
                  <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5 text-white">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className="text-sm text-zinc-400">Required field</span>
            </label>
            {addError && <ErrorBox msg={addError} />}
            <ModalFooter
              onCancel={() => { setShowAdd(false); setAddError(null); }}
              submitLabel={createField.isPending ? "Adding..." : "Add Field"}
              disabled={!addLabel.trim() || createField.isPending}
            />
          </form>
        </Modal>
      )}

      {/* Edit Field Modal */}
      {editField && (
        <Modal title="Edit Field" onClose={() => { setEditField(null); setEditError(null); }}>
          <form onSubmit={handleUpdateField} className="space-y-4">
            <div>
              <label className="field-label">Label <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={editField.label}
                onChange={(e) => setEditField((f) => f ? { ...f, label: e.target.value } : f)}
                required maxLength={100}
                disabled={updateField.isPending}
                className="form-input"
              />
            </div>
            <div>
              <label className="field-label">Type</label>
              <select
                value={editField.type}
                onChange={(e) => setEditField((f) => f ? { ...f, type: e.target.value as FieldType } : f)}
                disabled={updateField.isPending}
                className="form-input"
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea
                value={editField.description}
                onChange={(e) => setEditField((f) => f ? { ...f, description: e.target.value } : f)}
                rows={2} maxLength={300}
                disabled={updateField.isPending}
                className="form-input resize-none"
              />
            </div>
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div
                onClick={() => setEditField((f) => f ? { ...f, isRequired: !f.isRequired } : f)}
                className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                  editField.isRequired ? "bg-violet-500 border-violet-500" : "border-white/20 bg-white/[0.04]"
                }`}
              >
                {editField.isRequired && (
                  <svg viewBox="0 0 12 12" fill="none" className="w-2.5 h-2.5 text-white">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <span className="text-sm text-zinc-400">Required field</span>
            </label>
            {editError && <ErrorBox msg={editError} />}
            <ModalFooter
              onCancel={() => { setEditField(null); setEditError(null); }}
              submitLabel={updateField.isPending ? "Saving..." : "Save Changes"}
              disabled={!editField.label.trim() || updateField.isPending}
            />
          </form>
        </Modal>
      )}

      {/* Delete Field Modal */}
      {deleteFieldTarget && (
        <Modal title="Delete Field" onClose={() => { setDeleteFieldTarget(null); setDeleteFieldError(null); }}>
          <p className="text-sm text-zinc-400 mb-5">
            Are you sure you want to delete the field{" "}
            <span className="text-white font-medium">&quot;{deleteFieldTarget.label}&quot;</span>?
          </p>
          {deleteFieldError && <ErrorBox msg={deleteFieldError} />}
          <div className="flex justify-end gap-3 mt-2">
            <button
              onClick={() => { setDeleteFieldTarget(null); setDeleteFieldError(null); }}
              disabled={deleteField.isPending}
              className="btn-secondary"
            >Cancel</button>
            <button
              onClick={handleDeleteField}
              disabled={deleteField.isPending}
              className="px-4 py-2 text-sm bg-red-500 hover:bg-red-400 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {deleteField.isPending ? "Deleting..." : "Delete Field"}
            </button>
          </div>
        </Modal>
      )}

      {/* Edit Form Modal */}
      {editFormOpen && (
        <Modal title="Edit Form" onClose={() => { setEditFormOpen(false); setEditFormError(null); }}>
          <form onSubmit={handleUpdateForm} className="space-y-4">
            <div>
              <label className="field-label">Title <span className="text-red-400">*</span></label>
              <input
                type="text"
                value={editFormTitle}
                onChange={(e) => setEditFormTitle(e.target.value)}
                required maxLength={55}
                disabled={updateForm.isPending}
                className="form-input"
              />
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea
                value={editFormDesc}
                onChange={(e) => setEditFormDesc(e.target.value)}
                rows={3} maxLength={300}
                disabled={updateForm.isPending}
                className="form-input resize-none"
              />
            </div>
            {editFormError && <ErrorBox msg={editFormError} />}
            <ModalFooter
              onCancel={() => { setEditFormOpen(false); setEditFormError(null); }}
              submitLabel={updateForm.isPending ? "Saving..." : "Save Changes"}
              disabled={!editFormTitle.trim() || updateForm.isPending}
            />
          </form>
        </Modal>
      )}

      {/* Delete Form Modal */}
      {deleteFormOpen && (
        <Modal title="Delete Form" onClose={() => { setDeleteFormOpen(false); setDeleteFormError(null); }}>
          <p className="text-sm text-zinc-400 mb-5">
            Are you sure you want to delete{" "}
            <span className="text-white font-medium">&quot;{form?.title}&quot;</span>? This will delete all fields permanently.
          </p>
          {deleteFormError && <ErrorBox msg={deleteFormError} />}
          <div className="flex justify-end gap-3 mt-2">
            <button
              onClick={() => { setDeleteFormOpen(false); setDeleteFormError(null); }}
              disabled={deleteFormMutation.isPending}
              className="btn-secondary"
            >Cancel</button>
            <button
              onClick={handleDeleteForm}
              disabled={deleteFormMutation.isPending}
              className="px-4 py-2 text-sm bg-red-500 hover:bg-red-400 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {deleteFormMutation.isPending ? "Deleting..." : "Delete Form"}
            </button>
          </div>
        </Modal>
      )}

      <style jsx>{`
        .field-label {
          display: block;
          font-size: 0.65rem;
          font-weight: 500;
          color: #a1a1aa;
          margin-bottom: 0.375rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .form-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 0.5rem;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          color: white;
          outline: none;
          transition: border-color 0.15s, background 0.15s;
        }
        .form-input:focus {
          border-color: rgba(139,92,246,0.6);
          background: rgba(255,255,255,0.06);
        }
        .form-input:disabled {
          opacity: 0.5;
        }
        .form-input option {
          background: #1a1a1a;
          color: white;
        }
        .btn-secondary {
          padding: 0.5rem 1rem;
          font-size: 0.875rem;
          color: #a1a1aa;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 0.5rem;
          transition: color 0.15s;
        }
        .btn-secondary:hover { color: #e4e4e7; }
        .btn-secondary:disabled { opacity: 0.5; }
      `}</style>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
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

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-3.5 py-2.5 text-sm text-red-400">
      {msg}
    </div>
  );
}

function ModalFooter({
  onCancel,
  submitLabel,
  disabled,
}: {
  onCancel: () => void;
  submitLabel: string;
  disabled: boolean;
}) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 text-sm text-zinc-400 hover:text-zinc-200 border border-white/[0.08] rounded-lg transition-colors"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={disabled}
        className="px-4 py-2 text-sm bg-violet-500 hover:bg-violet-400 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitLabel}
      </button>
    </div>
  );
}