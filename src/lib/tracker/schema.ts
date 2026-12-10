export interface MapNote {
  id: string;
  title: string;
  description: string;
  color: string | null;
  lat: number;
  lng: number;
}

export interface TrackerState {
  found: Record<number, true>;
  trackedCategories: number[];
  notes: MapNote[];
  hideFound: boolean;
  notesShown: boolean;
}

export const EMPTY_TRACKER: TrackerState = {
  found: {},
  trackedCategories: [],
  notes: [],
  hideFound: false,
  notesShown: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNote(value: unknown): value is MapNote {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.lat === "number" &&
    Number.isFinite(value.lat) &&
    typeof value.lng === "number" &&
    Number.isFinite(value.lng) &&
    (value.color === null || (typeof value.color === "string" && /^[0-9a-f]{6}$/i.test(value.color)))
  );
}

export function normalizeTracker(value: unknown): TrackerState {
  if (!isRecord(value)) return EMPTY_TRACKER;
  const found: Record<number, true> = {};
  if (isRecord(value.found)) {
    for (const key of Object.keys(value.found)) {
      const id = Number(key);
      if (Number.isInteger(id) && value.found[key]) found[id] = true;
    }
  }
  return {
    found,
    trackedCategories: Array.isArray(value.trackedCategories)
      ? [...new Set(value.trackedCategories.filter((id): id is number => Number.isInteger(id)))]
      : [],
    notes: Array.isArray(value.notes)
      ? value.notes.filter(isNote).map(({ id, title, description, color, lat, lng }) => ({
          id,
          title,
          description,
          color,
          lat,
          lng,
        }))
      : [],
    hideFound: value.hideFound === true,
    notesShown: value.notesShown !== false,
  };
}
