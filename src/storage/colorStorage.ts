import type { UserColorItem } from '../models/MaterialColor';
import { clearStore, getAllFromStore, replaceAllInStore, STORES } from './indexedDb';

export async function loadUserColors(): Promise<UserColorItem[]> {
  return getAllFromStore<UserColorItem>(STORES.userColors);
}

export async function saveUserColors(items: UserColorItem[]): Promise<void> {
  await replaceAllInStore<UserColorItem>(STORES.userColors, items);
}

export async function clearUserColors(): Promise<void> {
  await clearStore(STORES.userColors);
}
