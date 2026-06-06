"use client";

import { trpc } from "~/trpc/client";

export function useSubmitForm() {
  return trpc.submission.submitForm.useMutation();
}

export function useGetSubmissions(formId: string) {
  return trpc.submission.getSubmissions.useQuery(
    { formId },
    { enabled: !!formId, staleTime: 1000 * 30 }
  );
}