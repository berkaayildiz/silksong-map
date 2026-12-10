export interface MapCategory {
  id: number;
  title: string;
  icon: string;
  marker: string;
  glyph: string;
  glyphX: number;
  glyphY: number;
  count: number;
  info: string | null;
}

export interface MapGroup {
  id: number;
  title: string;
  color: string;
  categories: MapCategory[];
}

export interface MapLocation {
  id: number;
  c: number;
  t: string;
  d: string;
  lat: number;
  lng: number;
  m: string[];
}

export interface MapDataFile {
  locations: MapLocation[];
}

export interface NoteDraft {
  id: string | null;
  title: string;
  description: string;
  color: string | null;
  lat: number;
  lng: number;
}
