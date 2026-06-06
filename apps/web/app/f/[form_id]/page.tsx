"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useGetFormFields } from "~/hooks/form-fields";
import { useSubmitForm } from "~/hooks/submission";

type FieldType = "TEXT" | "NUMBER" | "EMAIL" | "YES_NO" | "PASSWORD";

export default function FillFormPage() {
  const params = useParams<{ form_id: string }>();
  const formId = params.form_id;

  const { data: fields, isLoading, error } = useGetFormFields(formId);
  const submitForm = useSubmitForm();

  const [values, setValues] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const sortedFields = fields ? [...fields].sort((a, b) => a.index - b.index) : [];

  const handleChange = (fieldId: string, value: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!fields) return;

    const response = sortedFields.map((field) => ({
      fieldId: field.id,
      labelKey: field.labelKey,
      value: values[field.id] ?? "",
    }));

    try {
      const result = await submitForm.mutateAsync({ formId, response });
      setSubmissionId(result.submissionId);
      setSubmitted(true);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Submission failed. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-6 h-6 text-violet-400" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-zinc-500 text-sm">Loading form...</p>
        </div>
      </div>
    );
  }

  if (error || !fields) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto mb-3">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-red-400">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
              <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-zinc-300 font-medium">Form not found</p>
          <p className="text-zinc-600 text-sm mt-1">This form may not exist or has been removed.</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center px-4">
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative text-center">
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-emerald-600/10 blur-3xl pointer-events-none" />
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center mx-auto mb-5">
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-emerald-400">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Response submitted!</h1>
          <p className="text-zinc-500 text-sm">Thank you for filling out this form.</p>
          {submissionId && (
            <p className="text-zinc-700 text-xs mt-2 font-mono">ID: {submissionId}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-12 px-4">
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative max-w-lg mx-auto">
        {/* Brand */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-7 h-7 rounded-md bg-violet-500 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 text-white">
              <path d="M3 4h10M3 8h10M3 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
          <span className="text-zinc-400 text-sm font-medium">FormCraft</span>
        </div>

        {/* Form card */}
        <div className="bg-[#111111] border border-white/[0.06] rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
          {/* Form title area */}
          <div className="px-6 py-5 border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-violet-400">
                  <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.25" />
                  <path d="M5 5.5h6M5 8h6M5 10.5h4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-zinc-600 mb-0.5">{sortedFields.length} field{sortedFields.length !== 1 ? "s" : ""}</p>
                <p className="text-white font-semibold text-sm">Fill out all required fields</p>
              </div>
            </div>
          </div>

          {/* Fields */}
          <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
            {sortedFields.length === 0 ? (
              <p className="text-zinc-600 text-sm text-center py-8">This form has no fields yet.</p>
            ) : (
              sortedFields.map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-medium text-zinc-200 mb-1.5">
                    {field.label}
                    {field.isRequired && (
                      <span className="text-red-400 ml-1">*</span>
                    )}
                  </label>
                  {field.description && (
                    <p className="text-xs text-zinc-600 mb-2">{field.description}</p>
                  )}
                  <FieldInput
                    field={field}
                    value={values[field.id] ?? ""}
                    onChange={(v) => handleChange(field.id, v)}
                    disabled={submitForm.isPending}
                  />
                </div>
              ))
            )}

            {submitError && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
                {submitError}
              </div>
            )}

            {sortedFields.length > 0 && (
              <button
                type="submit"
                disabled={submitForm.isPending}
                className="w-full bg-violet-500 hover:bg-violet-400 text-white font-medium rounded-lg py-2.5 text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {submitForm.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  "Submit Response"
                )}
              </button>
            )}
          </form>
        </div>

        <p className="text-center text-zinc-700 text-xs mt-6">Powered by FormCraft</p>
      </div>
    </div>
  );
}

function FieldInput({
  field,
  value,
  onChange,
  disabled,
}: {
  field: { type: FieldType; label: string; isRequired: boolean };
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  const baseClass =
    "w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-violet-500/60 focus:bg-white/[0.06] transition-all disabled:opacity-50";

  switch (field.type) {
    case "TEXT":
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={field.isRequired}
          disabled={disabled}
          placeholder={`Enter ${field.label.toLowerCase()}`}
          className={baseClass}
        />
      );
    case "NUMBER":
      return (
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={field.isRequired}
          disabled={disabled}
          placeholder="0"
          className={baseClass}
        />
      );
    case "EMAIL":
      return (
        <input
          type="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={field.isRequired}
          disabled={disabled}
          placeholder="you@example.com"
          className={baseClass}
        />
      );
    case "PASSWORD":
      return (
        <input
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={field.isRequired}
          disabled={disabled}
          placeholder="••••••••"
          className={baseClass}
        />
      );
    case "YES_NO":
      return (
        <div className="flex gap-3">
          {["Yes", "No"].map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt.toLowerCase())}
              disabled={disabled}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
                value === opt.toLowerCase()
                  ? "bg-violet-500 border-violet-500 text-white"
                  : "border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200 bg-white/[0.03]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      );
    default:
      return null;
  }
}