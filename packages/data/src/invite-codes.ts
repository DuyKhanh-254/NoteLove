export function normalizeInviteCode(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function formatInviteCodeForDisplay(value: string): string {
  const normalized = normalizeInviteCode(value);

  if (normalized.length !== 8) {
    return normalized;
  }

  return `${normalized.slice(0, 4)}-${normalized.slice(4)}`;
}
