import { useEffect, useMemo, useState } from "react";
import { ASSETS } from "@/lib/map/constants";
import { parseLocationIds } from "@/lib/map/links";
import type { MapDataFile, MapLocation } from "@/lib/map/types";

export function useMapData(onDeepLink: (locationIds: number[]) => void) {
  const [locations, setLocations] = useState<MapLocation[] | null>(null);
  const [deepLinkId, setDeepLinkId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(ASSETS.data)
      .then((response) => response.json() as Promise<MapDataFile>)
      .then((data) => {
        if (cancelled) return;
        const known = new Set(data.locations.map((location) => location.id));
        const ids = parseLocationIds(window.location.search).filter((id) => known.has(id));
        if (ids.length) {
          setDeepLinkId(ids[0]);
          onDeepLink(ids);
        }
        setLocations(data.locations);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [onDeepLink]);

  const locationsById = useMemo(
    () => new Map((locations ?? []).map((location) => [location.id, location])),
    [locations],
  );

  return { locations, locationsById, deepLinkId };
}
