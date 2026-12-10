import { useCallback, useMemo, useState } from "react";
import { allCategoryIds } from "@/lib/map/groups";
import type { MapGroup, MapLocation } from "@/lib/map/types";

export function useCategoryVisibility() {
  const [hidden, setHidden] = useState<Set<number>>(() => new Set());
  const [onlyIds, setOnlyIds] = useState<Set<number> | null>(null);

  const isVisible = useCallback((categoryId: number) => !onlyIds && !hidden.has(categoryId), [onlyIds, hidden]);

  const showOnlyCategories = useCallback((categoryIds: number[]) => {
    setOnlyIds(null);
    setHidden(new Set(allCategoryIds.filter((id) => !categoryIds.includes(id))));
  }, []);

  const toggleCategory = useCallback(
    (categoryId: number) => {
      if (onlyIds) return showOnlyCategories([categoryId]);
      setHidden((previous) => {
        const next = new Set(previous);
        if (next.has(categoryId)) next.delete(categoryId);
        else next.add(categoryId);
        return next;
      });
    },
    [onlyIds, showOnlyCategories],
  );

  const toggleGroup = useCallback(
    (group: MapGroup) => {
      const ids = group.categories.map((category) => category.id);
      if (onlyIds) return showOnlyCategories(ids);
      setHidden((previous) => {
        const next = new Set(previous);
        const anyVisible = ids.some((id) => !previous.has(id));
        for (const id of ids) {
          if (anyVisible) next.add(id);
          else next.delete(id);
        }
        return next;
      });
    },
    [onlyIds, showOnlyCategories],
  );

  const showAll = useCallback(() => showOnlyCategories(allCategoryIds), [showOnlyCategories]);
  const hideAll = useCallback(() => showOnlyCategories([]), [showOnlyCategories]);

  const showOnlyLocations = useCallback((locationIds: number[]) => setOnlyIds(new Set(locationIds)), []);

  const reveal = useCallback(
    (location: MapLocation) => {
      if (onlyIds) {
        setOnlyIds((previous) => new Set([...(previous ?? []), location.id]));
        return;
      }
      setHidden((previous) => {
        if (!previous.has(location.c)) return previous;
        const next = new Set(previous);
        next.delete(location.c);
        return next;
      });
    },
    [onlyIds],
  );

  const visibleCategoryIds = useMemo(() => allCategoryIds.filter((id) => !hidden.has(id)), [hidden]);
  const onlyLocationIds = useMemo(() => (onlyIds ? [...onlyIds] : null), [onlyIds]);

  return {
    isVisible,
    toggleCategory,
    toggleGroup,
    showAll,
    hideAll,
    showOnlyLocations,
    reveal,
    visibleCategoryIds,
    onlyLocationIds,
  };
}
