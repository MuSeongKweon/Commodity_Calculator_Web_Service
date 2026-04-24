import { useEffect, useMemo, useState } from 'react';
import type { Material, MaterialImage } from '../models/Material';
import type { MaterialColor, UserColorItem } from '../models/MaterialColor';
import { materialColorToCss } from '../models/MaterialColor';
import { fileToMaterialImage, imageToObjectUrl } from '../utils/imageUtils';
import { isValidPrice, isValidQuantity } from '../utils/validation';
import { ColorPickerSection } from './ColorPickerSection';

type Props = {
  material: Material;
  userColors: UserColorItem[];
  onSaveColor: (color: MaterialColor) => void;
  onUpdateColor?: (color: MaterialColor) => void;
  onDeleteColor?: (colorId: string) => void;
  onUpdate: (material: Material) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
};

export function MaterialDetailView({ material, userColors, onSaveColor, onUpdateColor, onDeleteColor, onUpdate, onClose }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(material.name);
  const [store, setStore] = useState(material.store);
  const [price, setPrice] = useState(material.price);
  const [quantity, setQuantity] = useState(material.quantity);
  const [note, setNote] = useState(material.note ?? '');
  const [image, setImage] = useState<MaterialImage | undefined>(material.image);
  const [imagePreview, setImagePreview] = useState<string | undefined>();
  const [selectedColor, setSelectedColor] = useState<MaterialColor | null>(material.color);
  const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);

  useEffect(() => {
    const url = imageToObjectUrl(image);
    setImagePreview(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [image]);

  const priceValid = isValidPrice(price);
  const quantityValid = isValidQuantity(quantity);
  const formValid = useMemo(
    () => name.trim() !== '' && priceValid && quantityValid && selectedColor !== null,
    [name, priceValid, quantityValid, selectedColor]
  );

  async function handleFile(file?: File | null) {
    if (!file) return;
    setImage(await fileToMaterialImage(file));
  }

  function resetEdits() {
    setName(material.name);
    setStore(material.store);
    setPrice(material.price);
    setQuantity(material.quantity);
    setNote(material.note ?? '');
    setImage(material.image);
    setSelectedColor(material.color);
    setIsEditing(false);
  }

  function saveEdits() {
    if (!formValid) return;
    onUpdate({
      ...material,
      name: name.trim(),
      store: store.trim(),
      price,
      quantity,
      note: note.trim(),
      image,
      color: selectedColor ?? material.color,
      updatedAt: new Date().toISOString(),
    });
    setIsEditing(false);
  }

  return (
    <section className="detail-page">
      <div className="page-header">
        <button type="button" onClick={isEditing ? resetEdits : onClose}>닫기</button>
        <h1>재료 상세</h1>
        {isEditing ? (
          <span className="header-spacer" />
        ) : (
          <button type="button" onClick={() => setIsEditing(true)}>수정</button>
        )}
      </div>

      <div className="detail-card" style={{ background: materialColorToCss(selectedColor ?? material.color) }}>
        <div className="detail-image-box">
          {imagePreview ? (
            <button
              type="button"
              className="detail-image-button"
              onClick={() => setIsImageViewerOpen(true)}
              aria-label="이미지 전체 보기"
            >
              <img src={imagePreview} alt={name || material.name} />
            </button>
          ) : (
            <div className="image-placeholder" />
          )}
        </div>

        {isEditing ? (
          <div className="detail-form">
            <label className="image-capture compact">
              이미지 변경
              <input type="file" accept="image/*" onChange={(event) => void handleFile(event.target.files?.[0])} />
            </label>

            <ColorPickerSection
              selectedColor={selectedColor}
              userColors={userColors}
              onSelectColor={setSelectedColor}
              onSaveColor={onSaveColor}
              onUpdateColor={onUpdateColor}
              onDeleteColor={onDeleteColor}
            />

            <label className="field-label">
              <span>재료 이름</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="재료 이름" />
            </label>
            <label className="field-label">
              <span>구매처</span>
              <input value={store} onChange={(e) => setStore(e.target.value)} placeholder="구매처" />
            </label>
            <label className="field-label">
              <span>가격</span>
              <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="가격" inputMode="decimal" />
            </label>
            {!priceValid && price !== '' && <p className="error">숫자만 입력하고 선행 0은 금지됩니다. 0, 0.5는 허용됩니다.</p>}
            <label className="field-label">
              <span>수량</span>
              <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="수량" inputMode="numeric" />
            </label>
            {!quantityValid && quantity !== '' && <p className="error">정수만 입력하고 선행 0은 금지됩니다.</p>}
            <label className="field-label">
              <span>비고</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="특이사항을 입력하세요. 필수 항목은 아닙니다."
                rows={4}
              />
            </label>
          </div>
        ) : (
          <div className="detail-info">
            <h2>{material.name}</h2>
            <p>구매처: {material.store || '-'}</p>
            <p>가격: {material.price}</p>
            <p>수량: {material.quantity}</p>
            <p>색상: {material.color.name}</p>
            <p>비고: {material.note?.trim() || '-'}</p>
            <p className="muted">생성: {new Date(material.createdAt).toLocaleString()}</p>
            {material.updatedAt && <p className="muted">수정: {new Date(material.updatedAt).toLocaleString()}</p>}
          </div>
        )}
      </div>

      {isEditing && (
        <div className="bottom-bar detail-bottom-actions">
          <button className="primary-bottom" type="button" disabled={!formValid} onClick={saveEdits}>저장</button>
        </div>
      )}

      {isImageViewerOpen && imagePreview && (
        <div className="image-viewer-overlay" role="dialog" aria-modal="true" aria-label="이미지 전체 보기">
          <button type="button" className="image-viewer-close" onClick={() => setIsImageViewerOpen(false)}>닫기</button>
          <button type="button" className="image-viewer-backdrop" onClick={() => setIsImageViewerOpen(false)} aria-label="이미지 전체 보기 닫기" />
          <img className="image-viewer-image" src={imagePreview} alt={name || material.name} />
        </div>
      )}
    </section>
  );
}
