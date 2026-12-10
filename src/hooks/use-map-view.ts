import type { Map as MlMap, MapLayerMouseEvent, Marker, Popup } from "maplibre-gl";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { ASSETS, MAP_VIEW, NOTE_COLORS, ROUTE } from "@/lib/map/constants";
import { categoriesById } from "@/lib/map/groups";
import { IconControl } from "@/lib/map/icon-control";
import {
  addMapLayers,
  applyLocationFilter,
  clearHighlight,
  flashHighlight,
  type LocationFilter,
  LOCATIONS_LAYER,
  LOCATIONS_SOURCE,
  loadNotePins,
  NOTES_LAYER,
  setFoundState,
  setNotes,
} from "@/lib/map/layers";
import { locationPopupHtml, notePopupHtml } from "@/lib/map/popup";
import { addTilesIfAvailable } from "@/lib/map/tiles";
import type { MapLocation, NoteDraft } from "@/lib/map/types";
import type { TrackerState } from "@/lib/tracker/schema";
import { tracker } from "@/lib/tracker/store";
import { useLatest } from "./use-latest";

type MapLibre = typeof import("maplibre-gl");

interface MapViewOptions {
  rootRef: RefObject<HTMLElement | null>;
  locations: MapLocation[] | null;
  locationsById: Map<number, MapLocation>;
  deepLinkId: number | null;
  filter: LocationFilter;
  trackerState: TrackerState;
  onNotePlacementStart: () => void;
  onEditNote: (draft: NoteDraft) => void;
}

const POPUP_OPTIONS = {
  offset: MAP_VIEW.popupOffset,
  anchor: "bottom",
  maxWidth: "240px",
  focusAfterOpen: false,
  className: "map-location-popup",
} as const;

