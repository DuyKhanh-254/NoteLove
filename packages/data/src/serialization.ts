import { boardItemSchema } from "@ka/types";
import type { BoardItem } from "@ka/types";

export function serializeBoardItem(item: BoardItem): string {
  return JSON.stringify(boardItemSchema.parse(item));
}

export function deserializeBoardItem(payload: string): BoardItem {
  return boardItemSchema.parse(JSON.parse(payload));
}

