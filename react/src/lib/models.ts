export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: HabitColor;
  /** Dia em que o hábito foi criado (AAAA-MM-DD). */
  createdAt: string;
  /** Dias em que o hábito foi feito (AAAA-MM-DD), em ordem. */
  completions: string[];
}

export type HabitColor = 'violet' | 'emerald' | 'sky' | 'amber' | 'rose';

export interface HabitDraft {
  name: string;
  icon: string;
  color: HabitColor;
}

export const ICONS = ['💧', '📚', '🏃', '🧘', '🥗', '😴', '💻', '🎸', '🦷', '💊'];

export const COLORS: { id: HabitColor; label: string }[] = [
  { id: 'violet', label: 'Roxo' },
  { id: 'emerald', label: 'Verde' },
  { id: 'sky', label: 'Azul' },
  { id: 'amber', label: 'Amarelo' },
  { id: 'rose', label: 'Rosa' },
];

/** Classes do Tailwind escritas por extenso para o scanner encontrar. */
export const COLOR_CLASSES: Record<HabitColor, { done: string; soft: string; text: string; dot: string }> = {
  violet: { done: 'bg-violet-500 text-white', soft: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
  emerald: { done: 'bg-emerald-500 text-white', soft: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  sky: { done: 'bg-sky-500 text-white', soft: 'bg-sky-50', text: 'text-sky-700', dot: 'bg-sky-500' },
  amber: { done: 'bg-amber-500 text-white', soft: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  rose: { done: 'bg-rose-500 text-white', soft: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
};
