import type { z } from "zod";
import type { Database, Enums, Json, Tables, TablesInsert, TablesUpdate } from "./database";
import {
  authEmailSignInInputSchema,
  birthdayPersonSchema,
  boardItemKindSchema,
  boardItemLayoutSchema,
  boardItemSchema,
  calendarEntrySchema,
  calendarEventSchema,
  calendarEventTypeSchema,
  coupleMemberRoleSchema,
  coupleMemberSchema,
  coupleSchema,
  coupleTitleSchema,
  createCalendarCustomEventInputSchema,
  createWallNoteInputSchema,
  createWallPhotoMetadataSchema,
  dateOnlySchema,
  devicePlatformSchema,
  deviceTokenSchema,
  diaryNoteSchema,
  displayNameSchema,
  emailSchema,
  holidayCategorySchema,
  holidayDateSchema,
  inviteCodeSchema,
  isoDateTimeSchema,
  joinCoupleSpaceInputSchema,
  letterNoteSchema,
  normalizedPositionSchema,
  normalizedSizeSchema,
  normalizedUnitIntervalSchema,
  noteItemSchema,
  noteItemTypeSchema,
  notificationChannelSchema,
  notificationSchema,
  notificationStatusSchema,
  notificationTypeSchema,
  optionalDateInputSchema,
  photoBoardItemSchema,
  photoItemSchema,
  photoNoteContentSchema,
  profileSchema,
  relationshipSettingsSchema,
  relationshipSettingsSnapshotSchema,
  stickyNoteSchema,
  textNoteContentSchema,
  updatePhotoDateTextInputSchema,
  updateWallNoteInputSchema,
  updateWallItemLayoutInputSchema,
  wallBoardSnapshotSchema,
  wallNoteRenderableSchema,
  wallPhotoRenderableSchema,
  wallRenderableItemBaseSchema,
  wallRenderableItemSchema,
  wallItemRecordSchema,
  wallItemTypeSchema,
  webClientEnvSchema,
  webServerEnvSchema,
  createCoupleSpaceInputSchema
} from "./schemas";

export {
  authEmailSignInInputSchema,
  birthdayPersonSchema,
  boardItemKindSchema,
  boardItemLayoutSchema,
  boardItemSchema,
  calendarEntrySchema,
  calendarEventSchema,
  calendarEventTypeSchema,
  coupleMemberRoleSchema,
  coupleMemberSchema,
  coupleSchema,
  coupleTitleSchema,
  createCalendarCustomEventInputSchema,
  createWallNoteInputSchema,
  createWallPhotoMetadataSchema,
  createCoupleSpaceInputSchema,
  dateOnlySchema,
  devicePlatformSchema,
  deviceTokenSchema,
  diaryNoteSchema,
  displayNameSchema,
  emailSchema,
  holidayCategorySchema,
  holidayDateSchema,
  inviteCodeSchema,
  isoDateTimeSchema,
  joinCoupleSpaceInputSchema,
  letterNoteSchema,
  normalizedPositionSchema,
  normalizedSizeSchema,
  normalizedUnitIntervalSchema,
  noteItemSchema,
  noteItemTypeSchema,
  notificationChannelSchema,
  notificationSchema,
  notificationStatusSchema,
  notificationTypeSchema,
  optionalDateInputSchema,
  photoBoardItemSchema,
  photoItemSchema,
  photoNoteContentSchema,
  profileSchema,
  relationshipSettingsSchema,
  relationshipSettingsSnapshotSchema,
  stickyNoteSchema,
  textNoteContentSchema,
  updatePhotoDateTextInputSchema,
  updateWallNoteInputSchema,
  updateWallItemLayoutInputSchema,
  wallBoardSnapshotSchema,
  wallNoteRenderableSchema,
  wallPhotoRenderableSchema,
  wallRenderableItemBaseSchema,
  wallRenderableItemSchema,
  wallItemRecordSchema,
  wallItemTypeSchema,
  webClientEnvSchema,
  webServerEnvSchema
};

export type { Database, Enums, Json, Tables, TablesInsert, TablesUpdate };

export type AuthEmailSignInInput = z.infer<typeof authEmailSignInInputSchema>;
export type BirthdayPerson = z.infer<typeof birthdayPersonSchema>;
export type BoardItem = z.infer<typeof boardItemSchema>;
export type BoardItemKind = z.infer<typeof boardItemKindSchema>;
export type BoardItemLayout = z.infer<typeof boardItemLayoutSchema>;
export type CalendarEntry = z.infer<typeof calendarEntrySchema>;
export type CalendarEvent = z.infer<typeof calendarEventSchema>;
export type Couple = z.infer<typeof coupleSchema>;
export type CoupleMember = z.infer<typeof coupleMemberSchema>;
export type CreateCalendarCustomEventInput = z.infer<typeof createCalendarCustomEventInputSchema>;
export type CreateWallNoteInput = z.infer<typeof createWallNoteInputSchema>;
export type CreateWallPhotoMetadataInput = z.infer<typeof createWallPhotoMetadataSchema>;
export type CreateCoupleSpaceInput = z.infer<typeof createCoupleSpaceInputSchema>;
export type DeviceToken = z.infer<typeof deviceTokenSchema>;
export type DiaryNote = z.infer<typeof diaryNoteSchema>;
export type JoinCoupleSpaceInput = z.infer<typeof joinCoupleSpaceInputSchema>;
export type LetterNote = z.infer<typeof letterNoteSchema>;
export type NormalizedPosition = z.infer<typeof normalizedPositionSchema>;
export type NormalizedSize = z.infer<typeof normalizedSizeSchema>;
export type NoteItem = z.infer<typeof noteItemSchema>;
export type Notification = z.infer<typeof notificationSchema>;
export type PhotoBoardItem = z.infer<typeof photoBoardItemSchema>;
export type PhotoItem = z.infer<typeof photoItemSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type RelationshipSettings = z.infer<typeof relationshipSettingsSchema>;
export type StickyNote = z.infer<typeof stickyNoteSchema>;
export type TextNoteContent = z.infer<typeof textNoteContentSchema>;
export type UpdatePhotoDateTextInput = z.infer<typeof updatePhotoDateTextInputSchema>;
export type UpdateWallNoteInput = z.infer<typeof updateWallNoteInputSchema>;
export type UpdateWallItemLayoutInput = z.infer<typeof updateWallItemLayoutInputSchema>;
export type WallBoardSnapshot = z.infer<typeof wallBoardSnapshotSchema>;
export type WallRenderableItem = z.infer<typeof wallRenderableItemSchema>;
export type WallItemRecord = z.infer<typeof wallItemRecordSchema>;
