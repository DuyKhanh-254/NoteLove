"use server";

import { createDefaultBoardItemLayout, desktopBoardConfig } from "@ka/core";
import { buildBoardItemImagePath, buildCoverImagePath } from "@ka/data";
import {
  createCalendarCustomEventInputSchema,
  createCoupleSpaceInputSchema,
  createWallNoteInputSchema,
  createWallPhotoMetadataSchema,
  joinCoupleSpaceInputSchema,
  updatePhotoDateTextInputSchema,
  updateWallNoteInputSchema,
  updateWallItemLayoutInputSchema,
  type Tables,
  type TablesInsert
} from "@ka/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type OnboardingActionState = {
  status: "idle" | "error";
  message: string | null;
};

type WallMutationActionState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

type ServerSupabaseClient = Awaited<ReturnType<typeof createServerSupabaseClient>>;

function readString(formData: FormData, fieldName: string): string {
  const value = formData.get(fieldName);
  return typeof value === "string" ? value : "";
}

function readFile(formData: FormData, fieldName: string): File | null {
  const value = formData.get(fieldName);
  return value instanceof File && value.size > 0 ? value : null;
}

function isMissingRowError(errorCode: string | undefined): boolean {
  return errorCode === "PGRST116";
}

async function requireActionUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error
  } = await supabase.auth.getUser();

  if (error) {
    return {
      supabase,
      errorMessage: error.message,
      user: null
    };
  }

  return {
    supabase,
    errorMessage: user ? null : "Please sign in before continuing.",
    user
  };
}

async function requireCoupleActionContext() {
  const authContext = await requireActionUser();

  if (!authContext.user) {
    return {
      ...authContext,
      coupleId: null
    };
  }

  const membershipResult = await authContext.supabase
    .from("couple_members")
    .select("couple_id")
    .eq("user_id", authContext.user.id)
    .maybeSingle();

  if (membershipResult.error && !isMissingRowError(membershipResult.error.code)) {
    return {
      ...authContext,
      coupleId: null,
      errorMessage: membershipResult.error.message
    };
  }

  return {
    ...authContext,
    coupleId: membershipResult.data?.couple_id ?? null,
    errorMessage: membershipResult.data ? null : "Join or create a couple space first."
  };
}

async function getNextWallDefaults(
  supabase: ServerSupabaseClient,
  coupleId: string,
  itemType: Tables<"wall_items">["item_type"]
) {
  const [countResult, topResult] = await Promise.all([
    supabase.from("wall_items").select("id", { count: "exact", head: true }).eq("couple_id", coupleId),
    supabase
      .from("wall_items")
      .select("z_index")
      .eq("couple_id", coupleId)
      .order("z_index", { ascending: false })
      .limit(1)
      .maybeSingle()
  ]);

  if (countResult.error) {
    throw new Error(`Failed to count wall items: ${countResult.error.message}`);
  }

  if (topResult.error && !isMissingRowError(topResult.error.code)) {
    throw new Error(`Failed to read wall stack: ${topResult.error.message}`);
  }

  const layout = createDefaultBoardItemLayout(itemType, countResult.count ?? 0);
  const stringConfig = desktopBoardConfig.strings[layout.stringIndex];

  if (!stringConfig) {
    throw new Error("Board layout could not resolve a valid string.");
  }

  return {
    layout,
    nextZIndex: (topResult.data?.z_index ?? 0) + 1,
    stringId: stringConfig.id
  };
}

async function cleanupWallItem(
  supabase: ServerSupabaseClient,
  wallItemId: string
) {
  await supabase.from("wall_items").delete().eq("id", wallItemId);
}

