import { Component, computed, inject, signal } from '@angular/core';
import { HabitForm } from './components/habit-form';
import { MonthView } from './components/month-view';
import { TodayList } from './components/today-list';
import { WeekView } from './components/week-view';
import { formatLong, todayISO } from './core/dates';
import { doneToday, validateHabit } from './core/habits';
import { Habit, HabitDraft } from './core/models';
import { HabitStore } from './habit-store';

type View = 'week' | 'month';

@Component({
  selector: 'app-root',
  imports: [HabitForm, TodayList, WeekView, MonthView],
  templateUrl: './app.html',
})
export class App {
  private readonly store = inject(HabitStore);

  protected readonly today = todayISO();
  protected readonly todayLabel = formatLong(this.today);
  protected readonly habits = this.store.habits;
  protected readonly editing = signal<Habit | null>(null);
  protected readonly view = signal<View>('week');
  protected readonly weekRef = signal(this.today);
  protected readonly month = signal(this.today.slice(0, 7));
  protected readonly selectedId = signal<string | null>(null);
  protected readonly message = signal('');

  protected readonly done = computed(() => doneToday(this.habits(), this.today));
  protected readonly progress = computed(() =>
    this.habits().length === 0 ? 0 : Math.round((this.done() / this.habits().length) * 100),
  );
  protected readonly selected = computed(
    () => this.habits().find((h) => h.id === this.selectedId()) ?? this.habits()[0] ?? null,
  );

  protected readonly validate = (draft: HabitDraft) =>
    validateHabit(draft, this.habits(), this.editing()?.id ?? null);

  protected save(draft: HabitDraft): void {
    const editing = this.editing();
    if (editing) {
      this.store.update(editing.id, draft);
      this.editing.set(null);
      this.message.set('Hábito atualizado.');
    } else {
      this.store.add(draft, this.today);
      this.message.set(`"${draft.name.trim()}" adicionado.`);
    }
  }

  protected toggle(habit: Habit, date: string): void {
    this.store.toggle(habit.id, date);
  }

  protected remove(habit: Habit): void {
    if (!window.confirm(`Excluir o hábito "${habit.name}"? O histórico dele também será apagado.`)) return;
    this.store.remove(habit.id);
    if (this.editing()?.id === habit.id) this.editing.set(null);
    this.message.set(`"${habit.name}" excluído.`);
  }
}
