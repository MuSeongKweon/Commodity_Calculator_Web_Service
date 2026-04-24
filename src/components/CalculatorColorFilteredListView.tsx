import { useMemo, useState } from 'react';
import type { Material } from '../models/Material';
import type { MaterialColor } from '../models/MaterialColor';
import type { FilterType, SortOrder } from '../models/FilterType';
import { filterLabels } from '../models/FilterType';
import { sortedMaterials } from '../utils/materialSortHelper';
import { CalculatorMaterialRow } from './CalculatorMaterialRow';
import { ScrollToTopOverlay } from './ScrollToTopOverlay';

type Props = {
  color: MaterialColor;
  materials: Material[];
  selectedQuantities: Record<string, number>;
  onChangeSelectedQuantities: (next: Record<string, number>) => void;
  onBack: () => void;
};

function formattedTotal(value: number): string {
  return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2);
}

export function CalculatorColorFilteredListView({ color, materials, selectedQuantities, onChangeSelectedQuantities, onBack }: Props) {
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<FilterType | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const visibleMaterials = useMemo(() => {
    const colorScoped = materials.filter((item) => item.color.id === color.id);
    const searched = searchText.trim()
      ? colorScoped.filter((item) =>
          [item.name, item.store, item.price, item.quantity, item.note ?? ''].some((value) => value.toLowerCase().includes(searchText.toLowerCase()))
        )
      : colorScoped;
    const sorted = sortedMaterials(searched, selectedFilter, sortOrder);
    const selected = sorted.filter((item) => (selectedQuantities[item.id] ?? 0) > 0);
    const unselected = sorted.filter((item) => (selectedQuantities[item.id] ?? 0) === 0);
    return [...selected, ...unselected];
  }, [materials, color.id, searchText, selectedFilter, sortOrder, selectedQuantities]);

  const totalPrice = useMemo(() => {
    return materials
      .filter((item) => item.color.id === color.id)
      .reduce((result, item) => result + (selectedQuantities[item.id] ?? 0) * (parseFloat(item.price) || 0), 0);
  }, [materials, color.id, selectedQuantities]);

  function increase(material: Material) {
    onChangeSelectedQuantities({ ...selectedQuantities, [material.id]: (selectedQuantities[material.id] ?? 0) + 1 });
  }

  function decrease(material: Material) {
    const current = selectedQuantities[material.id] ?? 0;
    if (current <= 0) return;
    onChangeSelectedQuantities({ ...selectedQuantities, [material.id]: current - 1 });
  }

  return (
    <main className="app calculator-page">
      <header className="toolbar">
        <button onClick={onBack}>‹</button>
        <h1>{color.name}</h1>
        <button onClick={() => onChangeSelectedQuantities({})}>초기화</button>
      </header>

      <div className="controls">
        <div className="search-bar-wrap calculator-search-wrap">
          <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="재료 검색" />
          {searchText ? <button type="button" onClick={() => setSearchText('')}>취소</button> : <span className="search-spacer" />}
        </div>
        <select value={selectedFilter ?? ''} onChange={(event) => setSelectedFilter((event.target.value || null) as FilterType | null)}>
          <option value="">필터 없음</option>
          {(Object.keys(filterLabels) as FilterType[])
            .filter((key) => key !== 'color')
            .map((key) => (
              <option key={key} value={key}>{filterLabels[key]}</option>
            ))}
        </select>
        <button onClick={() => setSortOrder((value) => (value === 'asc' ? 'desc' : 'asc'))}>{sortOrder === 'asc' ? '오름차순' : '내림차순'}</button>
      </div>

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

      {visibleMaterials.length === 0 && <p className="empty">이 색상에 해당하는 재료가 없습니다.</p>}

      <ScrollToTopOverlay bottomPadding={86} />

      <div className="bottom-bar total-bar">
        <span>총액</span>
        <strong>₩ {formattedTotal(totalPrice)}</strong>
        <button disabled>저장</button>
      </div>
    </main>
  );
}
