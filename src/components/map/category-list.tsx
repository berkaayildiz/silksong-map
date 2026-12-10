import { Fragment } from "react";
import type { MapCategory, MapGroup } from "@/lib/map/types";
import { CategoryIcon } from "./category-icon";

interface ShowHideButtonsProps {
  onShowAll: () => void;
  onHideAll: () => void;
}

export function ShowHideButtons({ onShowAll, onHideAll }: ShowHideButtonsProps) {
  return (
    <div className="button-panel">
      <button type="button" onClick={onShowAll}>
        Show All
      </button>
      <button type="button" onClick={onHideAll}>
        Hide All
      </button>
    </div>
  );
}

interface CategoryButtonProps {
  category: MapCategory;
  visible: boolean;
  onToggle: (categoryId: number) => void;
}

function CategoryButton({ category, visible, onToggle }: CategoryButtonProps) {
  return (
    <button
      type="button"
      className={`category-item ${visible ? "category-visible" : "category-hidden"}`}
      aria-pressed={visible}
      onClick={() => onToggle(category.id)}
    >
      <CategoryIcon category={category} />
      <span className="title">{category.title}</span>
      <span className="bubble">{category.count}</span>
    </button>
  );
}

interface CategoryListProps {
  groups: MapGroup[];
  isVisible: (categoryId: number) => boolean;
  onToggleCategory: (categoryId: number) => void;
  onToggleGroup: (group: MapGroup) => void;
  className?: string;
}

export function CategoryList({ groups, isVisible, onToggleCategory, onToggleGroup, className }: CategoryListProps) {
  return (
    <div id="categories" className={className}>
      {groups.map((group) => (
        <Fragment key={group.id}>
          <h2 className="group-heading">
            <button type="button" className="header" onClick={() => onToggleGroup(group)}>
              {group.title}
            </button>
          </h2>
          <div className="group-categories">
            {group.categories.map((category) => (
              <CategoryButton
                key={category.id}
                category={category}
                visible={isVisible(category.id)}
                onToggle={onToggleCategory}
              />
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
