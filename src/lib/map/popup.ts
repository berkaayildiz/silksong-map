import type { MapNote } from "@/lib/tracker/schema";
import { escapeHtml, renderMarkdown } from "./markdown";
import type { MapCategory, MapLocation } from "./types";

const MAX_IMAGES = 4;

function imagesHtml(urls: string[]) {
  const images = urls.slice(0, MAX_IMAGES);
  if (!images.length) return "";
  const items = images
    .map(
      (src) =>
        `<div class="marker-image-wrapper"><img class="marker-image marker-image-group-${images.length}" src="${escapeHtml(src)}" alt="" loading="lazy"></div>`,
    )
    .join("");
  return `<div class="marker-images">${items}</div>`;
}

function foundCheckboxHtml(locationId: number, found: boolean) {
  return `<div class="marker-buttons"><div class="custom-control custom-checkbox marker-button-fancy"><input type="checkbox" class="custom-control-input" id="found-checkbox" data-found-id="${locationId}"${found ? " checked" : ""}><label class="custom-control-label" for="found-checkbox">Found</label></div></div>`;
}

export function locationPopupHtml(location: MapLocation, category: MapCategory | undefined, found: boolean): string {
  const title = `<h3>${escapeHtml(location.t)}<i class="permalink" role="button" tabindex="0" aria-label="Copy link to this location" data-permalink="${location.id}"></i></h3>`;
  const categoryTitle = `<p class="category"><i>${escapeHtml(category?.title ?? "")}</i></p>`;
  const categoryInfo = category?.info ? `<div class="category-info">${renderMarkdown(category.info)}</div>` : "";
  const content = `<div class="marker-content"><div class="description">${renderMarkdown(location.d)}</div>${categoryInfo}</div>`;
  return `<div class="location-popup-content-wrapper"><div id="marker-info" class="location-popup-content">${imagesHtml(location.m)}${title}${categoryTitle}${content}${foundCheckboxHtml(location.id, found)}</div></div>`;
}

export function notePopupHtml(note: Pick<MapNote, "title" | "description">): string {
  return `<div><div id="marker-info" class="note-popup-content"><h3>${escapeHtml(note.title)}</h3><div class="note-description">${renderMarkdown(note.description)}</div><p class="note-hint">Right click the note to edit it.</p></div></div>`;
}
