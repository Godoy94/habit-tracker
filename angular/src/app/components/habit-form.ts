import { Component, input, linkedSignal, output, signal } from '@angular/core';
import { COLOR_CLASSES, COLORS, Habit, HabitColor, HabitDraft, ICONS } from '../core/models';

@Component({
  selector: 'app-habit-form',
  host: { class: 'block' },
  template: `
    <section aria-labelledby="form-titulo" class="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="form-titulo" class="font-bold text-slate-900">{{ editing() ? 'Editar hábito' : 'Novo hábito' }}</h2>
      <form novalidate (submit)="submit($event)" class="mt-4 space-y-4">
        <div>
          <label for="habit-name" class="text-sm font-medium text-slate-700">Nome</label>
          <input
            id="habit-name"
            [value]="draft().name"
            (input)="onName($event)"
            placeholder="Ex.: Beber 2 litros de água"
            [attr.aria-invalid]="error() ? true : null"
            [attr.aria-describedby]="error() ? 'habit-name-erro' : null"
            class="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 aria-[invalid=true]:border-rose-400"
          />
          @if (error(); as message) {
            <p id="habit-name-erro" class="mt-1 text-sm text-rose-600">{{ message }}</p>
          }
        </div>

        <fieldset>
          <legend class="text-sm font-medium text-slate-700">Ícone</legend>
          <div class="mt-1 flex flex-wrap gap-1.5">
            @for (icon of icons; track icon) {
              <label
                class="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-transparent text-xl transition hover:bg-slate-100 has-checked:border-emerald-500 has-checked:bg-emerald-50 has-focus-visible:ring-2 has-focus-visible:ring-emerald-400"
              >
                <input
                  type="radio"
                  name="icon"
                  [value]="icon"
                  [checked]="draft().icon === icon"
                  (change)="setIcon(icon)"
                  class="sr-only"
                />
                {{ icon }}
              </label>
            }
          </div>
        </fieldset>

        <fieldset>
          <legend class="text-sm font-medium text-slate-700">Cor</legend>
          <div class="mt-1 flex gap-2">
            @for (color of colors; track color.id) {
              <label
                [title]="color.label"
                class="cursor-pointer rounded-full p-0.5 ring-2 ring-transparent transition has-checked:ring-slate-400 has-focus-visible:ring-slate-600"
              >
                <input
                  type="radio"
                  name="color"
                  [value]="color.id"
                  [checked]="draft().color === color.id"
                  (change)="setColor(color.id)"
                  class="sr-only"
                  [attr.aria-label]="color.label"
                />
                <span aria-hidden="true" class="block size-7 rounded-full" [class]="colorClasses[color.id].dot"></span>
              </label>
            }
          </div>
        </fieldset>

        <div class="flex gap-2">
          <button
            type="submit"
            class="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >{{ editing() ? 'Salvar alterações' : 'Adicionar hábito' }}</button>
          @if (editing()) {
            <button
              type="button"
              (click)="cancelled.emit()"
              class="rounded-xl border border-slate-300 px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-slate-400"
            >Cancelar</button>
          }
        </div>
      </form>
    </section>
  `,
})
export class HabitForm {
  readonly editing = input<Habit | null>(null);
  readonly validate = input.required<(draft: HabitDraft) => string | null>();
  readonly saved = output<HabitDraft>();
  readonly cancelled = output<void>();

  protected readonly icons = ICONS;
  protected readonly colors = COLORS;
  protected readonly colorClasses = COLOR_CLASSES;
  protected readonly draft = linkedSignal<HabitDraft>(() => {
    const editing = this.editing();
    return editing
      ? { name: editing.name, icon: editing.icon, color: editing.color }
      : { name: '', icon: ICONS[0], color: 'emerald' };
  });
  protected readonly error = signal<string | null>(null);

  protected onName(event: Event): void {
    this.draft.update((d) => ({ ...d, name: (event.target as HTMLInputElement).value }));
    this.error.set(null);
  }

  protected setIcon(icon: string): void {
    this.draft.update((d) => ({ ...d, icon }));
  }

  protected setColor(color: HabitColor): void {
    this.draft.update((d) => ({ ...d, color }));
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const draft = this.draft();
    const problem = this.validate()(draft);
    this.error.set(problem);
    if (problem) return;
    this.saved.emit(draft);
    if (!this.editing()) this.draft.set({ ...draft, name: '' });
  }
}
