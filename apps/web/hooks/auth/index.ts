"use client";

import { trpc } from "~/trpc/client";
import { useRouter } from "next/navigation";

export function useSignup() {
  const router = useRouter();
  const mutation = trpc.auth.createUserWithEmailAndPassword.useMutation({
    onSuccess: () => {
      router.push("/dashboard");
    },
  });

  return mutation;
}

export function useLogin() {
  const router = useRouter();
  const mutation = trpc.auth.signinUserWithEmailAndPassword.useMutation({
    onSuccess: () => {
      router.push("/dashboard");
    },
  });

  return mutation;
}

export function useMe() {
  return trpc.auth.loggedInUserInfo.useQuery(undefined, {
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}