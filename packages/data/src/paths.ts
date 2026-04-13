function sanitizeFilename(filename: string): string {
  return filename.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
}

export function buildCoupleMediaRoot(coupleId: string): string {
  return `couples/${coupleId}`;
}

export function buildBoardItemImagePath(
  coupleId: string,
  itemId: string,
  filename: string
): string {
  return `${buildCoupleMediaRoot(coupleId)}/board-items/${itemId}/${sanitizeFilename(filename)}`;
}

export function buildCoverImagePath(coupleId: string, filename: string): string {
  return `${buildCoupleMediaRoot(coupleId)}/covers/${sanitizeFilename(filename)}`;
}
