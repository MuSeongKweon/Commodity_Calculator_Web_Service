import type { MaterialColor } from './MaterialColor';
import { createId } from '../utils/createId';

export type MaterialImage = {
  blob?: Blob;
  mimeType?: string;
  name?: string;
};

export type Material = {
  id: string;
  name: string;
  store: string;
  price: string;
  quantity: string;
  note?: string;
  image?: MaterialImage;
  color: MaterialColor;
  createdAt: string;
  updatedAt?: string;
};

export type NewMaterialInput = Omit<Material, 'id' | 'createdAt' | 'updatedAt'>;

export function createMaterial(input: NewMaterialInput): Material {
  const now = new Date().toISOString();
  return {
    id: createId(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
}
