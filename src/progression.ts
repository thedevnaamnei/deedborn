export function xpForLevel(level: number) {
  return Math.round(10 * 1.4 ** (level - 1))
}
