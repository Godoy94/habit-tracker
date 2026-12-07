import { Injectable, signal } from '@angular/core';
import { toggleCompletion } from './core/habits';
import { Habit, HabitDraft } from './core/models';
import { createId, loadHabits, saveHabits } from './core/storage';

@Injectable({ providedIn: 'root' })
export class HabitStore {
  private readonly list = signal<Habit[]>(loadHabits());
  readonly habits = this.list.asReadonly();

  add(draft: HabitDraft, today: string): void {
    this.commit([...this.list(), { ...draft, name: draft.name.trim(), id: createId(), createdAt: today, completions: [] }]);
  }

  update(id: string, draft: HabitDraft): void {
    this.commit(this.list().map((h) => (h.id === id ? { ...h, ...draft, name: draft.name.trim() } : h)));
  }

  remove(id: string): void {
    this.commit(this.list().filter((h) => h.id !== id));
  }

  toggle(id: string, date: string): void {
    this.commit(this.list().map((h) => (h.id === id ? toggleCompletion(h, date) : h)));
  }

  private commit(next: Habit[]): void {
    this.list.set(next);
    saveHabits(next);
  }
}