export async function createCoupleSpaceAction(
  _previousState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const parsed = createCoupleSpaceInputSchema.safeParse({
    birthDate: readString(formData, "birthDate"),
    coupleTitle: readString(formData, "coupleTitle"),
    displayName: readString(formData, "displayName"),
    relationshipStartDate: readString(formData, "relationshipStartDate")
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the form."
    };
  }

  const authContext = await requireActionUser();

  if (!authContext.user) {
    return {
      status: "error",
      message: authContext.errorMessage
    };
  }

  const { error } = await authContext.supabase.rpc("create_couple_space", {
    p_birth_date: parsed.data.birthDate ?? null,
    p_couple_title: parsed.data.coupleTitle,
    p_display_name: parsed.data.displayName,
    p_relationship_start_date: parsed.data.relationshipStartDate
  });

  if (error) {
    return {
      status: "error",
      message: error.message
    };
  }

  revalidatePath("/app");
  redirect("/app");
}

export async function joinCoupleSpaceAction(
  _previousState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const parsed = joinCoupleSpaceInputSchema.safeParse({
    birthDate: readString(formData, "birthDate"),
    displayName: readString(formData, "displayName"),
    inviteCode: readString(formData, "inviteCode")
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the invite form."
    };
  }

  const authContext = await requireActionUser();

  if (!authContext.user) {
    return {
      status: "error",
      message: authContext.errorMessage
    };
  }

  const { error } = await authContext.supabase.rpc("join_couple_space_by_code", {
    p_birth_date: parsed.data.birthDate ?? null,
    p_display_name: parsed.data.displayName,
    p_invite_code: parsed.data.inviteCode
  });

  if (error) {
    return {
      status: "error",
      message: error.message
    };
  }

  revalidatePath("/app");
  redirect("/app");
}

export async function createWallNoteAction(
  _previousState: WallMutationActionState,
  formData: FormData
): Promise<WallMutationActionState> {
  const parsed = createWallNoteInputSchema.safeParse({
    body: readString(formData, "body"),
    noteType: readString(formData, "noteType"),
    title: readString(formData, "title") || undefined
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the note details."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error",
      message: context.errorMessage
    };
  }

  try {
    const defaults = await getNextWallDefaults(context.supabase, context.coupleId, parsed.data.noteType);
    const wallItemId = crypto.randomUUID();
    const wallItemInsert: TablesInsert<"wall_items"> = {
      couple_id: context.coupleId,
      created_by: context.user.id,
      height_ratio: defaults.layout.size.height,
      id: wallItemId,
      item_type: parsed.data.noteType,
      normalized_x: defaults.layout.position.x,
      normalized_y: defaults.layout.position.y,
      rotation_deg: defaults.layout.rotationDeg,
      string_id: defaults.stringId,
      width_ratio: defaults.layout.size.width,
      z_index: defaults.nextZIndex
    };

    const wallInsert = await context.supabase.from("wall_items").insert(wallItemInsert);

    if (wallInsert.error) {
      return {
        status: "error",
        message: wallInsert.error.message
      };
    }

    const noteInsert = await context.supabase.from("note_items").insert({
      body: parsed.data.body,
      note_type: parsed.data.noteType,
      title: parsed.data.title?.trim() ? parsed.data.title.trim() : null,
      wall_item_id: wallItemId
    });

    if (noteInsert.error) {
      await cleanupWallItem(context.supabase, wallItemId);

      return {
        status: "error",
        message: noteInsert.error.message
      };
    }

    revalidatePath("/app");

    return {
      status: "success",
      message: "Your note is pinned to the wall."
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to create the note."
    };
  }
}

