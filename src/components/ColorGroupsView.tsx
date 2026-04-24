import { useMemo } from 'react';
import type { Material } from '../models/Material';
import type { MaterialColor } from '../models/MaterialColor';
import { materialColorToCss } from '../models/MaterialColor';

type ColorGroup = {
  color: MaterialColor;
  count: number;
};

type Props = {
  materials: Material[];
  onSelectColor: (color: MaterialColor) => void;
};

export function ColorGroupsView({ materials, onSelectColor }: Props) {
  const groups = useMemo<ColorGroup[]>(() => {
    const map = new Map<string, ColorGroup>();

    for (const material of materials) {
      const key = material.color.id;
      const current = map.get(key);
      if (current) current.count += 1;
      else map.set(key, { color: material.color, count: 1 });
    }

    return Array.from(map.values()).sort((a, b) => a.color.name.localeCompare(b.color.name));
  }, [materials]);

  if (groups.length === 0) {
    return <p className="empty">색상 그룹이 없습니다.</p>;
  }

  return (
    <section className="color-groups-grid">
      {groups.map((group) => (
        <button key={group.color.id} className="color-group-cell" onClick={() => onSelectColor(group.color)}>
          <span className="stacked-card shadow-card" style={{ background: materialColorToCss({ ...group.color, opacity: 0.5 }) }} />
          <span className="stacked-card mid-card" style={{ background: materialColorToCss({ ...group.color, opacity: 0.7 }) }} />
          <span className="stacked-card main-card" style={{ background: materialColorToCss(group.color) }} />
          <span className="color-group-label">
            <strong>{group.color.name}</strong>
            <small>{group.count}개</small>
          </span>
        </button>
      ))}
    </section>
  );
}
