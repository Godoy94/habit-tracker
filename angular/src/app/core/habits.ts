import { addDays } from './dates';
import type { Habit, HabitDraft } from './models';

export function isDone(habit: Habit, date: string): boolean {
  return habit.completions.includes(date);
}

/** Marca ou desmarca o dia. Devolve um hábito novo (não altera o original). */
export function toggleCompletion(habit: Habit, date: string): Habit {
  const completions = isDone(habit, date)
    ? habit.completions.filter((d) => d !== date)
    : [...habit.completions, date].sort();
  return { ...habit, completions };
}

/**
 * Sequência atual. Se hoje ainda não foi marcado, a sequência que vem até ontem continua valendo,
 * afinal o dia ainda não acabou.
 */
export function currentStreak(completions: string[], today: string): number {
  const done = new Set(completions);
  let day = done.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (done.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function bestStreak(completions: string[]): number {
  const days = [...new Set(completions)].sort();
  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of days) {
    run = previous !== null && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

/** Percentual de dias feitos entre `from` e `to` (inclusive), sem contar dias antes da criação. */
export function completionRate(habit: Habit, from: string, to: string): number {
  const start = habit.createdAt > from ? habit.createdAt : from;
  if (start > to) return 0;
  let total = 0;
  let done = 0;
  for (let day = start; day <= to; day = addDays(day, 1)) {
    total++;
    if (habit.completions.includes(day)) done++;
  }
  return Math.round((done / total) * 100);
}

export function validateHabit(draft: HabitDraft, habits: Habit[], editingId: string | null = null): string | null {
  const name = draft.name.trim();
  if (!name) return 'Dê um nome para o hábito.';
  if (name.length > 40) return 'Use no máximo 40 caracteres.';
  const duplicate = habits.some(
    (h) => h.id !== editingId && h.name.trim().toLocaleLowerCase('pt-BR') === name.toLocaleLowerCase('pt-BR'),
  );
  if (duplicate) return 'Você já tem um hábito com esse nome.';
  return null;
}

export function doneToday(habits: Habit[], today: string): number {
  return habits.filter((h) => isDone(h, today)).length;
}

export function daysLabel(count: number): string {
  return `${count} ${count === 1 ? 'dia' : 'dias'}`;
}
