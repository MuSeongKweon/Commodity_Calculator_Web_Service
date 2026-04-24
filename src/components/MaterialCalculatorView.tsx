import { useMemo, useState } from 'react';
import type { Material } from '../models/Material';
import type { MaterialColor } from '../models/MaterialColor';
import type { FilterType, SortOrder } from '../models/FilterType';
import { filterLabels } from '../models/FilterType';
import { sortedMaterials } from '../utils/materialSortHelper';
import { CalculatorColorFilteredListView } from './CalculatorColorFilteredListView';
import { CalculatorColorGroupsView } from './CalculatorColorGroupsView';
import { CalculatorMaterialRow } from './CalculatorMaterialRow';
import { ScrollToTopOverlay } from './ScrollToTopOverlay';

type Props = {
  materials: Material[];
  onBack: () => void;
};

function formattedTotal(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
}

export function MaterialCalculatorView({ materials, onBack }: Props) {
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [selectedFilter, setSelectedFilter] = useState<FilterType | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [searchText, setSearchText] = useState('');
  const [selectedColor, setSelectedColor] = useState<MaterialColor | null>(null);

  const visibleMaterials = useMemo(() => {
    const searched = searchText.trim()
      ? materials.filter((item) =>
          [item.name, item.store, item.price, item.quantity, item.note ?? ''].some((value) => value.toLowerCase().includes(searchText.toLowerCase()))
        )
      : materials;
    const sorted = sortedMaterials(searched, selectedFilter === 'color' ? null : selectedFilter, sortOrder);
    const selected = sorted.filter((item) => (selectedQuantities[item.id] ?? 0) > 0);
    const unselected = sorted.filter((item) => (selectedQuantities[item.id] ?? 0) === 0);
    return [...selected, ...unselected];
  }, [materials, searchText, selectedFilter, sortOrder, selectedQuantities]);

  const totalPrice = useMemo(() => {
    return materials.reduce((result, item) => result + (selectedQuantities[item.id] ?? 0) * (parseFloat(item.price) || 0), 0);
  }, [materials, selectedQuantities]);

  function increase(material: Material) {
    setSelectedQuantities((previous) => ({ ...previous, [material.id]: (previous[material.id] ?? 0) + 1 }));
  }

  function decrease(material: Material) {
    setSelectedQuantities((previous) => {
      const current = previous[material.id] ?? 0;
      if (current <= 0) return previous;
      return { ...previous, [material.id]: current - 1 };
    });
  }

  if (selectedColor) {
    return (
      <CalculatorColorFilteredListView
        color={selectedColor}
        materials={materials}
        selectedQuantities={selectedQuantities}
        onChangeSelectedQuantities={setSelectedQuantities}
        onBack={() => setSelectedColor(null)}
      />
    );
  }

  return (
    <main className="app calculator-page">
      <header className="toolbar">
        <button onClick={onBack}>‹</button>
        <h1>원자재 계산</h1>
        <button onClick={() => setSelectedQuantities({})}>초기화</button>
      </header>

      <div className="controls">
        <div className="search-bar-wrap calculator-search-wrap">
          <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="재료 검색" />
          {searchText ? <button type="button" onClick={() => setSearchText('')}>취소</button> : <span className="search-spacer" />}
        </div>
        <select value={selectedFilter ?? ''} onChange={(event) => setSelectedFilter((event.target.value || null) as FilterType | null)}>
          <option value="">필터 없음</option>
          {(Object.keys(filterLabels) as FilterType[]).map((key) => (
            <option key={key} value={key}>{filterLabels[key]}</option>
          ))}
        </select>
        <button onClick={() => setSortOrder((value) => (value === 'asc' ? 'desc' : 'asc'))}>{sortOrder === 'asc' ? '오름차순' : '내림차순'}</button>
      </div>

      {selectedFilter === 'color' ? (
        <CalculatorColorGroupsView materials={materials} onSelectColor={setSelectedColor} />
      ) : (
        <section className="grid calculator-grid">
          {visibleMaterials.map((material) => (
            <CalculatorMaterialRow
              key={material.id}
              material={material}
              selectedQuantities={selectedQuantities}
              onIncrease={increase}
              onDecrease={decrease}
            />
          ))}
        </section>
      )}

      {selectedFilter !== 'color' && visibleMaterials.length === 0 && <p className="empty">계산할 재료가 없습니다.</p>}

      <ScrollToTopOverlay bottomPadding={selectedFilter !== 'color' ? 86 : 16} />

      {selectedFilter !== 'color' && (
        <div className="bottom-bar total-bar">
          <span>총액</span>
          <strong>₩ {formattedTotal(totalPrice)}</strong>
          <button disabled>저장</button>
        </div>
      )}
    </main>
  );
}
