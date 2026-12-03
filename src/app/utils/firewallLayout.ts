export type Point = { x: number; y: number };

export type RingLayout = {
  radius: number;
  positions: Map<string, Point & { angle: number }>;
  viewBox: string;
};

/** Arc length reserved per peer on the ring */
const SPACING = 76;
const MIN_RADIUS = 150;
/** Room around the ring for labels */
const PADDING = 130;

/**
 * Peers sit evenly on a ring centred at the origin, networks in the middle.
 * The radius grows with the number of peers so labels keep their distance.
 */
export function ringLayout(
  peerKeys: string[],
  networkKeys: string[]
): RingLayout {
  const radius = Math.max(
    MIN_RADIUS,
    (peerKeys.length * SPACING) / (2 * Math.PI)
  );
  const positions: RingLayout['positions'] = new Map();

  peerKeys.forEach((key, i) => {
    const angle = (i / peerKeys.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(key, {
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
      angle,
    });
  });

  const inner =
    networkKeys.length > 1
      ? Math.min(radius * 0.4, 30 + 16 * networkKeys.length)
      : 0;
  networkKeys.forEach((key, i) => {
    const angle = (i / networkKeys.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(key, {
      x: inner * Math.cos(angle),
      y: inner * Math.sin(angle),
      angle,
    });
  });

  const extent = radius + PADDING;
  return {
    radius,
    positions,
    viewBox: `${-extent} ${-extent + 20} ${extent * 2} ${extent * 2 - 40}`,
  };
}

/**
 * Quadratic curve between two node centres, trimmed by each node's radius.
 * `bend` pushes the control point sideways so A→B and B→A don't overlap.
 */
export function edgePath(
  from: Point,
  to: Point,
  fromRadius: number,
  toRadius: number,
  bend: number
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const sx = from.x + ux * fromRadius;
  const sy = from.y + uy * fromRadius;
  const ex = to.x - ux * toRadius;
  const ey = to.y - uy * toRadius;
  const cx = (sx + ex) / 2 - uy * bend;
  const cy = (sy + ey) / 2 + ux * bend;
  const r = (n: number) => Math.round(n * 10) / 10;
  return `M${r(sx)},${r(sy)} Q${r(cx)},${r(cy)} ${r(ex)},${r(ey)}`;
}

/** Where to put a peer's label so it points away from the ring */
export function labelAnchor(angle: number, radius: number, offset: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: (radius + offset) * cos,
    y: (radius + offset) * sin + (sin > 0.5 ? 8 : sin < -0.5 ? -4 : 4),
    anchor: (cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle') as
      'start' | 'end' | 'middle',
  };
}

export function hexPoints(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${Math.round((cx + r * Math.cos(a)) * 10) / 10},${Math.round((cy + r * Math.sin(a)) * 10) / 10}`;
  }).join(' ');
}
