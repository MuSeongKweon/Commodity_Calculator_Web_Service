import { useMemo, useState } from 'react';
import type { MaterialColor, UserColorItem } from '../models/MaterialColor';
import { hexToMaterialColor, materialColorToCss, materialColorToHex } from '../models/MaterialColor';

type Props = {
  selectedColor: MaterialColor | null;
  userColors: UserColorItem[];
  onSelectColor: (color: MaterialColor | null) => void;
  onSaveColor: (color: MaterialColor) => void;
  onUpdateColor?: (color: MaterialColor) => void;
  onDeleteColor?: (colorId: string) => void;
};

export function ColorPickerSection({
  selectedColor,
  userColors,
  onSelectColor,
  onSaveColor,
  onUpdateColor,
  onDeleteColor,
}: Props) {
  const [customName, setCustomName] = useState('');
  const [customHex, setCustomHex] = useState('#808080');
  const [editingName, setEditingName] = useState('');
  const [editingHex, setEditingHex] = useState('#808080');

  const savedColors = useMemo(() => userColors.map((item) => item.materialColor), [userColors]);
  const userColor = useMemo(
    () => selectedColor ? userColors.find((item) => item.materialColor.id === selectedColor.id)?.materialColor : undefined,
    [selectedColor, userColors]
  );

  const previewColor = hexToMaterialColor(customHex, customName.trim() || '새 색상 미리보기');
  const editPreviewColor = userColor
    ? hexToMaterialColor(editingHex, editingName.trim() || userColor.name)
    : undefined;

  function handleSelectSavedColor(color: MaterialColor) {
    if (selectedColor?.id === color.id) {
      onSelectColor(null);
      setEditingName('');
      setEditingHex('#808080');
      return;
    }

    onSelectColor(color);
    setEditingName(color.name);
    setEditingHex(materialColorToHex(color));
  }

  function saveCustomColor() {
    const name = customName.trim() || 'Custom';
    const color = hexToMaterialColor(customHex, name);
    onSaveColor(color);
    onSelectColor(color);
    setCustomName('');
  }

  function updateSelectedUserColor() {
    if (!userColor || !onUpdateColor) return;
    const next = {
      ...hexToMaterialColor(editingHex, editingName.trim() || userColor.name),
      id: userColor.id,
    };
    onUpdateColor(next);
    onSelectColor(next);
  }

  return (
    <section className="panel">
      <h2>색상 선택</h2>

      {savedColors.length > 0 ? (
        <div className="color-grid">
          {savedColors.map((color) => (
            <button
              key={color.id}
              className={`color-chip ${selectedColor?.id === color.id ? 'selected' : ''}`}
              style={{ background: materialColorToCss(color) }}
              onClick={() => handleSelectSavedColor(color)}
              type="button"
              aria-label={`${color.name} 선택`}
            >
              {color.name}
            </button>
          ))}
        </div>
      ) : (
        <p className="muted small-text">저장된 색상이 없습니다. 아래에서 색상을 추가해 주세요.</p>
      )}

      <div className="inline-form color-create-form">
        <label>
          <span>새 색상 이름</span>
          <input value={customName} onChange={(event) => setCustomName(event.target.value)} placeholder="예: Ivory" />
        </label>
        <label className="palette-button-label">
          <span>색상 선택</span>
          <span className="palette-button">팔레트</span>
          <input type="color" value={customHex} onChange={(event) => setCustomHex(event.target.value)} aria-label="새 색상" />
        </label>
        <button type="button" onClick={saveCustomColor}>저장</button>
      </div>
      <div className="color-preview add-preview" style={{ background: materialColorToCss(previewColor) }}>
        <span>팔레트 선택 미리보기</span>
        <strong>{previewColor.name}</strong>
      </div>

      {userColor && editPreviewColor && (
        <div className="color-edit-box">
          <h3>선택한 저장 색상 수정</h3>
          <label>
            <span>색상 이름</span>
            <input value={editingName} onChange={(event) => setEditingName(event.target.value)} />
          </label>
          <label className="palette-button-label">
            <span>색상 수정</span>
            <span className="palette-button">팔레트</span>
            <input type="color" value={editingHex} onChange={(event) => setEditingHex(event.target.value)} />
          </label>
          <div className="color-preview edit-preview" style={{ background: materialColorToCss(editPreviewColor) }}>
            <span>수정 후 미리보기</span>
            <strong>{editPreviewColor.name}</strong>
          </div>
          <div className="color-edit-actions">
            <button type="button" onClick={updateSelectedUserColor} disabled={!onUpdateColor}>
              색상 수정
            </button>
            <button type="button" className="danger small-danger" onClick={() => onDeleteColor?.(userColor.id)} disabled={!onDeleteColor}>
              색상 삭제
            </button>
          </div>
          <p className="muted small-text">색상 이름을 수정하면 이 색상을 사용 중인 재료와 색상 그룹 이름도 함께 업데이트됩니다.</p>
        </div>
      )}
    </section>
  );
}
