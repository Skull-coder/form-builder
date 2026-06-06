"use client";

import { trpc } from "~/trpc/client";

export function useGetFormFields(formId: string) {
  return trpc.formFields.getFormFields.useQuery(
    { formId },
    { enabled: !!formId, staleTime: 1000 * 30 }
  );
}

export function useCreateFormField() {
  const utils = trpc.useUtils();
  return trpc.formFields.createFormField.useMutation({
    onSuccess: (_data, vars) => {
      void utils.formFields.getFormFields.invalidate({ formId: vars.formId });
    },
  });
}

export function useUpdateFormField() {
  const utils = trpc.useUtils();
  return trpc.formFields.updateFormField.useMutation({
    onSuccess: (data) => {
      void utils.formFields.getFormFields.invalidate({ formId: data.formId });
    },
  });
}

export function useDeleteFormField() {
  const utils = trpc.useUtils();
  return trpc.formFields.deleteFormField.useMutation({
    onSuccess: (_data, _vars, _context) => {
      // invalidate all form-fields queries since we don't have formId on delete output
      void utils.formFields.invalidate();
    },
  });
}

export function useReorderFormFields() {
  const utils = trpc.useUtils();
  return trpc.formFields.reorderFormFields.useMutation({
    onSuccess: (_data, vars) => {
      void utils.formFields.getFormFields.invalidate({ formId: vars.formId });
    },
  });
}