import type { ExpressionSpecification, GeoJSONSource, Map as MlMap } from "maplibre-gl";
import type { MapNote } from "@/lib/tracker/schema";
import { DEFAULT_NOTE_COLOR, MAP_VIEW } from "./constants";
import { categoriesById } from "./groups";
import type { MapLocation } from "./types";

export const LOCATIONS_SOURCE = "locations-data";
export const LOCATIONS_LAYER = "locations";
export const NOTES_SOURCE = "notes-data";
export const NOTES_LAYER = "notes";
const HIGHLIGHT_SOURCE = "highlighter-data";
const HIGHLIGHT_LAYER = "highlighter";

export interface LocationFilter {
  locationIds: number[] | null;
  categoryIds: number[];
  hiddenIds: number[];
}

export function addMapLayers(map: MlMap, locations: MapLocation[]) {
  map.addSource(LOCATIONS_SOURCE, {
    type: "geojson",
    data: {
      type: "FeatureCollection",
      features: locations.map((location) => ({
        type: "Feature",
        id: location.id,
        geometry: { type: "Point", coordinates: [location.lng, location.lat] },
        properties: {
          locationId: location.id,
          category_id: location.c,
          title: location.t,
          icon: categoriesById.get(location.c)?.marker ?? MAP_VIEW.fallbackIcon,
        },
      })),
    },
  });

  map.addSource(HIGHLIGHT_SOURCE, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addLayer({
    id: HIGHLIGHT_LAYER,
    type: "circle",
    source: HIGHLIGHT_SOURCE,
    paint: {
      "circle-radius": 24,
      "circle-opacity": 0,
      "circle-blur": 0.75,
      "circle-translate": [0, -27],
      "circle-color": "#FFFFFF",
    },
  });
  map.setPaintProperty(HIGHLIGHT_LAYER, "circle-opacity-transition", { duration: 1000, delay: 0 });

  map.addLayer({
    id: LOCATIONS_LAYER,
    type: "symbol",
    source: LOCATIONS_SOURCE,
    layout: {
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-image": ["coalesce", ["image", ["get", "icon"]], ["image", MAP_VIEW.fallbackIcon]],
      "icon-size": 1,
      "icon-anchor": "bottom",
    },
    paint: {
      "icon-opacity": ["case", ["boolean", ["feature-state", "found"], false], 0.4, 1],
    },
  });

  map.addSource(NOTES_SOURCE, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  map.addLayer({
    id: NOTES_LAYER,
    type: "symbol",
    source: NOTES_SOURCE,
    layout: {
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "icon-image": ["coalesce", ["image", ["get", "color"]], ["image", DEFAULT_NOTE_COLOR]],
      "icon-size": 1,
      "icon-anchor": "bottom",
    },
  });
}

export function applyLocationFilter(map: MlMap, { locationIds, categoryIds, hiddenIds }: LocationFilter) {
  const base: ExpressionSpecification = locationIds
    ? ["in", ["get", "locationId"], ["literal", locationIds]]
    : ["in", ["get", "category_id"], ["literal", categoryIds]];
  map.setFilter(
    LOCATIONS_LAYER,
    hiddenIds.length ? ["all", base, ["!", ["in", ["get", "locationId"], ["literal", hiddenIds]]]] : base,
  );
}

export function setFoundState(map: MlMap, previous: Set<number>, next: Set<number>) {
  for (const id of previous) {
    if (!next.has(id)) map.setFeatureState({ source: LOCATIONS_SOURCE, id }, { found: false });
  }
  for (const id of next) {
    if (!previous.has(id)) map.setFeatureState({ source: LOCATIONS_SOURCE, id }, { found: true });
  }
}

export function setNotes(map: MlMap, notes: MapNote[], visible: boolean) {
  const source = map.getSource(NOTES_SOURCE) as GeoJSONSource | undefined;
  if (!source) return;
  source.setData({
    type: "FeatureCollection",
    features: notes.map((note) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [note.lng, note.lat] },
      properties: { id: note.id, title: note.title, color: note.color ?? DEFAULT_NOTE_COLOR },
    })),
  });
  map.setLayoutProperty(NOTES_LAYER, "visibility", visible ? "visible" : "none");
}

export function flashHighlight(map: MlMap, location: MapLocation) {
  const source = map.getSource(HIGHLIGHT_SOURCE) as GeoJSONSource | undefined;
  if (!source) return false;
  source.setData({
    type: "Feature",
    geometry: { type: "Point", coordinates: [location.lng, location.lat] },
    properties: {},
  });
  map.setPaintProperty(HIGHLIGHT_LAYER, "circle-opacity", 1);
  return true;
}

export function clearHighlight(map: MlMap) {
  if (map.getLayer(HIGHLIGHT_LAYER)) map.setPaintProperty(HIGHLIGHT_LAYER, "circle-opacity", 0);
}

export function loadNotePins(map: MlMap, colors: readonly string[], url: (color: string) => string) {
  for (const color of colors) {
    map
      .loadImage(url(color))
      .then((image) => {
        if (!map.hasImage(color)) map.addImage(color, image.data, { pixelRatio: 2 });
      })
      .catch(() => undefined);
  }
}
