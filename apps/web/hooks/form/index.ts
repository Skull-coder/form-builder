"use client";

import { trpc } from "~/trpc/client";

export function useGetForms() {
  return trpc.forms.getForms.useQuery(undefined, {
    staleTime: 1000 * 30,
  });
}

export function useCreateForm() {
  const utils = trpc.useUtils();
  return trpc.forms.createForm.useMutation({
    onSuccess: () => {
      void utils.forms.getForms.invalidate();
    },
  });
}

export function useUpdateForm() {
  const utils = trpc.useUtils();
  return trpc.forms.updateForm.useMutation({
    onSuccess: () => {
      void utils.forms.getForms.invalidate();
    },
  });
}

export function useDeleteForm() {
  const utils = trpc.useUtils();
  return trpc.forms.deleteForm.useMutation({
    onSuccess: () => {
      void utils.forms.getForms.invalidate();
    },
  });
}