import { cache } from "react";
import type { PostgrestError, User } from "@supabase/supabase-js";
import type { Tables } from "@ka/types";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type ViewerCoupleSpace = {
  user: User;
  profile: Tables<"profiles"> | null;
  membership: Tables<"couple_members"> | null;
  couple: Tables<"couples"> | null;
  relationshipSettings: Tables<"relationship_settings"> | null;
  members: Tables<"couple_members">[];
};

function isMissingRowError(error: PostgrestError | null): boolean {
  return error?.code === "PGRST116";
}

function unwrapMaybeSingle<RowType>(
  data: RowType | null,
  error: PostgrestError | null,
  context: string
): RowType | null {
  if (!error || isMissingRowError(error)) {
    return data;
  }

  throw new Error(`${context}: ${error.message}`);
}

export const getSignedInUser = cache(async (): Promise<User | null> => {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error(`Failed to read authenticated user: ${error.message}`);
  }

  return user;
});

export async function requireSignedInUser(): Promise<User> {
  const user = await getSignedInUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

export const getViewerCoupleSpace = cache(async (): Promise<ViewerCoupleSpace | null> => {
  const user = await getSignedInUser();

  if (!user) {
    return null;
  }

  const supabase = await createServerSupabaseClient();

  const [profileResult, membershipResult] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("couple_members").select("*").eq("user_id", user.id).maybeSingle()
  ]);

  const profile = unwrapMaybeSingle(profileResult.data, profileResult.error, "Failed to load profile");
  const membership = unwrapMaybeSingle(
    membershipResult.data,
    membershipResult.error,
    "Failed to load couple membership"
  );

  if (!membership) {
    return {
      user,
      profile,
      membership: null,
      couple: null,
      relationshipSettings: null,
      members: []
    };
  }

  const [coupleResult, relationshipSettingsResult, membersResult] = await Promise.all([
    supabase.from("couples").select("*").eq("id", membership.couple_id).maybeSingle(),
    supabase
      .from("relationship_settings")
      .select("*")
      .eq("couple_id", membership.couple_id)
      .maybeSingle(),
    supabase
      .from("couple_members")
      .select("*")
      .eq("couple_id", membership.couple_id)
      .order("member_role", { ascending: true })
  ]);

  const couple = unwrapMaybeSingle(coupleResult.data, coupleResult.error, "Failed to load couple");
  const relationshipSettings = unwrapMaybeSingle(
    relationshipSettingsResult.data,
    relationshipSettingsResult.error,
    "Failed to load relationship settings"
  );

  if (membersResult.error) {
    throw new Error(`Failed to load couple members: ${membersResult.error.message}`);
  }

  return {
    user,
    profile,
    membership,
    couple,
    relationshipSettings,
    members: membersResult.data
  };
});
