import type { Map as MlMap } from "maplibre-gl";
import { MAP_VIEW, TILE_URL } from "./constants";

function absoluteTileUrl(): string {
  if (!TILE_URL.startsWith("/")) return TILE_URL;
  return new URL(TILE_URL, window.location.href).href.replace(/%7B/g, "{").replace(/%7D/g, "}");
}

function tileAt(url: string, lng: number, lat: number, z: number) {
  const n = 2 ** z;
  const x = Math.floor(((lng + 180) / 360) * n);
  const rad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n);
  return url.replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
}

export function addTilesIfAvailable(map: MlMap) {
  const url = absoluteTileUrl();
  const { lng, lat } = map.getCenter();
  fetch(tileAt(url, lng, lat, MAP_VIEW.initialZoom), { method: "HEAD" })
    .then((response) => {
      if (!response.ok || map.getSource("Default")) return;
      map.addSource("Default", {
        type: "raster",
        tiles: [url],
        tileSize: 256,
        bounds: MAP_VIEW.bounds,
        minzoom: MAP_VIEW.minZoom,
        maxzoom: MAP_VIEW.maxZoom,
      });
      map.addLayer(
        { id: "Default", type: "raster", source: "Default", minzoom: MAP_VIEW.minZoom, maxzoom: 15 },
        map.getLayer("highlighter") ? "highlighter" : undefined,
      );
    })
    .catch(() => undefined);
}
