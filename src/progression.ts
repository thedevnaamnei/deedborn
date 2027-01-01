export function xpForLevel(level: number) {
  return Math.round(16 * 1.4 ** (level - 1))
}

// Preserve the curve used to calculate existing XP rewards and version 1 save conversions.
export function originalXpForLevel(level: number) {
  return Math.round(10 * 1.4 ** (level - 1))
}
