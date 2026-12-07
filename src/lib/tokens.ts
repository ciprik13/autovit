/** Brand color tokens. Must match the --color-* values in src/app/globals.css (checked by tests/unit/tokens.test.ts). */
export const tokens = {
  black: "#000000",
  graphite: "#39434b",
  steel: "#59636b",
  "field-line": "#8a949c",
  silver: "#c6cbcf",
  "silver-light": "#f8f9f9",
  headlight: "#a9d4ff",
  "signal-red": "#d0021b",
  white: "#ffffff",
} as const;

export type TokenName = keyof typeof tokens;
