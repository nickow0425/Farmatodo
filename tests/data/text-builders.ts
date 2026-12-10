export function repeatJoined(unit: string, times: number): string {
  return Array.from({ length: times }, () => unit).join(' ');
}
