import type { Material } from '../models/Material';
import { getAllFromStore, replaceAllInStore, STORES } from './indexedDb';

export async function loadMaterials(): Promise<Material[]> {
  return getAllFromStore<Material>(STORES.materials);
}

export async function saveMaterials(materials: Material[]): Promise<void> {
  await replaceAllInStore<Material>(STORES.materials, materials);
}
