import { Component, input, output } from '@angular/core';
import { bestStreak, currentStreak, daysLabel, isDone } from '../core/habits';
import { COLOR_CLASSES, Habit } from '../core/models';

@Component({
  selector: 'app-today-list',
  host: { class: 'block' },
  template: `
    @if (habits().length === 0) {
      <p data-testid="empty" class="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500">
        Nenhum hábito ainda. Comece adicionando um ao lado. 🌱
      </p>
    } @else {
      <ul class="space-y-3" aria-label="Hábitos de hoje">
        @for (habit of habits(); track habit.id) {
          @let done = isDone(habit, today());
          @let streak = currentStreak(habit.completions, today());
          <li
            class="flex flex-wrap items-center gap-3 rounded-2xl p-3 ring-1 ring-slate-200 transition"
            [class]="done ? colors[habit.color].soft : 'bg-white'"
          >
            <button
              type="button"
              (click)="toggle.emit(habit)"
              [attr.aria-pressed]="done"
              [attr.aria-label]="habit.name + ': ' + (done ? 'feito hoje' : 'marcar como feito hoje')"
              class="grid size-12 shrink-0 place-items-center rounded-2xl text-2xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
              [class]="done ? colors[habit.color].done : 'bg-slate-100 hover:bg-slate-200'"
            >
              <span aria-hidden="true">{{ done ? '✓' : habit.icon }}</span>
            </button>
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold text-slate-900"><span aria-hidden="true">{{ habit.icon }} </span>{{ habit.name }}</p>
              <p class="text-sm text-slate-500" [attr.data-testid]="'streak-' + habit.id">
                <span aria-hidden="true">🔥 </span>{{ daysLabel(streak) }} seguidos · Recorde: {{ bestStreak(habit.completions) }}
              </p>
            </div>
            <div class="flex gap-1">
              <button
                type="button"
                (click)="edit.emit(habit)"
                [attr.aria-label]="'Editar ' + habit.name"
                class="rounded-lg px-2 py-1 text-sm text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-500"
              >Editar</button>
              <button
                type="button"
                (click)="remove.emit(habit)"
                [attr.aria-label]="'Excluir ' + habit.name"
                class="rounded-lg px-2 py-1 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
              >Excluir</button>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class TodayList {
  readonly habits = input.required<Habit[]>();
  readonly today = input.required<string>();
  readonly toggle = output<Habit>();
  readonly edit = output<Habit>();
  readonly remove = output<Habit>();

  protected readonly colors = COLOR_CLASSES;
  protected readonly isDone = isDone;
  protected readonly currentStreak = currentStreak;
  protected readonly bestStreak = bestStreak;
  protected readonly daysLabel = daysLabel;
}
