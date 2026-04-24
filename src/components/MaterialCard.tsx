import { useEffect, useState } from 'react';
import type { Material } from '../models/Material';
import { materialColorToCss } from '../models/MaterialColor';
import { imageToObjectUrl } from '../utils/imageUtils';

type Props = {
  material: Material;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelected?: (id: string) => void;
  onClick?: (material: Material) => void;
};

export function MaterialCard({ material, selectable = false, selected = false, onToggleSelected, onClick }: Props) {
  const [imageUrl, setImageUrl] = useState<string>();

  useEffect(() => {
    const url = imageToObjectUrl(material.image);
    setImageUrl(url);
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [material.image]);

  return (
    <article
      className="material-card"
      style={{ background: materialColorToCss(material.color) }}
      onClick={() => onClick?.(material)}
    >
      <div className="image-box">
        {imageUrl ? <img src={imageUrl} alt={material.name} /> : <div className="image-placeholder" />}
      </div>

      <h3>{material.name}</h3>
      <p className="muted">구매처: {material.store}</p>
      <p>가격: {material.price}</p>
      <p>수량: {material.quantity}</p>
      {material.note?.trim() && <p className="muted">비고: {material.note}</p>}

      {selectable && (
        <button
          className={`select-button ${selected ? 'active' : ''}`}
          aria-label={selected ? '선택 해제' : '선택'}
          onClick={(event) => {
            event.stopPropagation();
            onToggleSelected?.(material.id);
          }}
        >
          {selected ? '✓' : '○'}
        </button>
      )}
    </article>
  );
}
