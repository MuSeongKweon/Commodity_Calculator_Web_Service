import type { Material } from '../models/Material';
import type { MaterialColor } from '../models/MaterialColor';
import { materialColorToCss } from '../models/MaterialColor';

type Props = {
  materials: Material[];
  onSelectColor: (color: MaterialColor) => void;
};

export function CalculatorColorGroupsView({ materials, onSelectColor }: Props) {
  const groups = new Map<string, { color: MaterialColor; count: number }>();

  materials.forEach((material) => {
    const existing = groups.get(material.color.id);
    if (existing) existing.count += 1;
    else groups.set(material.color.id, { color: material.color, count: 1 });
  });

  const sortedGroups = [...groups.values()].sort((a, b) => a.color.name.localeCompare(b.color.name, 'ko'));

  if (sortedGroups.length === 0) {
    return <p className="empty">색상 그룹에 표시할 재료가 없습니다.</p>;
  }

  return (
    <section className="color-groups-grid calculator-color-groups-grid">
      {sortedGroups.map(({ color, count }) => (
        <button key={color.id} className="color-group-cell" onClick={() => onSelectColor(color)}>
          <span className="stacked-card shadow-card" style={{ background: materialColorToCss({ ...color, opacity: 0.5 }) }} />
          <span className="stacked-card mid-card" style={{ background: materialColorToCss({ ...color, opacity: 0.7 }) }} />
          <span className="stacked-card main-card" style={{ background: materialColorToCss(color) }} />
          <span className="color-group-label">
            <strong>{color.name}</strong>
            <small>{count}개</small>
          </span>
        </button>
      ))}
    </section>
  );
}
