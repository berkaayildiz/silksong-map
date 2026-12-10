import Image from "next/image";
import type { ReactNode } from "react";
import { ASSETS, ROUTE } from "@/lib/map/constants";

export type MobileMenu = "categories" | "user" | "search";

const TOGGLES: { menu: MobileMenu; label: string; title?: string }[] = [
  { menu: "categories", label: "Toggle category navigation" },
  { menu: "user", label: "Toggle progress tracker", title: "Progress Tracker" },
  { menu: "search", label: "Toggle search navigation" },
];

interface MobileHeaderProps {
  open: MobileMenu | null;
  onToggle: (menu: MobileMenu) => void;
  categories: ReactNode;
  tracker: ReactNode;
  search: ReactNode;
}

export function MobileHeader({ open, onToggle, categories, tracker, search }: MobileHeaderProps) {
  return (
    <nav id="header">
      <a href={ROUTE} className="navbar-logo">
        <Image src={ASSETS.logoSmall} width={250} height={64} alt="Hollow Knight: Silksong Map" priority unoptimized />
      </a>
      <div className="flex-fill" />
      {TOGGLES.map(({ menu, label, title }) => (
        <button
          key={menu}
          className="navbar-toggler"
          type="button"
          aria-expanded={open === menu}
          aria-label={label}
          title={title}
          onClick={() => onToggle(menu)}
        >
          <span className={`navbar-toggler-icon navbar-toggler-${menu}`} />
        </button>
      ))}
      {open === "search" && (
        <div className="navbar-collapse" id="navbar-collapse-search">
          <div id="search-wrapper">{search}</div>
        </div>
      )}
      {open === "user" && (
        <div className="navbar-collapse" id="navbar-collapse-user">
          <div id="user-panel-wrapper">{tracker}</div>
        </div>
      )}
      {open === "categories" && (
        <div className="navbar-collapse" id="navbar-collapse">
          {categories}
        </div>
      )}
    </nav>
  );
}
