import { Component, computed, input, output } from '@angular/core';
import { addMonths, formatDayMonth, monthGrid, monthTitle, WEEKDAYS_SHORT } from '../core/dates';
import { bestStreak, completionRate, currentStreak, daysLabel, isDone } from '../core/habits';
import { COLOR_CLASSES, Habit } from '../core/models';

@Component({
  selector: 'app-month-view',
  host: { class: 'block' },
  template: `
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <label for="month-habit" class="block text-xs font-medium text-slate-500">Hábito</label>
        <select
          id="month-habit"
          (change)="selectHabit.emit($any($event.target).value)"
          class="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
        >
          @for (h of habits(); track h.id) {
            <option [value]="h.id" [selected]="h.id === habit().id">{{ h.icon }} {{ h.name }}</option>
          }
        </select>
      </div>
      <div class="flex items-center gap-1">
        <button type="button" [class]="navButton" (click)="navigate.emit(shift(-1))" aria-label="Mês anterior">←</button>
        <p class="min-w-36 text-center text-sm font-semibold text-slate-700" data-testid="month-label">{{ title() }}</p>
        <button type="button" [class]="navButton" [disabled]="isCurrentMonth()" (click)="navigate.emit(shift(1))" aria-label="Próximo mês">→</button>
      </div>
    </div>

    <dl class="mt-4 grid grid-cols-3 gap-2 text-center">
      @for (s of stats(); track s.label) {
        <div class="rounded-xl p-2" [class]="colors[habit().color].soft">
          <dt class="text-xs text-slate-500">{{ s.label }}</dt>
          <dd class="font-bold" [class]="colors[habit().color].text">{{ s.value }}</dd>
        </div>
      }
    </dl>

    <table class="mt-4 w-full border-separate border-spacing-1 text-sm" [attr.aria-label]="habit().name + ' em ' + title()">
      <thead>
        <tr>
          @for (d of weekdays; track d) {
            <th scope="col" class="text-xs font-medium uppercase text-slate-500">{{ d }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (week of weeks(); track $index) {
          <tr>
            @for (day of week; track $index) {
              <td class="text-center">
                @if (day) {
                  @let done = isDone(habit(), day);
                  <button
                    type="button"
                    [disabled]="day > today()"
                    [attr.aria-pressed]="done"
                    [attr.aria-label]="habit().name + ' em ' + dayMonth(day)"
                    (click)="toggle.emit({ habit: habit(), date: day })"
                    class="aspect-square w-full max-w-12 rounded-xl text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-30"
                    [class]="(done ? colors[habit().color].done : 'bg-slate-100 text-slate-600 hover:bg-slate-200') + (day === today() ? ' ring-2 ring-emerald-300' : '')"
                  >{{ dayNumber(day) }}</button>
                }
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class MonthView {
  readonly habits = input.required<Habit[]>();
  readonly habit = input.required<Habit>();
  readonly today = input.required<string>();
  readonly month = input.required<string>();
  readonly selectHabit = output<string>();
  readonly navigate = output<string>();
  readonly toggle = output<{ habit: Habit; date: string }>();

  protected readonly weekdays = WEEKDAYS_SHORT;
  protected readonly colors = COLOR_CLASSES;
  protected readonly isDone = isDone;
  protected readonly dayMonth = formatDayMonth;
  protected readonly navButton =
    'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-emerald-500';

  protected readonly weeks = computed(() => monthGrid(this.month()));
  protected readonly title = computed(() => monthTitle(this.month()));
  protected readonly isCurrentMonth = computed(() => this.today().startsWith(this.month()));
  protected readonly stats = computed(() => {
    const habit = this.habit();
    const today = this.today();
    const lastDay = this.weeks().flat().filter((d): d is string => d !== null).at(-1)!;
    const end = lastDay < today ? lastDay : today;
    return [
      { label: 'Sequência atual', value: daysLabel(currentStreak(habit.completions, today)) },
      { label: 'Recorde', value: daysLabel(bestStreak(habit.completions)) },
      { label: 'Feito no mês', value: `${completionRate(habit, `${this.month()}-01`, end)}%` },
    ];
  });

  protected shift(amount: number): string {
    return addMonths(this.month(), amount);
  }

  protected dayNumber(day: string): number {
    return Number(day.slice(8));
  }
}
