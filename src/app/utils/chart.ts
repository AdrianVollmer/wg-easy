export const UI_CHART_TYPES = [
  { type: undefined, strokeWidth: 0 },
  { type: 'line', strokeWidth: 3 },
  { type: 'area', strokeWidth: 0 },
  { type: 'bar', strokeWidth: 0 },
] as const;

export const UI_CHART_PROPS = {
  line: { strokeWidth: 3 },
  area: { strokeWidth: 0 },
  bar: { strokeWidth: 0 },
} as const;

// Theme accents: cyan for download (rx), violet for upload (tx)
export const CHART_COLORS = {
  rx: 'rgba(41,243,209,0.35)',
  tx: 'rgba(157,123,255,0.35)',
  gradient: ['rgba(5,8,10,0)', 'rgba(5,8,10,0)'],
};
