export function parseParticipants(value: string): string[] {
  return value
    .replace(/\r?\n/g, ',')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}
