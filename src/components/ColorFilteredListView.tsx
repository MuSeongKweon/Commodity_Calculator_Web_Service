import { useMemo, useState } from 'react';
import type { Material } from '../models/Material';
import type { MaterialColor, UserColorItem } from '../models/MaterialColor';
import { AddMaterialForm } from './AddMaterialForm';
import { MaterialCard } from './MaterialCard';
import { SearchOverlayView } from './SearchOverlayView';
import { ScrollToTopOverlay } from './ScrollToTopOverlay';

type Props = {
  color: MaterialColor;
  materials: Material[];
  userColors: UserColorItem[];
  onBack: () => void;
  onOpenMaterial: (id: string) => void;
  onCreate: (material: Material) => void;
  onDeleteMany: (ids: Set<string>) => void;
  onSaveColor: (color: MaterialColor) => void;
  onUpdateColor?: (color: MaterialColor) => void;
  onDeleteColor?: (colorId: string) => void;
};

export function ColorFilteredListView({
  color,
  materials,
  userColors,
  onBack,
  onOpenMaterial,
  onCreate,
  onDeleteMany,
  onSaveColor,
  onUpdateColor,
  onDeleteColor,
}: Props) {
  const [showAddView, setShowAddView] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [searchText, setSearchText] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const filteredMaterials = useMemo(() => {
    const colorScoped = materials.filter((item) => item.color.id === color.id);
    return searchText.trim()
      ? colorScoped.filter((item) =>
          [item.name, item.store, item.price, item.quantity, item.note ?? ''].some((value) => value.toLowerCase().includes(searchText.toLowerCase()))
        )
      : colorScoped;
  }, [materials, color.id, searchText]);

  function toggleSelected(id: string) {
    setSelectedItems((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function deleteSelected() {
    onDeleteMany(selectedItems);
    setSelectedItems(new Set());
    setIsEditing(false);
  }

  if (showAddView) {
    return (
      <AddMaterialForm
        userColors={userColors}
        initialColor={color}
        onSaveColor={onSaveColor}
        onUpdateColor={onUpdateColor}
        onDeleteColor={onDeleteColor}
        onCreate={(material) => {
          onCreate(material);
          setShowAddView(false);
        }}
        onCancel={() => setShowAddView(false)}
      />
    );
  }

  return (
    <main className="app">
      <header className="toolbar">
        <button onClick={onBack}>‹ 뒤로</button>
        <h1>{color.name}</h1>
        <div className="header-actions">
          <button onClick={() => setIsSearching(true)}>검색</button>
          <button
            onClick={() => {
              setIsEditing((value) => !value);
              setSelectedItems(new Set());
            }}
          >
            {isEditing ? '완료' : '삭제'}
          </button>
          <button onClick={() => setShowAddView(true)}>＋</button>
        </div>
      </header>

      {searchText && (
        <div className="inline-search-state">
          <span>검색어: {searchText}</span>
          <button type="button" onClick={() => setSearchText('')}>취소</button>
        </div>
      )}

      <section className="grid">
        {filteredMaterials.map((material) => (
          <MaterialCard
            key={material.id}
            material={material}
            selectable={isEditing}
            selected={selectedItems.has(material.id)}
            onToggleSelected={toggleSelected}
            onClick={(item) => {
              if (isEditing) return;
              onOpenMaterial(item.id);
            }}
          />
        ))}
      </section>

      {filteredMaterials.length === 0 && <p className="empty">이 색상에 저장된 재료가 없습니다.</p>}

      <ScrollToTopOverlay bottomPadding={isEditing ? 86 : 16} />

      {isSearching && (
        <SearchOverlayView
          searchText={searchText}
          onChangeSearchText={setSearchText}
          onClose={() => setIsSearching(false)}
        />
      )}

      {isEditing && (
        <div className="bottom-bar">
          <button className="danger" disabled={selectedItems.size === 0} onClick={deleteSelected}>
            선택 삭제 ({selectedItems.size})
          </button>
        </div>
      )}
    </main>
  );
}
