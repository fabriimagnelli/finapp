import type { CategoryKind } from './types';

export interface DefaultCategoryTemplate {
  name: string;
  kind: CategoryKind;
  color: string;
  icon: string;
}

export const DEFAULT_CATEGORIES: DefaultCategoryTemplate[] = [
  { name: 'Supermercado', kind: 'expense', color: '#0E4D34', icon: 'cart' },
  { name: 'Servicios del hogar', kind: 'expense', color: '#C8322B', icon: 'bolt' },
  { name: 'Transporte', kind: 'expense', color: '#0D6B43', icon: 'car' },
  { name: 'Tecnología y equipo', kind: 'expense', color: '#9A6E00', icon: 'laptop' },
  { name: 'Hogar', kind: 'expense', color: '#3C5647', icon: 'home' },
  { name: 'Salidas y comida', kind: 'expense', color: '#B92B25', icon: 'utensils' },
  { name: 'Salud', kind: 'expense', color: '#173526', icon: 'heart' },
  { name: 'Sueldo', kind: 'income', color: '#0D6B43', icon: 'cash' },
  { name: 'Honorarios y extras', kind: 'income', color: '#9A6E00', icon: 'sparkles' },
];

export const DEFAULT_TAGS = [
  { name: 'casa', color: '#E9B62A' },
  { name: 'semanal', color: '#0E4D34' },
  { name: 'servicios', color: '#C8322B' },
  { name: 'cuotas', color: '#9A6E00' },
];
