import type { NormalizedPosition } from "@ka/types";

export type NormalizedCurveString = {
  id: string;
  start: NormalizedPosition;
  controlA: NormalizedPosition;
  controlB: NormalizedPosition;
  end: NormalizedPosition;
};

export type DesktopBoardConfig = {
  width: number;
  height: number;
  toolbarHeight: number;
  strings: readonly NormalizedCurveString[];
  emptyStateAnchor: NormalizedPosition;
};

export const desktopBoardConfig: DesktopBoardConfig = {
  width: 1440,
  height: 980,
  toolbarHeight: 72,
  emptyStateAnchor: {
    x: 0.5,
    y: 0.48
  },
  strings: [
    {
      id: "top-string",
      start: { x: 0, y: 0.18 },
      controlA: { x: 0.31, y: 0.21 },
      controlB: { x: 0.7, y: 0.15 },
      end: { x: 1, y: 0.2 }
    },
    {
      id: "middle-string",
      start: { x: 0, y: 0.51 },
      controlA: { x: 0.29, y: 0.56 },
      controlB: { x: 0.71, y: 0.48 },
      end: { x: 1, y: 0.53 }
    },
    {
      id: "lower-string",
      start: { x: 0, y: 0.78 },
      controlA: { x: 0.32, y: 0.84 },
      controlB: { x: 0.73, y: 0.75 },
      end: { x: 1, y: 0.8 }
    }
  ]
};

function evaluateCubicBezierPoint(
  stringConfig: NormalizedCurveString,
  progress: number
): NormalizedPosition {
  const invert = 1 - progress;
  const startWeight = invert ** 3;
  const controlAWeight = 3 * invert ** 2 * progress;
  const controlBWeight = 3 * invert * progress ** 2;
  const endWeight = progress ** 3;

  return {
    x:
      startWeight * stringConfig.start.x +
      controlAWeight * stringConfig.controlA.x +
      controlBWeight * stringConfig.controlB.x +
      endWeight * stringConfig.end.x,
    y:
      startWeight * stringConfig.start.y +
      controlAWeight * stringConfig.controlA.y +
      controlBWeight * stringConfig.controlB.y +
      endWeight * stringConfig.end.y
  };
}

export function buildNormalizedStringPath(
  stringConfig: NormalizedCurveString,
  viewport: { width: number; height: number }
): string {
  const scalePoint = (point: NormalizedPosition) =>
    `${point.x * viewport.width} ${point.y * viewport.height}`;

  return `M ${scalePoint(stringConfig.start)} C ${scalePoint(stringConfig.controlA)}, ${scalePoint(
    stringConfig.controlB
  )}, ${scalePoint(stringConfig.end)}`;
}

export function getNearestStringId(
  position: NormalizedPosition,
  strings: readonly NormalizedCurveString[] = desktopBoardConfig.strings
): string {
  const fallbackString = strings[0];

  if (!fallbackString) {
    throw new Error("At least one string must exist to attach wall items.");
  }

  let bestStringId = fallbackString.id;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const stringConfig of strings) {
    for (let step = 0; step <= 40; step += 1) {
      const samplePoint = evaluateCubicBezierPoint(stringConfig, step / 40);
      const distance = Math.hypot(samplePoint.x - position.x, samplePoint.y - position.y);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestStringId = stringConfig.id;
      }
    }
  }

  return bestStringId;
}
