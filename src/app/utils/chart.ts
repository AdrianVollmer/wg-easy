export const UI_CHART_TYPES = [
  { type: undefined, strokeWidth: 0 },
  { type: 'line', strokeWidth: 3 },
  { type: 'area', strokeWidth: 0 },
  { type: 'bar', strokeWidth: 0 },
] as const;

const fade = { type: 'gradient', opacityFrom: 0.5, opacityTo: 0.05 } as const;

// Apex applies the fill to a line's stroke too, so lines need a solid fill.
// A thin edge keeps the area readable on the dark background.
export const UI_CHART_PROPS = {
  line: { strokeWidth: 2, fill: { type: 'solid', opacity: 1 } },
  area: { strokeWidth: 1.5, fill: fade },
  bar: { strokeWidth: 0, fill: { type: 'solid', opacity: 0.55 } },
} as const;

// Theme accents: cyan for download (rx), violet for upload (tx).
// Solid colors; the fill gradient fades them out towards the card.
export const CHART_COLORS = {
  rx: '#29f3d1',
  tx: '#9d7bff',
};
