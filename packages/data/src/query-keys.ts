export const queryKeys = {
  relationship: (coupleId: string) => ["relationship", coupleId] as const,
  boardItems: (coupleId: string) => ["board-items", coupleId] as const,
  calendar: (coupleId: string) => ["calendar", coupleId] as const,
  birthdays: (coupleId: string) => ["birthdays", coupleId] as const
} as const;

