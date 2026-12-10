import { ROUTE } from "./constants";

export function parseLocationIds(search: string): number[] {
  const raw = new URLSearchParams(search).get("locationIds");
  if (!raw) return [];
  return raw
    .split(",")
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isFinite(value));
}

export function locationUrl(ids: number | string) {
  return `${ROUTE}?locationIds=${ids}`;
}
