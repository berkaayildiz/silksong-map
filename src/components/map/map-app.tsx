"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./map.css";

import Image from "next/image";
import { useCallback, useMemo, useRef, useState } from "react";
import { useCategoryVisibility } from "@/hooks/use-category-visibility";
import { useContentActions } from "@/hooks/use-content-actions";
import { useLocationSearch } from "@/hooks/use-location-search";
import { useMapData } from "@/hooks/use-map-data";
import { useMapView } from "@/hooks/use-map-view";
import { ASSETS, ROUTE } from "@/lib/map/constants";
import { groups } from "@/lib/map/groups";
import type { MapLocation, NoteDraft } from "@/lib/map/types";
import { tracker, useTracker } from "@/lib/tracker/store";
import { CategoryList, ShowHideButtons } from "./category-list";
import { type MobileMenu, MobileHeader } from "./mobile-header";
import { NoteModal } from "./note-modal";
import { SearchForm, SearchResults } from "./search";
import { Sidebar } from "./sidebar";
import { TrackerPanel } from "./tracker-panel";

function createNoteId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function MapApp() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [mobileMenu, setMobileMenu] = useState<MobileMenu | null>(null);
  const [noteDraft, setNoteDraft] = useState<NoteDraft | null>(null);
  const trackerState = useTracker();
  const visibility = useCategoryVisibility();
  const { locations, locationsById, deepLinkId } = useMapData(visibility.showOnlyLocations);
  const search = useLocationSearch(locations);

  const filter = useMemo(
    () => ({
      locationIds: search.results ? search.results.map((location) => location.id) : visibility.onlyLocationIds,
      categoryIds: visibility.visibleCategoryIds,
      hiddenIds: trackerState.hideFound ? Object.keys(trackerState.found).map(Number) : [],
    }),
    [search.results, visibility.onlyLocationIds, visibility.visibleCategoryIds, trackerState.hideFound, trackerState.found],
  );

  const foundByCategory = useMemo(() => {
    const counts = new Map<number, number>();
    for (const key of Object.keys(trackerState.found)) {
      const categoryId = locationsById.get(Number(key))?.c;
      if (categoryId !== undefined) counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
    }
    return counts;
  }, [trackerState.found, locationsById]);

  const { containerRef, openLocation, closePopup, toggleNotePlacement, clearNotePlacement } = useMapView({
    rootRef,
    locations,
    locationsById,
    deepLinkId,
    filter,
    trackerState,
    onNotePlacementStart: () => setMobileMenu(null),
    onEditNote: setNoteDraft,
  });
  const { reveal } = visibility;

  const focusLocation = useCallback(
    (location: MapLocation) => {
      setMobileMenu(null);
      reveal(location);
      openLocation(location, {});
    },
    [reveal, openLocation],
  );

  useContentActions(rootRef, (locationId) => {
    const location = locationsById.get(locationId);
    if (!location) return false;
    focusLocation(location);
    return true;
  });

  const finishNote = useCallback(() => {
    closePopup();
    setNoteDraft(null);
  }, [closePopup]);

  const saveNote = useCallback(
    (draft: NoteDraft) => {
      const { id, title, description, color, lat, lng } = draft;
      tracker.saveNote({ id: id ?? createNoteId(), title, description, color, lat, lng });
      if (id === null) clearNotePlacement();
      finishNote();
    },
    [clearNotePlacement, finishNote],
  );

  const deleteNote = useCallback(
    (draft: NoteDraft) => {
      if (draft.id) tracker.deleteNote(draft.id);
      else clearNotePlacement();
      finishNote();
    },
    [clearNotePlacement, finishNote],
  );

  const closeNote = useCallback(() => setNoteDraft(null), []);

  const toggleMobileMenu = (menu: MobileMenu) => setMobileMenu((current) => (current === menu ? null : menu));

  const searchForm = (
    <SearchForm
      query={search.query}
      active={search.active}
      onQueryChange={search.setQuery}
      onSubmit={search.search}
      onClose={search.clear}
    />
  );
  const showHide = <ShowHideButtons onShowAll={visibility.showAll} onHideAll={visibility.hideAll} />;
  const categoryList = (className?: string) => (
    <CategoryList
      groups={groups}
      isVisible={visibility.isVisible}
      onToggleCategory={visibility.toggleCategory}
      onToggleGroup={visibility.toggleGroup}
      className={className}
    />
  );
  const trackerPanel = (
    <TrackerPanel state={trackerState} foundByCategory={foundByCategory} onAddNote={toggleNotePlacement} />
  );

  return (
    <div ref={rootRef} id="app" className="map-app">
      <MobileHeader
        open={mobileMenu}
        onToggle={toggleMobileMenu}
        search={
          <>
            {searchForm}
            <SearchResults results={search.results} onSelect={focusLocation} />
          </>
        }
        tracker={trackerPanel}
        categories={
          <>
            {showHide}
            {categoryList()}
          </>
        }
      />

      <div id="map" ref={containerRef} />

      <Sidebar id="left-sidebar" side="left" label="sidebar">
        <div className="panel">
          <a href={ROUTE} className="sidebar-logo-link">
            <Image
              id="logo-sidebar"
              src={ASSETS.logo}
              width={512}
              height={100}
              alt="Hollow Knight: Silksong Map"
              priority
              unoptimized
            />
          </a>
          <hr />
          {showHide}
          <hr />
          <div id="sidebar-categories-wrapper">
            {searchForm}
            {categoryList(search.active ? "not-shown" : undefined)}
            <SearchResults
              results={search.results}
              onSelect={focusLocation}
              className={search.active ? undefined : "not-shown"}
            />
          </div>
        </div>
      </Sidebar>

      <Sidebar id="right-sidebar" side="right" label="progress tracker">
        <div id="user-panel-wrapper">{trackerPanel}</div>
      </Sidebar>

      {noteDraft && (
        <NoteModal
          key={noteDraft.id ?? "new"}
          draft={noteDraft}
          onSave={saveNote}
          onDelete={deleteNote}
          onClose={closeNote}
        />
      )}
    </div>
  );
}
