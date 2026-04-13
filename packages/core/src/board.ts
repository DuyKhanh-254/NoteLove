import type { BoardItemKind, BoardItemLayout, NormalizedPosition, NormalizedSize } from "@ka/types";

export type BoardSurfaceSize = {
  width: number;
  height: number;
};

const layoutPresets: Record<BoardItemKind, NormalizedSize> = {
  sticky: { width: 0.22, height: 0.2 },
  letter: { width: 0.22, height: 0.28 },
  diary: { width: 0.22, height: 0.3 },
  photo: { width: 0.21, height: 0.31 }
};

const positionPresets: readonly NormalizedPosition[] = [
  { x: 0.02, y: 0.07 },
  { x: 0.27, y: 0.075 },
  { x: 0.53, y: 0.08 },
  { x: 0.77, y: 0.075 },
  { x: 0.27, y: 0.55 },
  { x: 0.53, y: 0.56 }
] as const;

const stringIndexPresets = [0, 0, 0, 0, 1, 1] as const;
const rotationPresets = [-1.6, 1.8, -2.4, 1.4, -1.1, 2.8] as const;

export function clampUnitInterval(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function clampBoardPosition(
  position: NormalizedPosition,
  size: NormalizedSize
): NormalizedPosition {
  return {
    x: Math.min(clampUnitInterval(position.x), 1 - size.width),
    y: Math.min(clampUnitInterval(position.y), 1 - size.height)
  };
}

export function moveNormalizedPositionByPixels(
  position: NormalizedPosition,
  delta: { x: number; y: number },
  surface: BoardSurfaceSize,
  size: NormalizedSize
): NormalizedPosition {
  if (surface.width <= 0 || surface.height <= 0) {
    return clampBoardPosition(position, size);
  }

  return clampBoardPosition(
    {
      x: position.x + delta.x / surface.width,
      y: position.y + delta.y / surface.height
    },
    size
  );
}

export function createDefaultBoardItemLayout(
  kind: BoardItemKind,
  index: number
): BoardItemLayout {
  const position = positionPresets[index % positionPresets.length];
  const rotationPreset = rotationPresets[index % rotationPresets.length];
  const stringIndex = stringIndexPresets[index % stringIndexPresets.length];

  if (!position || rotationPreset === undefined || stringIndex === undefined) {
    throw new Error("Board layout presets are incomplete.");
  }

  return {
    position,
    size: layoutPresets[kind],
    rotationDeg: rotationPreset,
    stringIndex
  };
}
