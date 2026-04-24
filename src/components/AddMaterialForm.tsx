import { useMemo, useState } from 'react';
import type { Material, MaterialImage } from '../models/Material';
import { createMaterial } from '../models/Material';
import type { MaterialColor, UserColorItem } from '../models/MaterialColor';
import { createMaterialColor } from '../models/MaterialColor';
import { fileToMaterialImage } from '../utils/imageUtils';
import { isValidPrice, isValidQuantity } from '../utils/validation';
import { ColorPickerSection } from './ColorPickerSection';

type Props = {
  userColors: UserColorItem[];
  initialColor?: MaterialColor;
  onSaveColor: (color: MaterialColor) => void;
  onUpdateColor?: (color: MaterialColor) => void;
  onDeleteColor?: (colorId: string) => void;
  onCreate: (material: Material) => void;
  onCancel: () => void;
};

const defaultInitialColor = createMaterialColor('Custom', 0.5, 0.5, 0.5, 1);

export function AddMaterialForm({ userColors, initialColor, onSaveColor, onUpdateColor, onDeleteColor, onCreate, onCancel }: Props) {
  const [materialName, setMaterialName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [image, setImage] = useState<MaterialImage>();
  const [imagePreview, setImagePreview] = useState<string>();
  const [selectedColor, setSelectedColor] = useState<MaterialColor | null>(initialColor ?? null);

  const priceValid = isValidPrice(price);
  const quantityValid = isValidQuantity(quantity);
  const formValid = useMemo(() => materialName.trim() !== '' && priceValid && quantityValid && selectedColor !== null, [materialName, priceValid, quantityValid, selectedColor]);

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(await fileToMaterialImage(file));
    setImagePreview(URL.createObjectURL(file));
  }

  function submitMaterial() {
    if (!formValid) return;
    const material = createMaterial({
      name: materialName.trim(),
      store: storeName.trim(),
      price,
      quantity,
      note: note.trim(),
      image,
      color: selectedColor ?? defaultInitialColor,
    });
    onCreate(material);
  }

  return (
    <form
      className="form-page"
      onSubmit={(event) => {
        event.preventDefault();
        submitMaterial();
      }}
    >
      <div className="page-header">
        <button type="button" onClick={onCancel}>닫기</button>
        <h1>재료 추가</h1>
        <span className="header-spacer" />
      </div>

      <label className="image-picker">
        {imagePreview ? <img src={imagePreview} alt="선택한 재료" /> : <span>사진 추가</span>}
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
        <input value={materialName} onChange={(e) => setMaterialName(e.target.value)} placeholder="재료 이름" />
      </label>
      <label className="field-label">
        <span>구매처</span>
        <input value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="구매처" />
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

      <div className="bottom-bar">
        <button className="primary-bottom" type="submit" disabled={!formValid}>생성</button>
      </div>
    </form>
  );
}
