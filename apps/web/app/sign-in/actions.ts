"use server";

import { authEmailSignInInputSchema } from "@ka/types";
import { getSiteUrl } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type SignInActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

function readString(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);
  return typeof value === "string" ? value : "";
}

export async function requestEmailSignInAction(
  _previousState: SignInActionState,
  formData: FormData
): Promise<SignInActionState> {
  const parsed = authEmailSignInInputSchema.safeParse({
    email: readString(formData, "email")
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Enter a valid email address."
    };
  }

  const supabase = await createServerSupabaseClient();
  const redirectTo = `${getSiteUrl()}/auth/callback?next=/app`;
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: redirectTo
    }
  });

  if (error) {
    return {
      status: "error",
      message: error.message
    };
  }

  return {
    status: "success",
    message: "Check your email for the secure sign-in link."
  };
}
