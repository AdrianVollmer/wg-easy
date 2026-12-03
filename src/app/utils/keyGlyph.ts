/**
 * Cells of a mirrored 5x5 identicon derived from a WireGuard public key.
 * Each peer gets a stable, recognizable glyph without storing anything.
 */
export function keyGlyphCells(seed: string): [number, number][] {
  // FNV-1a
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const cells: [number, number][] = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      if (!((hash >>> (y * 3 + x)) & 1)) continue;
      cells.push([x, y]);
      if (x !== 2) cells.push([4 - x, y]);
    }
  }
  // Never render an empty glyph
  return cells.length > 0 ? cells : [[2, 2]];
}
