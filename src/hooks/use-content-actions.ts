import { type RefObject, useEffect } from "react";
import { locationUrl } from "@/lib/map/links";
import { tracker } from "@/lib/tracker/store";
import { useLatest } from "./use-latest";

const COPIED_TIP_MS = 1500;

function showCopiedTip(target: HTMLElement) {
  target.querySelector(".map-copied-tip")?.remove();
  const tip = document.createElement("span");
  tip.className = "map-copied-tip";
  tip.textContent = "Link Copied";
  target.appendChild(tip);
  window.setTimeout(() => tip.remove(), COPIED_TIP_MS);
}

export function useContentActions(
  rootRef: RefObject<HTMLElement | null>,
  onLocationLink: (locationId: number) => boolean,
) {
  const onLocationLinkRef = useLatest(onLocationLink);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const onChange = (event: Event) => {
      const input = event.target as HTMLInputElement;
      if (input.id === "found-checkbox") tracker.setFound(Number(input.dataset.foundId), input.checked);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const link = target.closest<HTMLAnchorElement>("a[data-location-ids]");
      if (link) {
        const id = Number.parseInt(link.dataset.locationIds ?? "", 10);
        if (onLocationLinkRef.current(id)) event.preventDefault();
        return;
      }
      const permalink = target.closest<HTMLElement>("[data-permalink]");
      if (permalink) {
        const url = `${window.location.origin}${locationUrl(permalink.dataset.permalink ?? "")}`;
        navigator.clipboard?.writeText(url).catch(() => undefined);
        showCopiedTip(permalink);
      }
    };

    root.addEventListener("change", onChange);
    root.addEventListener("click", onClick);
    return () => {
      root.removeEventListener("change", onChange);
      root.removeEventListener("click", onClick);
    };
  }, [rootRef, onLocationLinkRef]);
}
