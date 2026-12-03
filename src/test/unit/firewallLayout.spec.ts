import { describe, expect, test } from 'vitest';

import {
  edgePath,
  labelAnchor,
  ringLayout,
} from '../../app/utils/firewallLayout';
import { keyGlyphCells } from '../../app/utils/keyGlyph';

describe('ringLayout', () => {
  test('places peers on the ring and a single network in the centre', () => {
    const layout = ringLayout(['p:1', 'p:2', 'p:3', 'p:4'], ['n:internet']);
    for (const key of ['p:1', 'p:2', 'p:3', 'p:4']) {
      const { x, y } = layout.positions.get(key)!;
      expect(Math.hypot(x, y)).toBeCloseTo(layout.radius);
    }
    const centre = layout.positions.get('n:internet')!;
    expect(Math.hypot(centre.x, centre.y)).toBeCloseTo(0);
    // first peer at 12 o'clock
    expect(layout.positions.get('p:1')!.y).toBeCloseTo(-layout.radius);
  });

  test('grows the ring so many peers keep their spacing', () => {
    const few = ringLayout(['a', 'b'], []);
    const many = ringLayout(
      Array.from({ length: 40 }, (_, i) => `p:${i}`),
      []
    );
    expect(many.radius).toBeGreaterThan(few.radius);
  });

  test('spreads several networks around the centre', () => {
    const layout = ringLayout(['p:1'], ['n:a', 'n:b']);
    const a = layout.positions.get('n:a')!;
    const b = layout.positions.get('n:b')!;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(40);
  });
});

describe('edgePath', () => {
  test('trims the line by the node radii', () => {
    expect(edgePath({ x: 0, y: 0 }, { x: 100, y: 0 }, 10, 20, 0)).toBe(
      'M10,0 Q45,0 80,0'
    );
  });

  test('bends to the side so opposite directions do not overlap', () => {
    const there = edgePath({ x: 0, y: 0 }, { x: 100, y: 0 }, 0, 0, 20);
    const back = edgePath({ x: 100, y: 0 }, { x: 0, y: 0 }, 0, 0, 20);
    expect(there).toContain('Q50,20');
    expect(back).toContain('Q50,-20');
  });
});

describe('labelAnchor', () => {
  test('anchors labels away from the ring', () => {
    expect(labelAnchor(0, 100, 30).anchor).toBe('start');
    expect(labelAnchor(Math.PI, 100, 30).anchor).toBe('end');
    expect(labelAnchor(-Math.PI / 2, 100, 30).anchor).toBe('middle');
  });
});

describe('keyGlyphCells', () => {
  test('is stable and mirrored', () => {
    const cells = keyGlyphCells('pZ4cQ1w=');
    expect(keyGlyphCells('pZ4cQ1w=')).toEqual(cells);
    for (const [x, y] of cells) {
      expect(cells).toContainEqual([4 - x, y]);
    }
  });

  test('differs between keys', () => {
    expect(keyGlyphCells('key-a')).not.toEqual(keyGlyphCells('key-b'));
  });

  test('never returns an empty glyph', () => {
    expect(keyGlyphCells('').length).toBeGreaterThan(0);
  });
});
