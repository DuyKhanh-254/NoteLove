import { describe, expect, it } from "vitest";
import {
  clampBoardPosition,
  getNearestStringId,
  moveNormalizedPositionByPixels
} from "@ka/core";

describe("wall snapping math", () => {
  it("clamps positions so items stay inside the normalized board", () => {
    expect(
      clampBoardPosition(
        { x: 0.95, y: -0.2 },
        { width: 0.2, height: 0.25 }
      )
    ).toEqual({
      x: 0.8,
      y: 0
    });
  });

  it("moves items by pixels and converts the delta to normalized space", () => {
    const nextPosition = moveNormalizedPositionByPixels(
      { x: 0.1, y: 0.2 },
      { x: 144, y: 98 },
      { width: 1440, height: 980 },
      { width: 0.2, height: 0.25 }
    );

    expect(nextPosition.x).toBeCloseTo(0.2);
    expect(nextPosition.y).toBeCloseTo(0.3);
  });

  it("snaps to the nearest hanging string", () => {
    expect(getNearestStringId({ x: 0.42, y: 0.2 })).toBe("top-string");
    expect(getNearestStringId({ x: 0.48, y: 0.54 })).toBe("middle-string");
    expect(getNearestStringId({ x: 0.6, y: 0.8 })).toBe("lower-string");
  });
});
