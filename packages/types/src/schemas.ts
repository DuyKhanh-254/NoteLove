import { z } from "zod";

export const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected a YYYY-MM-DD date string.");

export const isoDateTimeSchema = z.string().datetime({ offset: true });

export const normalizedUnitIntervalSchema = z.number().min(0).max(1);

export const normalizedPositionSchema = z
  .object({
    x: normalizedUnitIntervalSchema,
    y: normalizedUnitIntervalSchema
  })
  .strict();

export const normalizedSizeSchema = z
  .object({
    width: z.number().positive().max(1),
    height: z.number().positive().max(1)
  })
  .strict();

export const boardItemLayoutSchema = z
  .object({
    position: normalizedPositionSchema,
    size: normalizedSizeSchema,
    rotationDeg: z.number().min(-20).max(20),
    stringIndex: z.number().int().min(0).max(2)
  })
  .strict();

export const boardItemKindSchema = z.enum(["sticky", "letter", "diary", "photo"]);

export const wallItemTypeSchema = z.enum(["sticky", "letter", "diary", "photo"]);
export const noteItemTypeSchema = z.enum(["sticky", "letter", "diary"]);
export const coupleMemberRoleSchema = z.enum(["owner", "partner"]);
export const calendarEventTypeSchema = z.enum([
  "birthday",
  "birthday-reminder",
  "anniversary",
  "holiday",
  "custom"
]);
export const holidayCategorySchema = z.enum(["public", "cultural", "romantic"]);
export const notificationTypeSchema = z.enum([
  "birthday-reminder",
  "birthday-day",
  "anniversary",
  "system"
]);
export const notificationChannelSchema = z.enum(["in_app", "email", "push"]);
export const notificationStatusSchema = z.enum(["pending", "sent", "failed", "read", "dismissed"]);
export const devicePlatformSchema = z.enum(["ios", "android", "web"]);

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(320)
  .email("Enter a valid email address.");

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, "Display name is required.")
  .max(80, "Display name must be 80 characters or fewer.");

export const coupleTitleSchema = z
  .string()
  .trim()
  .min(1, "Couple space name is required.")
  .max(120, "Couple space name must be 120 characters or fewer.");

export const inviteCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
  .pipe(z.string().regex(/^[A-Z0-9]{8}$/, "Invite code must be 8 letters or numbers."));

export const optionalDateInputSchema = z
  .union([dateOnlySchema, z.literal("")])
  .transform((value) => (value === "" ? undefined : value));

export const textNoteContentSchema = z
  .object({
    title: z.string().trim().max(80).optional(),
    body: z.string().min(1).max(1200)
  })
  .strict();

export const photoNoteContentSchema = z
  .object({
    imageUrl: z.string().min(1).max(10000),
    altText: z.string().max(160).optional(),
    dateLabel: z.string().min(1).max(48)
  })
  .strict();

export const boardItemBaseSchema = z
  .object({
    id: z.string().uuid(),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema,
    layout: boardItemLayoutSchema
  })
  .strict();

export const stickyNoteSchema = boardItemBaseSchema.extend({
  kind: z.literal("sticky"),
  content: textNoteContentSchema
});

export const letterNoteSchema = boardItemBaseSchema.extend({
  kind: z.literal("letter"),
  content: textNoteContentSchema
});

export const diaryNoteSchema = boardItemBaseSchema.extend({
  kind: z.literal("diary"),
  content: textNoteContentSchema
});

export const photoBoardItemSchema = boardItemBaseSchema.extend({
  kind: z.literal("photo"),
  content: photoNoteContentSchema
});

export const boardItemSchema = z.discriminatedUnion("kind", [
  stickyNoteSchema,
  letterNoteSchema,
  diaryNoteSchema,
  photoBoardItemSchema
]);

export const birthdayPersonSchema = z
  .object({
    id: z.string().uuid(),
    name: displayNameSchema,
    role: z.enum(["self", "partner"]),
    birthDate: dateOnlySchema
  })
  .strict();

export const relationshipSettingsSnapshotSchema = z
  .object({
    coupleId: z.string().uuid(),
    title: z.string().min(1).max(120),
    relationshipStartDate: dateOnlySchema,
    coverImagePath: z.string().min(1).max(512).optional()
  })
  .strict();

