import { useState } from "react";
import { allCategories, categoriesById } from "@/lib/map/groups";
import type { MapCategory } from "@/lib/map/types";
import type { TrackerState } from "@/lib/tracker/schema";
import { foundCount, tracker } from "@/lib/tracker/store";
import { CategoryIcon } from "./category-icon";

interface CategoryProgressProps {
  category: MapCategory;
  found: number;
}

function CategoryProgress({ category, found }: CategoryProgressProps) {
  const percent = category.count ? Math.round((found / category.count) * 100) : 0;
  return (
    <div className="progress-item-wrapper">
      <div className="progress-item">
        <CategoryIcon category={category} size={16} />
        <span className="title">{category.title}</span>
        <span className="counter">
          {found} / {category.count}
        </span>
        <div className="progress-bar-container">
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${category.title} progress`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
      <button
        type="button"
        className="progress-item-remove"
        aria-label={`Stop tracking ${category.title}`}
        onClick={() => tracker.untrackCategory(category.id)}
      >
        X
      </button>
    </div>
  );
}

function TrackCategory({ options }: { options: MapCategory[] }) {
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState(0);

  const submit = () => {
    if (selected) tracker.trackCategory(selected);
    setSelected(0);
    setAdding(false);
  };

  if (!adding) {
    if (!options.length) return null;
    return (
      <div className="button-panel tracker-buttons">
        <button type="button" id="add-category" className="track-category-button" onClick={() => setAdding(true)}>
          + Track Category
        </button>
      </div>
    );
  }

  return (
    <div className="add-tracked-category-form">
      <select
        className="form-control"
        aria-label="Category to track"
        value={selected}
        onChange={(event) => setSelected(Number(event.target.value))}
      >
        <option value={0}>Select a Category</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.title}
          </option>
        ))}
      </select>
      <div className="tracked-form-buttons">
        <button type="button" className="btn-track-category" onClick={submit}>
          Track Category
        </button>
        <button type="button" className="btn-outline-secondary" onClick={() => setAdding(false)}>
          X
        </button>
      </div>
    </div>
  );
}

interface TrackerPanelProps {
  state: TrackerState;
  foundByCategory: Map<number, number>;
  onAddNote: () => void;
}

export function TrackerPanel({ state, foundByCategory, onAddNote }: TrackerPanelProps) {
  const notesCount = state.notes.length;
  const untracked = allCategories
    .filter((category) => !state.trackedCategories.includes(category.id))
    .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <div id="user-panel" className="panel">
      <div>
        <div className="info">Progress Tracker</div>
        <hr />
        <div className="button-panel tracker-buttons">
          <button type="button" id="add-note" onClick={onAddNote}>
            Add Note
          </button>
          <button
            type="button"
            id="show-notes"
            className={`button-toggle${state.notesShown && notesCount ? "" : " disabled"}`}
            aria-pressed={state.notesShown}
            onClick={() => tracker.setNotesShown(!state.notesShown)}
          >
            Notes ({notesCount})
          </button>
        </div>
        <hr />
        <div className="button-panel tracker-buttons">
          <button
            type="button"
            id="toggle-found"
            className={`button-toggle${state.hideFound ? " disabled" : ""}`}
            aria-pressed={!state.hideFound}
            title={state.hideFound ? "Show found locations" : "Hide found locations"}
            onClick={() => tracker.setHideFound(!state.hideFound)}
          >
            <i className="ui-icon-show-hide" aria-hidden="true" />
            Found Locations ({foundCount(state)})
          </button>
        </div>
        <hr />
        <div className="category-progress">
          {state.trackedCategories.map((categoryId) => {
            const category = categoriesById.get(categoryId);
            return (
              category && (
                <CategoryProgress key={categoryId} category={category} found={foundByCategory.get(categoryId) ?? 0} />
              )
            );
          })}
          <div className="progress-buttons">
            <TrackCategory options={untracked} />
          </div>
        </div>
        <div className="inset">
          <small className="info-tip">
            <b>Tip: </b>Right click a location, or turn on Touch Find, to mark it found.
          </small>
        </div>
      </div>
    </div>
  );
}
