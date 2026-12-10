import type { FormEvent, MouseEvent } from "react";
import { categoriesById } from "@/lib/map/groups";
import { renderMarkdown } from "@/lib/map/markdown";
import type { MapLocation } from "@/lib/map/types";
import { CategoryIcon } from "./category-icon";

interface SearchFormProps {
  query: string;
  active: boolean;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function SearchForm({ query, active, onQueryChange, onSubmit, onClose }: SearchFormProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form id="search-input-wrapper" onSubmit={handleSubmit} role="search">
      {active && (
        <button id="search-close" className="btn-outline-secondary" type="button" onClick={onClose}>
          X
        </button>
      )}
      <input
        id="search-input"
        type="search"
        placeholder="Search... "
        autoComplete="off"
        aria-label="Search map locations"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      <button id="search-submit" className="btn-outline-secondary" type="submit">
        Search
      </button>
    </form>
  );
}

interface SearchResultProps {
  location: MapLocation;
  onSelect: (location: MapLocation) => void;
}

function SearchResult({ location, onSelect }: SearchResultProps) {
  const category = categoriesById.get(location.c);
  const handleClick = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) return;
    onSelect(location);
  };

  return (
    <div
      className="result"
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === "Enter") onSelect(location);
      }}
    >
      <div className="title">
        {category && <CategoryIcon category={category} />}
        {location.t}
      </div>
      <div className="description" dangerouslySetInnerHTML={{ __html: renderMarkdown(location.d) }} />
    </div>
  );
}

interface SearchResultsProps {
  results: MapLocation[] | null;
  onSelect: (location: MapLocation) => void;
  className?: string;
}

export function SearchResults({ results, onSelect, className }: SearchResultsProps) {
  return (
    <div id="search-results-wrapper" className={className}>
      {results && (
        <div id="search-results">
          {results.length === 0 ? (
            <div className="empty">No results</div>
          ) : (
            <div className="count">
              {results.length} {results.length === 1 ? "result" : "results"}
            </div>
          )}
          {results.map((location) => (
            <SearchResult key={location.id} location={location} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
}