export const calendarEntrySchema = z
  .object({
    id: z.string().min(1).max(120),
    kind: z.enum(["holiday", "birthday", "birthday-reminder", "anniversary", "custom"]),
    title: z.string().min(1).max(140),
    date: dateOnlySchema,
    description: z.string().min(1).max(240).optional(),
    emphasis: z.enum(["warm", "accent", "neutral"])
  })
  .strict();

export const wallBoardSnapshotSchema = z
  .object({
    relationship: relationshipSettingsSnapshotSchema,
    birthdays: z.array(birthdayPersonSchema),
    items: z.array(boardItemSchema)
  })
  .strict();

export const profileSchema = z
  .object({
    id: z.string().uuid(),
    email: emailSchema.nullable(),
    displayName: displayNameSchema,
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const coupleSchema = z
  .object({
    id: z.string().uuid(),
    inviteCode: inviteCodeSchema,
    title: coupleTitleSchema,
    createdBy: z.string().uuid(),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const coupleMemberSchema = z
  .object({
    id: z.string().uuid(),
    coupleId: z.string().uuid(),
    userId: z.string().uuid(),
    memberRole: coupleMemberRoleSchema,
    displayName: displayNameSchema,
    birthDate: dateOnlySchema.optional(),
    joinedAt: isoDateTimeSchema
  })
  .strict();

export const relationshipSettingsSchema = z
  .object({
    coupleId: z.string().uuid(),
    relationshipStartDate: dateOnlySchema,
    holidayRegion: z.string().trim().min(2).max(16),
    timezone: z.string().trim().min(1).max(64),
    birthdayReminderDaysBefore: z.number().int().min(0).max(30),
    birthdayReminderOnDay: z.boolean(),
    loadingCoverPath: z.string().trim().max(512).optional(),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const wallItemRecordSchema = z
  .object({
    id: z.string().uuid(),
    coupleId: z.string().uuid(),
    itemType: wallItemTypeSchema,
    createdBy: z.string().uuid(),
    normalizedX: normalizedUnitIntervalSchema,
    normalizedY: normalizedUnitIntervalSchema,
    rotationDeg: z.number().min(-30).max(30),
    zIndex: z.number().int().min(0).max(10000),
    stringId: z.string().trim().min(1).max(80),
    widthRatio: z.number().positive().max(1),
    heightRatio: z.number().positive().max(1),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema,
    version: z.number().int().positive()
  })
  .strict();

export const noteItemSchema = z
  .object({
    wallItemId: z.string().uuid(),
    noteType: noteItemTypeSchema,
    title: z.string().trim().max(120).optional(),
    body: z.string().trim().min(1).max(4000),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const createWallNoteInputSchema = z
  .object({
    noteType: noteItemTypeSchema,
    title: z.string().trim().max(120).optional(),
    body: z.string().trim().min(1).max(4000)
  })
  .strict();

export const photoItemSchema = z
  .object({
    wallItemId: z.string().uuid(),
    storagePath: z.string().trim().min(1).max(1024),
    altText: z.string().trim().max(160).optional(),
    dateText: z.string().trim().max(48).optional(),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const createWallPhotoMetadataSchema = z
  .object({
    altText: z.string().trim().max(160).optional(),
    dateText: z.string().trim().max(48).optional()
  })
  .strict();

export const updateWallItemLayoutInputSchema = z
  .object({
    wallItemId: z.string().uuid(),
    normalizedX: normalizedUnitIntervalSchema,
    normalizedY: normalizedUnitIntervalSchema,
    zIndex: z.number().int().min(0).max(10000),
    stringId: z.string().trim().min(1).max(80),
    version: z.number().int().positive()
  })
  .strict();

export const updatePhotoDateTextInputSchema = z
  .object({
    wallItemId: z.string().uuid(),
    dateText: z.string().trim().max(48)
  })
  .strict();

export const updateWallNoteInputSchema = z
  .object({
    wallItemId: z.string().uuid(),
    title: z.string().trim().max(120).optional(),
    body: z.string().trim().min(1).max(4000)
  })
  .strict();

export const createCalendarCustomEventInputSchema = z
  .object({
    title: z.string().trim().min(1).max(140),
    eventDate: dateOnlySchema,
    description: z.string().trim().max(240).optional()
  })
  .strict();

export const wallRenderableItemBaseSchema = z
  .object({
    coupleId: z.string().uuid(),
    createdBy: z.string().uuid(),
    id: z.string().uuid(),
    layout: boardItemLayoutSchema,
    stringId: z.string().trim().min(1).max(80),
    version: z.number().int().positive(),
    zIndex: z.number().int().min(0).max(10000)
  })
  .strict();

export const wallNoteRenderableSchema = wallRenderableItemBaseSchema.extend({
  itemType: noteItemTypeSchema,
  content: z
    .object({
      body: z.string().min(1).max(4000),
      title: z.string().max(120).optional()
    })
    .strict()
});

export const wallPhotoRenderableSchema = wallRenderableItemBaseSchema.extend({
  itemType: z.literal("photo"),
  content: z
    .object({
      altText: z.string().max(160).optional(),
      dateText: z.string().max(48).optional(),
      imageUrl: z.string().url().optional(),
      storagePath: z.string().min(1).max(1024)
    })
    .strict()
});

export const wallRenderableItemSchema = z.discriminatedUnion("itemType", [
  wallNoteRenderableSchema,
  wallPhotoRenderableSchema
]);

export const calendarEventSchema = z
  .object({
    id: z.string().uuid(),
    coupleId: z.string().uuid(),
    eventType: calendarEventTypeSchema,
    title: z.string().trim().min(1).max(140),
    description: z.string().trim().max(240).optional(),
    eventDate: dateOnlySchema,
    recurrenceRule: z.string().trim().max(120).optional(),
    sourceMemberId: z.string().uuid().optional(),
    holidayDateId: z.string().uuid().optional(),
    createdBy: z.string().uuid().optional(),
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const holidayDateSchema = z
  .object({
    id: z.string().uuid(),
    countryCode: z.string().trim().min(2).max(8),
    holidayDate: dateOnlySchema,
    slug: z.string().trim().min(1).max(80),
    localName: z.string().trim().min(1).max(160),
    englishName: z.string().trim().min(1).max(160),
    category: holidayCategorySchema,
    createdAt: isoDateTimeSchema
  })
  .strict();

export const notificationSchema = z
  .object({
    id: z.string().uuid(),
    coupleId: z.string().uuid(),
    recipientUserId: z.string().uuid(),
    notificationType: notificationTypeSchema,
    channel: notificationChannelSchema,
    status: notificationStatusSchema,
    title: z.string().trim().min(1).max(140),
    body: z.string().trim().min(1).max(4000),
    payload: z.record(z.string(), z.unknown()),
    scheduledFor: isoDateTimeSchema,
    sentAt: isoDateTimeSchema.optional(),
    readAt: isoDateTimeSchema.optional(),
    createdAt: isoDateTimeSchema
  })
  .strict();

export const deviceTokenSchema = z
  .object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    platform: devicePlatformSchema,
    token: z.string().trim().min(1).max(512),
    deviceLabel: z.string().trim().max(120).optional(),
    lastSeenAt: isoDateTimeSchema,
    createdAt: isoDateTimeSchema,
    updatedAt: isoDateTimeSchema
  })
  .strict();

export const authEmailSignInInputSchema = z
  .object({
    email: emailSchema
  })
  .strict();

export const createCoupleSpaceInputSchema = z
  .object({
    displayName: displayNameSchema,
    coupleTitle: coupleTitleSchema,
    relationshipStartDate: dateOnlySchema,
    birthDate: optionalDateInputSchema
  })
  .strict();

export const joinCoupleSpaceInputSchema = z
  .object({
    displayName: displayNameSchema,
    inviteCode: inviteCodeSchema,
    birthDate: optionalDateInputSchema
  })
  .strict();

export const webClientEnvSchema = z
  .object({
    NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
    NEXT_PUBLIC_SITE_URL: z.string().url()
  })
  .strict();

export const webServerEnvSchema = webClientEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional()
});
