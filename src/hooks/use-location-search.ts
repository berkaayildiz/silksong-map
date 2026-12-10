import { useCallback, useState } from "react";
import type { MapLocation } from "@/lib/map/types";

export function useLocationSearch(locations: MapLocation[] | null) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MapLocation[] | null>(null);

  const search = useCallback(() => {
    const term = query.trim().toLowerCase();
    if (!term || !locations) {
      setResults(null);
      return;
    }
    setResults(
      locations
        .filter((location) => location.t.toLowerCase().includes(term) || location.d.toLowerCase().includes(term))
        .sort((a, b) => a.t.localeCompare(b.t)),
    );
  }, [query, locations]);

  const clear = useCallback(() => {
    setResults(null);
    setQuery("");
  }, []);

  return { query, setQuery, results, search, clear, active: results !== null };
}
