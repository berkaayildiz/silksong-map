import { ASSETS, ATLAS } from "@/lib/map/constants";
import type { MapCategory } from "@/lib/map/types";

interface CategoryIconProps {
  category: Pick<MapCategory, "glyphX" | "glyphY">;
  size?: number;
}

export function CategoryIcon({ category, size = ATLAS.glyphSize }: CategoryIconProps) {
  const scale = size / ATLAS.glyphCell;
  return (
    <span className="icon" aria-hidden="true">
      <span
        style={{
          width: size,
          height: size,
          backgroundImage: `url(${ASSETS.spritePng})`,
          backgroundSize: `${ATLAS.width * scale}px ${ATLAS.height * scale}px`,
          backgroundPosition: `${-category.glyphX * scale}px ${-category.glyphY * scale}px`,
        }}
      />
    </span>
  );
}
