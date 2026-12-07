import type { Habit } from './models';

export const STORAGE_KEY = 'habitos:lista';

function isHabit(value: unknown): value is Habit {
  if (typeof value !== 'object' || value === null) return false;
  const h = value as Record<string, unknown>;
  return (
    typeof h['id'] === 'string' &&
    typeof h['name'] === 'string' &&
    typeof h['icon'] === 'string' &&
    typeof h['color'] === 'string' &&
    typeof h['createdAt'] === 'string' &&
    Array.isArray(h['completions']) &&
    h['completions'].every((d) => typeof d === 'string')
  );
}

export function loadHabits(storage: Storage = localStorage): Habit[] {
  try {
    const data: unknown = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(data) ? data.filter(isHabit) : [];
  } catch {
    return [];
  }
}

export function saveHabits(habits: Habit[], storage: Storage = localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch {
    // Sem localStorage os hábitos ficam só na memória.
  }
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
