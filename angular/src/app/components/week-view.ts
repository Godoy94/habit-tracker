import { Component, computed, input, output } from '@angular/core';
import { addDays, formatDayMonth, weekDays, weekdayShort } from '../core/dates';
import { isDone } from '../core/habits';
import { COLOR_CLASSES, Habit } from '../core/models';

@Component({
  selector: 'app-week-view',
  host: { class: 'block' },
  template: `
    <div class="flex items-center justify-between gap-2">
      <button type="button" [class]="navButton" (click)="navigate.emit(shift(-7))">← Semana anterior</button>
      <p class="text-sm font-semibold text-slate-700" data-testid="week-label">
        {{ dayMonth(days()[0]) }} a {{ dayMonth(days()[6]) }}
      </p>
      <button type="button" [class]="navButton" [disabled]="isCurrentWeek()" (click)="navigate.emit(shift(7))">
        Próxima semana →
      </button>
    </div>

    <div class="mt-4 overflow-x-auto">
      <table class="w-full min-w-[520px] border-separate border-spacing-1 text-sm">
        <thead>
          <tr>
            <th scope="col" class="text-left font-medium text-slate-500">Hábito</th>
            @for (day of days(); track day) {
              <th scope="col" class="w-12 text-center font-medium" [class]="day === today() ? 'text-emerald-700' : 'text-slate-500'">
                <span class="block text-xs uppercase">{{ weekday(day) }}</span>
                <span class="block">{{ dayMonth(day).slice(0, 2) }}</span>
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (habit of habits(); track habit.id) {
            <tr>
              <th scope="row" class="max-w-40 truncate pr-2 text-left font-medium text-slate-800">
                <span aria-hidden="true">{{ habit.icon }} </span>{{ habit.name }}
              </th>
              @for (day of days(); track day) {
                @let done = isDone(habit, day);
                <td class="text-center">
                  <button
                    type="button"
                    [disabled]="day > today()"
                    [attr.aria-pressed]="done"
                    [attr.aria-label]="habit.name + ' em ' + weekday(day) + ' ' + dayMonth(day)"
                    (click)="toggle.emit({ habit, date: day })"
                    class="size-10 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-30"
                    [class]="(done ? colors[habit.color].done : 'bg-slate-100 hover:bg-slate-200') + (day === today() ? ' ring-2 ring-emerald-300' : '')"
                  >
                    <span aria-hidden="true">{{ done ? '✓' : '' }}</span>
                  </button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class WeekView {
  readonly habits = input.required<Habit[]>();
  readonly today = input.required<string>();
  readonly reference = input.required<string>();
  readonly navigate = output<string>();
  readonly toggle = output<{ habit: Habit; date: string }>();

  protected readonly days = computed(() => weekDays(this.reference()));
  protected readonly isCurrentWeek = computed(() => this.days().includes(this.today()));
  protected readonly colors = COLOR_CLASSES;
  protected readonly isDone = isDone;
  protected readonly weekday = weekdayShort;
  protected readonly dayMonth = formatDayMonth;
  protected readonly navButton =
    'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-emerald-500';

  protected shift(days: number): string {
    return addDays(this.reference(), days);
  }
}