export async function createWallPhotoAction(
  _previousState: WallMutationActionState,
  formData: FormData
): Promise<WallMutationActionState> {
  const file = readFile(formData, "photo");

  if (!file) {
    return {
      status: "error",
      message: "Choose a photo to pin to the wall."
    };
  }

  if (!file.type.startsWith("image/")) {
    return {
      status: "error",
      message: "Only image uploads are supported."
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return {
      status: "error",
      message: "Photos must be 10 MB or smaller."
    };
  }

  const parsed = createWallPhotoMetadataSchema.safeParse({
    altText: readString(formData, "altText") || undefined,
    dateText: readString(formData, "dateText") || undefined
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the photo details."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error",
      message: context.errorMessage
    };
  }

  const wallItemId = crypto.randomUUID();
  const storagePath = buildBoardItemImagePath(context.coupleId, wallItemId, file.name);

  try {
    const defaults = await getNextWallDefaults(context.supabase, context.coupleId, "photo");
    const uploadResult = await context.supabase.storage.from("couple-media").upload(storagePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false
    });

    if (uploadResult.error) {
      return {
        status: "error",
        message: uploadResult.error.message
      };
    }

    const wallItemInsert: TablesInsert<"wall_items"> = {
      couple_id: context.coupleId,
      created_by: context.user.id,
      height_ratio: defaults.layout.size.height,
      id: wallItemId,
      item_type: "photo",
      normalized_x: defaults.layout.position.x,
      normalized_y: defaults.layout.position.y,
      rotation_deg: defaults.layout.rotationDeg,
      string_id: defaults.stringId,
      width_ratio: defaults.layout.size.width,
      z_index: defaults.nextZIndex
    };

    const wallInsert = await context.supabase.from("wall_items").insert(wallItemInsert);

    if (wallInsert.error) {
      await context.supabase.storage.from("couple-media").remove([storagePath]);

      return {
        status: "error",
        message: wallInsert.error.message
      };
    }

    const photoInsert = await context.supabase.from("photo_items").insert({
      alt_text: parsed.data.altText?.trim() ? parsed.data.altText.trim() : null,
      date_text: parsed.data.dateText?.trim() ? parsed.data.dateText.trim() : null,
      storage_path: storagePath,
      wall_item_id: wallItemId
    });

    if (photoInsert.error) {
      await cleanupWallItem(context.supabase, wallItemId);
      await context.supabase.storage.from("couple-media").remove([storagePath]);

      return {
        status: "error",
        message: photoInsert.error.message
      };
    }

    revalidatePath("/app");

    return {
      status: "success",
      message: "Your photo is hanging on the wall."
    };
  } catch (error) {
    await context.supabase.storage.from("couple-media").remove([storagePath]);

    return {
      status: "error",
      message: error instanceof Error ? error.message : "Failed to create the photo item."
    };
  }
}

export async function updateWallItemLayoutAction(input: unknown) {
  const parsed = updateWallItemLayoutInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Invalid wall position update."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error" as const,
      message: context.errorMessage
    };
  }

  const updateResult = await context.supabase
    .from("wall_items")
    .update({
      normalized_x: parsed.data.normalizedX,
      normalized_y: parsed.data.normalizedY,
      string_id: parsed.data.stringId,
      z_index: parsed.data.zIndex
    })
    .eq("couple_id", context.coupleId)
    .eq("id", parsed.data.wallItemId)
    .eq("version", parsed.data.version)
    .select("version")
    .single();

  if (updateResult.error) {
    return {
      status: "error" as const,
      message: updateResult.error.message
    };
  }

  revalidatePath("/app");

  return {
    status: "success" as const,
    version: updateResult.data.version
  };
}

export async function updatePhotoDateTextAction(input: unknown) {
  const parsed = updatePhotoDateTextInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Invalid date text."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error" as const,
      message: context.errorMessage
    };
  }

  const wallOwnership = await context.supabase
    .from("wall_items")
    .select("id")
    .eq("couple_id", context.coupleId)
    .eq("id", parsed.data.wallItemId)
    .maybeSingle();

  if (wallOwnership.error && !isMissingRowError(wallOwnership.error.code)) {
    return {
      status: "error" as const,
      message: wallOwnership.error.message
    };
  }

  if (!wallOwnership.data) {
    return {
      status: "error" as const,
      message: "That photo is not available in this couple space."
    };
  }

  const updateResult = await context.supabase
    .from("photo_items")
    .update({
      date_text: parsed.data.dateText.trim() ? parsed.data.dateText.trim() : null
    })
    .eq("wall_item_id", parsed.data.wallItemId);

  if (updateResult.error) {
    return {
      status: "error" as const,
      message: updateResult.error.message
    };
  }

  revalidatePath("/app");

  return {
    status: "success" as const
  };
}

