export type FilterType = 'alphabetical' | 'color' | 'time' | 'quantity' | 'price';
export type SortOrder = 'asc' | 'desc';

export const filterLabels: Record<FilterType, string> = {
  alphabetical: '가나다',
  color: '색상',
  time: '시간순',
  quantity: '재고',
  price: '단가',
};
