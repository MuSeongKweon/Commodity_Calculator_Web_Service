import { createId } from '../utils/createId';

export type MaterialColor = {
  id: string;
  name: string;
  red: number;
  green: number;
  blue: number;
  opacity: number;
};

export type UserColorItem = {
  id: string;
  materialColor: MaterialColor;
};

export function createMaterialColor(
  name: string,
  red: number,
  green: number,
  blue: number,
  opacity = 1
): MaterialColor {
  return { id: createId(), name, red, green, blue, opacity };
}

export function materialColorToCss(color: MaterialColor): string {
  const r = Math.round(color.red * 255);
  const g = Math.round(color.green * 255);
  const b = Math.round(color.blue * 255);
  return `rgba(${r}, ${g}, ${b}, ${color.opacity})`;
}

export function hexToMaterialColor(hex: string, name: string): MaterialColor {
  const normalized = hex.replace('#', '');
  const r = parseInt(normalized.slice(0, 2), 16) / 255;
  const g = parseInt(normalized.slice(2, 4), 16) / 255;
  const b = parseInt(normalized.slice(4, 6), 16) / 255;
  return createMaterialColor(name, r, g, b, 1);
}

export function materialColorToHex(color: MaterialColor): string {
  const toHex = (value: number) => Math.round(Math.max(0, Math.min(1, value)) * 255).toString(16).padStart(2, '0');
  return `#${toHex(color.red)}${toHex(color.green)}${toHex(color.blue)}`;
}
