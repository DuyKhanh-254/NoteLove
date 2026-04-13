import { desktopBoardConfig } from "@ka/core";
import {
  wallNoteRenderableSchema,
  wallPhotoRenderableSchema,
  type WallRenderableItem
} from "@ka/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
export type { WallRenderableItem } from "@ka/types";

function maybeTrimmed(value: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function getStringIndex(stringId: string): number {
  const resolvedIndex = desktopBoardConfig.strings.findIndex((entry) => entry.id === stringId);
  return resolvedIndex === -1 ? 0 : resolvedIndex;
}

async function createSignedCoupleMediaUrl(
  storagePath: string
): Promise<string | undefined> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from("couple-media")
    .createSignedUrl(storagePath, 60 * 60);

  if (error || !data?.signedUrl) {
    return undefined;
  }

  return data.signedUrl;
}

async function createSignedCoupleMediaUrlMap(
  storagePaths: readonly string[]
): Promise<Map<string, string>> {
  const uniquePaths = [...new Set(storagePaths.filter(Boolean))];

  if (uniquePaths.length === 0) {
    return new Map<string, string>();
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from("couple-media")
    .createSignedUrls(uniquePaths, 60 * 60);

  if (error || !data) {
    return new Map<string, string>();
  }

  const signedUrlByPath = new Map<string, string>();

  for (const entry of data) {
    if (!entry.path || !entry.signedUrl) {
      continue;
    }

    signedUrlByPath.set(entry.path, entry.signedUrl);
  }

  return signedUrlByPath;
}

export async function getWallRenderableItems(coupleId: string): Promise<WallRenderableItem[]> {
  const supabase = await createServerSupabaseClient();
  const { data: wallRows, error: wallError } = await supabase
    .from("wall_items")
    .select("*")
    .eq("couple_id", coupleId)
    .order("z_index", { ascending: true })
    .order("created_at", { ascending: true });

  if (wallError) {
    throw new Error(`Failed to load wall items: ${wallError.message}`);
  }

  if (!wallRows.length) {
    return [];
  }

  const wallItemIds = wallRows.map((row) => row.id);

  const [noteResult, photoResult] = await Promise.all([
    supabase.from("note_items").select("*").in("wall_item_id", wallItemIds),
    supabase.from("photo_items").select("*").in("wall_item_id", wallItemIds)
  ]);

  if (noteResult.error) {
    throw new Error(`Failed to load note items: ${noteResult.error.message}`);
  }

  if (photoResult.error) {
    throw new Error(`Failed to load photo items: ${photoResult.error.message}`);
  }

  const noteByWallItemId = new Map(noteResult.data.map((row) => [row.wall_item_id, row] as const));
  const photoByWallItemId = new Map(photoResult.data.map((row) => [row.wall_item_id, row] as const));
  const signedUrlByPath = await createSignedCoupleMediaUrlMap(
    photoResult.data.map((row) => row.storage_path)
  );

  return wallRows.map((row) => {
    const base = {
      coupleId: row.couple_id,
      createdBy: row.created_by,
      id: row.id,
      layout: {
        position: {
          x: row.normalized_x,
          y: row.normalized_y
        },
        rotationDeg: row.rotation_deg,
        size: {
          height: row.height_ratio,
          width: row.width_ratio
        },
        stringIndex: getStringIndex(row.string_id)
      },
      stringId: row.string_id,
      version: row.version,
      zIndex: row.z_index
    };

    if (row.item_type === "photo") {
      const photo = photoByWallItemId.get(row.id);

      return wallPhotoRenderableSchema.parse({
        ...base,
        content: {
          altText: maybeTrimmed(photo?.alt_text ?? null),
          dateText: maybeTrimmed(photo?.date_text ?? null),
          imageUrl: photo ? signedUrlByPath.get(photo.storage_path) : undefined,
          storagePath: photo?.storage_path ?? ""
        },
        itemType: row.item_type
      });
    }

    const note = noteByWallItemId.get(row.id);

    return wallNoteRenderableSchema.parse({
      ...base,
      content: {
        body: note?.body ?? "",
        title: maybeTrimmed(note?.title ?? null)
      },
      itemType: row.item_type
    });
  });
}

export type LatestPhotoMemory = {
  altText?: string | undefined;
  dateText?: string | undefined;
  imageUrl?: string | undefined;
  rotationDeg: number;
};

export async function getLatestPhotoMemory(
  coupleId: string
): Promise<LatestPhotoMemory | null> {
  const supabase = await createServerSupabaseClient();
  const latestWallResult = await supabase
    .from("wall_items")
    .select("id, rotation_deg")
    .eq("couple_id", coupleId)
    .eq("item_type", "photo")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestWallResult.error) {
    throw new Error(`Failed to load latest photo memory: ${latestWallResult.error.message}`);
  }

  if (!latestWallResult.data) {
    return null;
  }

  const photoResult = await supabase
    .from("photo_items")
    .select("alt_text, date_text, storage_path")
    .eq("wall_item_id", latestWallResult.data.id)
    .maybeSingle();

  if (photoResult.error) {
    throw new Error(`Failed to load latest photo memory details: ${photoResult.error.message}`);
  }

  if (!photoResult.data) {
    return null;
  }

  return {
    altText: maybeTrimmed(photoResult.data.alt_text),
    dateText: maybeTrimmed(photoResult.data.date_text),
    imageUrl: await createSignedCoupleMediaUrl(photoResult.data.storage_path),
    rotationDeg: latestWallResult.data.rotation_deg
  };
}

export type PhotoMemory = {
  altText?: string | undefined;
  createdAt: string;
  dateText?: string | undefined;
  id: string;
  imageUrl?: string | undefined;
  rotationDeg: number;
};

export async function getPhotoMemories(
  coupleId: string,
  options?: {
    limit?: number;
  }
): Promise<PhotoMemory[]> {
  const supabase = await createServerSupabaseClient();
  const limit = options?.limit ?? 12;
  const wallResult = await supabase
    .from("wall_items")
    .select("id, rotation_deg, created_at")
    .eq("couple_id", coupleId)
    .eq("item_type", "photo")
    .order("created_at", { ascending: true })
    .limit(limit);

  if (wallResult.error) {
    throw new Error(`Failed to load photo memories: ${wallResult.error.message}`);
  }

  if (!wallResult.data.length) {
    return [];
  }

  const photoResult = await supabase
    .from("photo_items")
    .select("wall_item_id, alt_text, date_text, storage_path")
    .in(
      "wall_item_id",
      wallResult.data.map((row) => row.id)
    );

  if (photoResult.error) {
    throw new Error(`Failed to load photo memory details: ${photoResult.error.message}`);
  }

  const photoByWallItemId = new Map(photoResult.data.map((row) => [row.wall_item_id, row] as const));
  const signedUrlByPath = await createSignedCoupleMediaUrlMap(
    photoResult.data.map((row) => row.storage_path)
  );

  return wallResult.data.map((row) => {
    const photo = photoByWallItemId.get(row.id);

    return {
      altText: maybeTrimmed(photo?.alt_text ?? null),
      createdAt: row.created_at,
      dateText: maybeTrimmed(photo?.date_text ?? null),
      id: row.id,
      imageUrl: photo ? signedUrlByPath.get(photo.storage_path) : undefined,
      rotationDeg: row.rotation_deg
    };
  });
}

export async function getSignedCoverImageUrl(
  storagePath: string | null | undefined
): Promise<string | undefined> {
  if (!storagePath) {
    return undefined;
  }

  return createSignedCoupleMediaUrl(storagePath);
}
