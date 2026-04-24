import { useEffect, useMemo, useState } from 'react';
import type { Material } from '../models/Material';
import type { FilterType, SortOrder } from '../models/FilterType';
import { filterLabels } from '../models/FilterType';
import type { MaterialColor, UserColorItem } from '../models/MaterialColor';
import { saveUserColors, loadUserColors } from '../storage/colorStorage';
import { loadMaterials, saveMaterials } from '../storage/materialStorage';
import { sortedMaterials } from '../utils/materialSortHelper';
import { AddMaterialForm } from './AddMaterialForm';
import { MaterialCard } from './MaterialCard';
import { MaterialDetailView } from './MaterialDetailView';
import { ColorGroupsView } from './ColorGroupsView';
import { ColorFilteredListView } from './ColorFilteredListView';
import { MaterialCalculatorView } from './MaterialCalculatorView';
import { SearchOverlayView } from './SearchOverlayView';
import { ScrollToTopOverlay } from './ScrollToTopOverlay';
import { createId } from '../utils/createId';

export function MainPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [userColors, setUserColors] = useState<UserColorItem[]>([]);
  const [showAddView, setShowAddView] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<FilterType | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'colors'>('list');
  const [selectedColorFilterId, setSelectedColorFilterId] = useState<string | null>(null);
  const [showCalculator, setShowCalculator] = useState(false);
  const [startupError, setStartupError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([loadMaterials(), loadUserColors()])
      .then(([loadedMaterials, loadedColors]) => {
        setMaterials(loadedMaterials);
        setUserColors(loadedColors);
      })
      .catch((error) => {
        console.error('Failed to load local app data:', error);
        setStartupError('브라우저 저장소를 불러오지 못했습니다. Safari 사설 모드 또는 저장소 차단 설정을 확인하세요.');
        setMaterials([]);
        setUserColors([]);
      });
  }, []);

  async function persistMaterials(next: Material[]) {
    setMaterials(next);
    try {
      await saveMaterials(next);
    } catch (error) {
      console.error('Failed to save materials:', error);
      setStartupError('재료 저장에 실패했습니다. 브라우저 저장소 권한을 확인하세요.');
    }
  }

  async function persistColors(next: UserColorItem[]) {
    setUserColors(next);
    try {
      await saveUserColors(next);
    } catch (error) {
      console.error('Failed to save colors:', error);
      setStartupError('색상 저장에 실패했습니다. 브라우저 저장소 권한을 확인하세요.');
    }
  }

  const visibleMaterials = useMemo(() => {
    const searched = searchText.trim()
      ? materials.filter((item) =>
          [item.name, item.store, item.price, item.quantity, item.note ?? ''].some((value) => value.toLowerCase().includes(searchText.toLowerCase()))
        )
      : materials;
    return sortedMaterials(searched, selectedFilter, sortOrder);
  }, [materials, searchText, selectedFilter, sortOrder]);

  function toggleSelected(id: string) {
    setSelectedItems((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function deleteSelected() {
    const next = materials.filter((item) => !selectedItems.has(item.id));
    setSelectedItems(new Set());
    setIsEditing(false);
    await persistMaterials(next);
  }

  function addColor(color: MaterialColor) {
    void persistColors([...userColors, { id: createId(), materialColor: color }]);
  }

  function updateColor(updatedColor: MaterialColor) {
    void persistColors(
      userColors.map((item) =>
        item.materialColor.id === updatedColor.id ? { ...item, materialColor: updatedColor } : item
      )
    );

    void persistMaterials(
      materials.map((item) =>
        item.color.id === updatedColor.id
          ? { ...item, color: updatedColor, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }

  function deleteColor(colorId: string) {
    void persistColors(userColors.filter((item) => item.materialColor.id !== colorId));
  }

  const selectedMaterial = selectedMaterialId ? materials.find((item) => item.id === selectedMaterialId) : undefined;
  const selectedColorFilter = selectedColorFilterId
    ? materials.find((item) => item.color.id === selectedColorFilterId)?.color
    : undefined;

  async function updateMaterial(updated: Material) {
    await persistMaterials(materials.map((item) => (item.id === updated.id ? updated : item)));
    setSelectedMaterialId(updated.id);
  }

  async function deleteMaterial(id: string) {
    await persistMaterials(materials.filter((item) => item.id !== id));
    setSelectedMaterialId(null);
  }

  if (showCalculator) {
    return <MaterialCalculatorView materials={materials} onBack={() => setShowCalculator(false)} />;
  }

  if (selectedMaterial) {
    return (
      <MaterialDetailView
        material={selectedMaterial}
        userColors={userColors}
        onSaveColor={addColor}
        onUpdateColor={updateColor}
        onDeleteColor={deleteColor}
        onUpdate={(updated) => void updateMaterial(updated)}
        onDelete={(id) => void deleteMaterial(id)}
        onClose={() => setSelectedMaterialId(null)}
      />
    );
  }

  if (selectedColorFilter) {
    return (
      <ColorFilteredListView
        color={selectedColorFilter}
        materials={materials}
        userColors={userColors}
        onBack={() => setSelectedColorFilterId(null)}
        onOpenMaterial={(id) => {
          setSelectedMaterialId(id);
        }}
        onCreate={(material) => void persistMaterials([...materials, material])}
        onDeleteMany={(ids) => void persistMaterials(materials.filter((item) => !ids.has(item.id)))}
        onSaveColor={addColor}
        onUpdateColor={updateColor}
        onDeleteColor={deleteColor}
      />
    );
  }

  if (showAddView) {
    return (
      <AddMaterialForm
        userColors={userColors}
        onSaveColor={addColor}
        onUpdateColor={updateColor}
        onDeleteColor={deleteColor}
        onCreate={(material) => {
          void persistMaterials([...materials, material]);
          setShowAddView(false);
        }}
        onCancel={() => setShowAddView(false)}
      />
    );
  }

  return (
    <main className="app">
      {startupError && <div className="error-banner">{startupError}</div>}
      <header className="toolbar">
        <button onClick={() => setShowAddView(true)}>＋</button>
        <h1>Commodity Manager</h1>
        <div className="header-actions">
          <button onClick={() => setIsEditing((value) => !value)}>{isEditing ? '완료' : '편집'}</button>
          <button onClick={() => setShowCalculator(true)}>계산</button>
        </div>
      </header>

      <div className="view-tabs">
        <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>전체 목록</button>
        <button className={viewMode === 'colors' ? 'active' : ''} onClick={() => setViewMode('colors')}>색상 그룹</button>
      </div>

      {viewMode === 'list' && (
        <div className="controls">
          <div className="search-bar-wrap">
            <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="검색" />
            {searchText && <button type="button" onClick={() => setSearchText('')} aria-label="검색 취소">취소</button>}
          </div>
          <select value={selectedFilter ?? ''} onChange={(e) => setSelectedFilter((e.target.value || null) as FilterType | null)}>
            <option value="">필터 없음</option>
            {(Object.keys(filterLabels) as FilterType[])
              .filter((key) => key !== 'color')
              .map((key) => (
                <option key={key} value={key}>{filterLabels[key]}</option>
              ))}
          </select>
          <button onClick={() => setSortOrder((value) => (value === 'asc' ? 'desc' : 'asc'))}>{sortOrder === 'asc' ? '오름차순' : '내림차순'}</button>
        </div>
      )}

      {viewMode === 'list' ? (
        <section className="grid">
          {visibleMaterials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              selectable={isEditing}
              selected={selectedItems.has(material.id)}
              onToggleSelected={toggleSelected}
              onClick={(item) => {
                if (isEditing) return;
                setSelectedMaterialId(item.id);
              }}
            />
          ))}
        </section>
      ) : (
        <ColorGroupsView materials={materials} onSelectColor={(color) => setSelectedColorFilterId(color.id)} />
      )}

      {viewMode === 'list' && visibleMaterials.length === 0 && <p className="empty">저장된 재료가 없습니다.</p>}

      <ScrollToTopOverlay bottomPadding={isEditing ? 86 : 16} />

      {isSearching && (
        <SearchOverlayView
          searchText={searchText}
          onChangeSearchText={setSearchText}
          onClose={() => setIsSearching(false)}
        />
      )}

      {viewMode === 'list' && isEditing && (
        <div className="bottom-bar">
          <button className="danger" disabled={selectedItems.size === 0} onClick={() => void deleteSelected()}>
            선택 삭제 ({selectedItems.size})
          </button>
        </div>
      )}
    </main>
  );
}
