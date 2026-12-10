export const ROUTE = "/";

export const ASSETS = {
  logo: "/map/images/logo-512.webp",
  logoSmall: "/map/images/logo-small.webp",
  sprite: "/map/sprite/atlas",
  spritePng: "/map/sprite/atlas.png",
  data: "/map/data/pharloom.json",
  notePin: (color: string) => `/map/notes/${color}.png`,
} as const;

export const ATLAS = { width: 990, height: 1032, glyphCell: 96, glyphSize: 18 } as const;

export const TILE_URL = process.env.NEXT_PUBLIC_TILE_URL ?? "/map/tiles/{z}/{y}/{x}.jpg";

export const MAP_VIEW = {
  center: [-0.76968992772692, 0.68470466633124] as [number, number],
  bounds: [-1.4, 0, 0, 1.4] as [number, number, number, number],
  initialZoom: 11,
  minZoom: 8,
  maxZoom: 14,
  focusZoom: 14,
  focusOffsetX: 150,
  highlightMs: 2000,
  popupOffset: [0, -44] as [number, number],
  popupTopPadding: 31,
  tooltipOffset: [14, -28] as [number, number],
  fallbackIcon: "m.miscellaneous.d2d41008",
} as const;

export const NOTE_COLORS = ["668f56", "205098", "dc7146", "ffcd00", "8bb9bf", "b66f8d"] as const;
export const DEFAULT_NOTE_COLOR = NOTE_COLORS[0];
