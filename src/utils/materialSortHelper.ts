import type { Material } from '../models/Material';
import type { FilterType, SortOrder } from '../models/FilterType';

export function sortedMaterials(materials: Material[], selectedFilter: FilterType | null, sortOrder: SortOrder): Material[] {
  if (!selectedFilter) return materials;
  const copy = [...materials];
  const direction = sortOrder === 'asc' ? 1 : -1;

  switch (selectedFilter) {
    case 'alphabetical':
      return copy.sort((a, b) => a.name.localeCompare(b.name, 'ko') * direction);
    case 'quantity':
      return copy.sort((a, b) => ((parseInt(a.quantity) || 0) - (parseInt(b.quantity) || 0)) * direction);
    case 'price':
      return copy.sort((a, b) => ((parseFloat(a.price) || 0) - (parseFloat(b.price) || 0)) * direction);
    case 'color':
      return copy.sort((a, b) => a.color.name.localeCompare(b.color.name, 'ko') * direction);
    case 'time':
      return copy.sort((a, b) => (new Date(a.updatedAt ?? a.createdAt).getTime() - new Date(b.updatedAt ?? b.createdAt).getTime()) * direction);
  }
}

export function isShortage(item: Material, selected: Record<string, number>): boolean {
  return (selected[item.id] ?? 0) > (parseInt(item.quantity) || 0);
}

export function shortageAmount(item: Material, selected: Record<string, number>): number {
  return Math.max(0, (selected[item.id] ?? 0) - (parseInt(item.quantity) || 0));
}
