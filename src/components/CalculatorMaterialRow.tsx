import type { Material } from '../models/Material';
import { isShortage, shortageAmount } from '../utils/materialSortHelper';
import { MaterialCard } from './MaterialCard';

type Props = {
  material: Material;
  selectedQuantities: Record<string, number>;
  onIncrease: (material: Material) => void;
  onDecrease: (material: Material) => void;
};

export function CalculatorMaterialRow({ material, selectedQuantities, onIncrease, onDecrease }: Props) {
  const quantity = selectedQuantities[material.id] ?? 0;
  const shortage = isShortage(material, selectedQuantities);

  return (
    <div className="calculator-card-wrap">
      <MaterialCard material={material} />

      <div className="quantity-controls">
        <button disabled={quantity === 0} onClick={() => onDecrease(material)} aria-label="수량 감소">
          −
        </button>
        <strong>{quantity}</strong>
        <button onClick={() => onIncrease(material)} aria-label="수량 증가">
          ＋
        </button>
      </div>

      {shortage && <p className="shortage">재고 부족: {shortageAmount(material, selectedQuantities)}개 부족</p>}
    </div>
  );
}
