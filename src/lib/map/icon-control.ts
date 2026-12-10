import type { IControl } from "maplibre-gl";

interface IconControlOptions {
  id: string;
  icon: string;
  title: string;
  toggle?: boolean;
  onClick: (active: boolean) => void;
}

export class IconControl implements IControl {
  private element: HTMLDivElement | null = null;
  private active = false;

  constructor(private readonly options: IconControlOptions) {}

  onAdd() {
    const { id, icon, title, toggle, onClick } = this.options;
    const element = document.createElement("div");
    element.className = "maplibregl-ctrl map-control";
    element.id = id;
    element.title = title;
    element.tabIndex = 0;
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", title);
    if (toggle) element.setAttribute("aria-pressed", "false");
    element.innerHTML = `<i class="${icon}" aria-hidden="true"></i>`;

    const activate = () => {
      if (toggle) {
        this.active = !this.active;
        element.classList.toggle("active", this.active);
        element.setAttribute("aria-pressed", String(this.active));
      }
      onClick(this.active);
    };
    element.addEventListener("click", activate);
    element.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });

    this.element = element;
    return element;
  }

  onRemove() {
    this.element?.remove();
    this.element = null;
  }
}
