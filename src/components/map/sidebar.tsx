import { type ReactNode, useState } from "react";

interface SidebarProps {
  id: string;
  side: "left" | "right";
  label: string;
  children: ReactNode;
}

export function Sidebar({ id, side, label, children }: SidebarProps) {
  const [closed, setClosed] = useState(false);
  const toggle = () => setClosed((value) => !value);

  return (
    <div id={id} className={`sidebar${closed ? " closed" : ""}`}>
      <div
        className="sidebar-close"
        role="button"
        tabIndex={0}
        aria-label={`${closed ? "Open" : "Close"} ${label}`}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") toggle();
        }}
      >
        <div className={`${side}-arrow`} />
      </div>
      {children}
    </div>
  );
}