export function useMapView({
  rootRef,
  locations,
  locationsById,
  deepLinkId,
  filter,
  trackerState,
  onNotePlacementStart,
  onEditNote,
}: MapViewOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const libRef = useRef<MapLibre | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const tooltipRef = useRef<Popup | null>(null);
  const placementRef = useRef<Marker | null>(null);
  const touchFindRef = useRef(false);
  const highlightTimer = useRef<number | undefined>(undefined);
  const appliedFound = useRef<Set<number>>(new Set());
  const layersAdded = useRef(false);
  const [ready, setReady] = useState(false);
  const callbacks = useLatest({ onNotePlacementStart, onEditNote });

  const closePopup = useCallback(() => popupRef.current?.remove(), []);

  const showPopup = useCallback((lngLat: [number, number], html: string) => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib) return null;
    popupRef.current?.remove();
    const popup = new lib.Popup(POPUP_OPTIONS).setLngLat(lngLat).setHTML(html).addTo(map);
    popupRef.current = popup;
    return popup;
  }, []);

  const keepInView = useCallback((popup: Popup) => {
    const map = mapRef.current;
    const container = containerRef.current;
    const element = popup.getElement();
    if (!map || !container || !element) return;
    const top = element.getBoundingClientRect().top - container.getBoundingClientRect().top;
    if (top < MAP_VIEW.popupTopPadding) map.panBy([0, top - MAP_VIEW.popupTopPadding], { duration: 0 });
  }, []);

  const highlight = useCallback((location: MapLocation) => {
    const map = mapRef.current;
    if (!map || !flashHighlight(map, location)) return;
    window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => {
      if (mapRef.current) clearHighlight(mapRef.current);
    }, MAP_VIEW.highlightMs);
  }, []);

  const openLocation = useCallback(
    (location: MapLocation, focus?: { zoom?: number }) => {
      const map = mapRef.current;
      if (!map || !libRef.current) return;
      closePopup();
      if (focus) {
        const desktop = window.matchMedia("(min-width: 768px)").matches;
        map.easeTo({
          center: [location.lng, location.lat],
          zoom: focus.zoom ?? map.getZoom(),
          offset: [desktop ? MAP_VIEW.focusOffsetX : 0, 0],
          duration: 0,
        });
        highlight(location);
      }
      const found = Boolean(tracker.getState().found[location.id]);
      const popup = showPopup(
        [location.lng, location.lat],
        locationPopupHtml(location, categoriesById.get(location.c), found),
      );
      if (!popup) return;
      popup.getElement()?.querySelectorAll("img").forEach((image) => {
        if (!image.complete) image.addEventListener("load", () => keepInView(popup), { once: true });
      });
      keepInView(popup);
    },
    [closePopup, highlight, showPopup, keepInView],
  );

  const clearNotePlacement = useCallback(() => {
    placementRef.current?.remove();
    placementRef.current = null;
  }, []);

  const toggleNotePlacement = useCallback(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!map || !lib) return;
    if (placementRef.current) {
      clearNotePlacement();
      return;
    }
    callbacks.current.onNotePlacementStart();
    const marker = new lib.Marker({ draggable: true }).setLngLat(map.getCenter()).addTo(map);
    const element = marker.getElement();
    element.title = "Drag to position, click to add the note";
    element.addEventListener("click", (event) => {
      event.stopPropagation();
      const { lng, lat } = marker.getLngLat();
      callbacks.current.onEditNote({ id: null, title: "", description: "", color: null, lat, lng });
    });
    placementRef.current = marker;
  }, [clearNotePlacement, callbacks]);

  useEffect(() => {
    let cancelled = false;
    let map: MlMap | null = null;

    import("maplibre-gl").then((lib) => {
      if (cancelled || !containerRef.current) return;
      libRef.current = lib;
      map = new lib.Map({
        container: containerRef.current,
        style: {
          version: 8,
          sprite: new URL(ASSETS.sprite, window.location.href).href,
          sources: {},
          layers: [{ id: "background", type: "background", paint: { "background-color": "#000000" } }],
        },
        center: MAP_VIEW.center,
        zoom: MAP_VIEW.initialZoom,
        minZoom: MAP_VIEW.minZoom,
        maxZoom: MAP_VIEW.maxZoom,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: false,
        transformRequest: (url) => ({ url: url.replace(`${ASSETS.sprite}@2x.`, `${ASSETS.sprite}.`) }),
      });
      map.touchZoomRotate.disableRotation();
      map.on("error", () => undefined);

      map.addControl(new lib.NavigationControl({ showCompass: false }), "bottom-right");
      map.addControl(new lib.FullscreenControl({ container: rootRef.current ?? undefined }), "bottom-right");
      map.addControl(
        new IconControl({
          id: "add-note-control",
          icon: "ion-md-create",
          title: "Add Note",
          onClick: toggleNotePlacement,
        }),
        "bottom-right",
      );
      map.addControl(
        new IconControl({
          id: "touch-find-control",
          icon: "ion-md-hand",
          title: "Touch Find: click a pin to mark it found",
          toggle: true,
          onClick: (active) => {
            touchFindRef.current = active;
            if (active) popupRef.current?.remove();
          },
        }),
        "bottom-right",
      );

      map.once("style.load", () => {
        if (cancelled || !map) return;
        setReady(true);
        addTilesIfAvailable(map);
        loadNotePins(map, NOTE_COLORS, ASSETS.notePin);
      });
      mapRef.current = map;
    });

    return () => {
      cancelled = true;
      popupRef.current?.remove();
      tooltipRef.current?.remove();
      placementRef.current?.remove();
      placementRef.current = null;
      map?.remove();
      mapRef.current = null;
      layersAdded.current = false;
      appliedFound.current = new Set();
      setReady(false);
    };
  }, [rootRef, toggleNotePlacement]);

  useEffect(() => {
    const map = mapRef.current;
    const lib = libRef.current;
    if (!ready || !map || !lib || !locations || layersAdded.current) return;
    layersAdded.current = true;
    addMapLayers(map, locations);

    const canvas = map.getCanvasContainer();
    const setPointer = (on: boolean) => canvas.classList.toggle("map-pointer", on);
    const isOnNote = (event: MapLayerMouseEvent) =>
      map.getLayer(NOTES_LAYER) !== undefined &&
      map.queryRenderedFeatures(event.point, { layers: [NOTES_LAYER] }).length > 0;
    const locationIdFrom = (event: MapLayerMouseEvent) => Number(event.features?.[0]?.properties?.locationId);
    const noteFrom = (event: MapLayerMouseEvent) => {
      const id = String(event.features?.[0]?.properties?.id ?? "");
      return tracker.getState().notes.find((note) => note.id === id);
    };

    map.on("mousemove", LOCATIONS_LAYER, (event) => {
      const feature = event.features?.[0];
      if (!feature || feature.geometry.type !== "Point") return;
      setPointer(true);
      const [lng, lat] = feature.geometry.coordinates as [number, number];
      tooltipRef.current ??= new lib.Popup({
        anchor: "left",
        offset: MAP_VIEW.tooltipOffset,
        closeButton: false,
        closeOnClick: false,
        maxWidth: "240px",
        className: "mb-marker-tooltip",
      });
      tooltipRef.current.setLngLat([lng, lat]).setText(String(feature.properties?.title ?? ""));
      if (!tooltipRef.current.isOpen()) tooltipRef.current.addTo(map);
    });
    map.on("mouseleave", LOCATIONS_LAYER, () => {
      setPointer(false);
      tooltipRef.current?.remove();
    });
    map.on("click", LOCATIONS_LAYER, (event) => {
      if (isOnNote(event)) return;
      const id = locationIdFrom(event);
      if (touchFindRef.current) {
        if (Number.isFinite(id)) tracker.toggleFound(id);
        return;
      }
      const location = locationsById.get(id);
      if (location) openLocation(location);
    });
    map.on("contextmenu", LOCATIONS_LAYER, (event) => {
      if (isOnNote(event)) return;
      const id = locationIdFrom(event);
      if (Number.isFinite(id)) tracker.toggleFound(id);
    });

    map.on("mouseenter", NOTES_LAYER, () => setPointer(true));
    map.on("mouseleave", NOTES_LAYER, () => setPointer(false));
    map.on("click", NOTES_LAYER, (event) => {
      const note = noteFrom(event);
      if (note) showPopup([note.lng, note.lat], notePopupHtml(note));
    });
    map.on("contextmenu", NOTES_LAYER, (event) => {
      event.preventDefault();
      const note = noteFrom(event);
      if (note) callbacks.current.onEditNote({ ...note });
    });

    if (deepLinkId !== null) {
      const first = locationsById.get(deepLinkId);
      if (first) openLocation(first, { zoom: MAP_VIEW.focusZoom });
      window.history.replaceState(null, "", ROUTE);
    }
  }, [ready, locations, locationsById, deepLinkId, openLocation, showPopup, callbacks]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !map.getLayer(LOCATIONS_LAYER)) return;
    applyLocationFilter(map, filter);
  }, [ready, locations, filter]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || !map.getSource(LOCATIONS_SOURCE)) return;
    const next = new Set(Object.keys(trackerState.found).map(Number));
    setFoundState(map, appliedFound.current, next);
    appliedFound.current = next;
    const checkbox = popupRef.current?.getElement()?.querySelector<HTMLInputElement>("#found-checkbox");
    if (checkbox) checkbox.checked = next.has(Number(checkbox.dataset.foundId));
  }, [ready, locations, trackerState.found]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    setNotes(map, trackerState.notes, trackerState.notesShown);
  }, [ready, locations, trackerState.notes, trackerState.notesShown]);

  return { containerRef, openLocation, closePopup, toggleNotePlacement, clearNotePlacement };
}
