"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_TRACKER, type MapNote, normalizeTracker, type TrackerState } from "./schema";

const ENDPOINT = "/api/tracker";
const SAVE_DELAY_MS = 300;

let state: TrackerState = EMPTY_TRACKER;
let ready = false;
let loading: Promise<void> | null = null;
let saveTimer: number | undefined;
let dirty = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

async function fetchState(): Promise<TrackerState> {
  const response = await fetch(ENDPOINT, { cache: "no-store" });
  if (!response.ok) throw new Error(`GET ${ENDPOINT} ${response.status}`);
  return normalizeTracker(await response.json());
}

function load() {
  if (loading) return loading;
  loading = fetchState()
    .then((saved) => {
      state = saved;
      ready = true;
      emit();
    })
    .catch((error: unknown) => {
      loading = null;
      console.warn("Progress tracker: could not load saved data", error);
    });
  return loading;
}

function save(keepalive = false) {
  window.clearTimeout(saveTimer);
  saveTimer = undefined;
  if (!dirty) return;
  dirty = false;
  fetch(ENDPOINT, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state),
    keepalive,
  })
    .then((response) => {
      if (!response.ok) throw new Error(`PUT ${ENDPOINT} ${response.status}`);
    })
    .catch((error: unknown) => {
      dirty = true;
      console.warn("Progress tracker: could not save", error);
    });
}

function scheduleSave() {
  dirty = true;
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => save(), SAVE_DELAY_MS);
}

function update(recipe: (previous: TrackerState) => TrackerState) {
  if (!ready) return;
  const next = recipe(state);
  if (next === state) return;
  state = next;
  scheduleSave();
  emit();
}

function refresh() {
  if (document.visibilityState !== "visible") return;
  if (!ready) {
    void load();
    return;
  }
  if (dirty) return;
  fetchState()
    .then((saved) => {
      if (dirty || JSON.stringify(saved) === JSON.stringify(state)) return;
      state = saved;
      emit();
    })
    .catch(() => undefined);
}

function flush() {
  if (dirty) save(true);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  void load();
  if (listeners.size === 1) {
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pagehide", flush);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pagehide", flush);
    }
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => EMPTY_TRACKER;

export function useTracker(): TrackerState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function foundCount(current: TrackerState) {
  return Object.keys(current.found).length;
}

export const tracker = {
  getState: getSnapshot,

  setFound(locationId: number, found: boolean) {
    update((previous) => {
      if (Boolean(previous.found[locationId]) === found) return previous;
      const next = { ...previous.found };
      if (found) next[locationId] = true;
      else delete next[locationId];
      return { ...previous, found: next };
    });
  },

  toggleFound(locationId: number) {
    tracker.setFound(locationId, !state.found[locationId]);
  },

  setHideFound(hideFound: boolean) {
    update((previous) => (previous.hideFound === hideFound ? previous : { ...previous, hideFound }));
  },

  setNotesShown(notesShown: boolean) {
    update((previous) => (previous.notesShown === notesShown ? previous : { ...previous, notesShown }));
  },

  trackCategory(categoryId: number) {
    update((previous) =>
      previous.trackedCategories.includes(categoryId)
        ? previous
        : { ...previous, trackedCategories: [...previous.trackedCategories, categoryId] },
    );
  },

  untrackCategory(categoryId: number) {
    update((previous) => ({
      ...previous,
      trackedCategories: previous.trackedCategories.filter((id) => id !== categoryId),
    }));
  },

  saveNote(note: MapNote) {
    update((previous) => {
      const exists = previous.notes.some((item) => item.id === note.id);
      return {
        ...previous,
        notes: exists ? previous.notes.map((item) => (item.id === note.id ? note : item)) : [...previous.notes, note],
      };
    });
  },

  deleteNote(noteId: string) {
    update((previous) => ({ ...previous, notes: previous.notes.filter((note) => note.id !== noteId) }));
  },
};