export async function updateWallNoteAction(input: unknown) {
  const parsed = updateWallNoteInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Invalid note details."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error" as const,
      message: context.errorMessage
    };
  }

  const wallOwnership = await context.supabase
    .from("wall_items")
    .select("item_type")
    .eq("couple_id", context.coupleId)
    .eq("id", parsed.data.wallItemId)
    .maybeSingle();

  if (wallOwnership.error && !isMissingRowError(wallOwnership.error.code)) {
    return {
      status: "error" as const,
      message: wallOwnership.error.message
    };
  }

  if (!wallOwnership.data || wallOwnership.data.item_type === "photo") {
    return {
      status: "error" as const,
      message: "That note is not available in this couple space."
    };
  }

  const updateResult = await context.supabase
    .from("note_items")
    .update({
      body: parsed.data.body.trim(),
      title: parsed.data.title?.trim() ? parsed.data.title.trim() : null
    })
    .eq("wall_item_id", parsed.data.wallItemId)
    .select("title, body")
    .single();

  if (updateResult.error) {
    return {
      status: "error" as const,
      message: updateResult.error.message
    };
  }

  revalidatePath("/app");

  return {
    status: "success" as const,
    note: {
      body: updateResult.data.body,
      title: updateResult.data.title ?? undefined
    }
  };
}

export async function createCalendarEventAction(
  _previousState: WallMutationActionState,
  formData: FormData
): Promise<WallMutationActionState> {
  const parsed = createCalendarCustomEventInputSchema.safeParse({
    description: readString(formData, "description") || undefined,
    eventDate: readString(formData, "eventDate"),
    title: readString(formData, "title")
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the event details."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error",
      message: context.errorMessage
    };
  }

  const insertResult = await context.supabase.from("calendar_events").insert({
    couple_id: context.coupleId,
    created_by: context.user.id,
    description: parsed.data.description?.trim() ? parsed.data.description.trim() : null,
    event_date: parsed.data.eventDate,
    event_type: "custom",
    title: parsed.data.title.trim()
  });

  if (insertResult.error) {
    return {
      status: "error",
      message: insertResult.error.message
    };
  }

  revalidatePath("/app/calendar");

  return {
    status: "success",
    message: "Your custom date is now on the calendar."
  };
}

export async function updateLoadingCoverAction(
  _previousState: WallMutationActionState,
  formData: FormData
): Promise<WallMutationActionState> {
  const file = readFile(formData, "coverImage");

  if (!file) {
    return {
      status: "error",
      message: "Choose an image for the loading cover."
    };
  }

  if (!file.type.startsWith("image/")) {
    return {
      status: "error",
      message: "Only image uploads are supported for the loading cover."
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return {
      status: "error",
      message: "Loading covers must be 10 MB or smaller."
    };
  }

  const context = await requireCoupleActionContext();

  if (!context.user || !context.coupleId) {
    return {
      status: "error",
      message: context.errorMessage
    };
  }

  const relationshipResult = await context.supabase
    .from("relationship_settings")
    .select("loading_cover_path")
    .eq("couple_id", context.coupleId)
    .maybeSingle();

  if (relationshipResult.error) {
    return {
      status: "error",
      message: relationshipResult.error.message
    };
  }

  const storagePath = buildCoverImagePath(context.coupleId, file.name);
  const previousPath = relationshipResult.data?.loading_cover_path ?? null;
  const uploadResult = await context.supabase.storage.from("couple-media").upload(storagePath, file, {
    cacheControl: "3600",
    contentType: file.type,
    upsert: true
  });

  if (uploadResult.error) {
    return {
      status: "error",
      message: uploadResult.error.message
    };
  }

  const updateResult = await context.supabase
    .from("relationship_settings")
    .update({
      loading_cover_path: storagePath
    })
    .eq("couple_id", context.coupleId);

  if (updateResult.error) {
    return {
      status: "error",
      message: updateResult.error.message
    };
  }

  if (previousPath && previousPath !== storagePath) {
    await context.supabase.storage.from("couple-media").remove([previousPath]);
  }

  revalidatePath("/app");
  revalidatePath("/app/love-days");

  return {
    status: "success",
    message: "The loading cover has been updated."
  };
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
