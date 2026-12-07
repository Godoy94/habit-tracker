import { useState, type FormEvent } from 'react'
import { COLOR_CLASSES, COLORS, ICONS, type Habit, type HabitDraft } from '../lib/models'

interface Props {
  editing: Habit | null
  validate: (draft: HabitDraft) => string | null
  onSave: (draft: HabitDraft) => void
  onCancel: () => void
}

export function HabitForm({ editing, validate, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState<HabitDraft>(() =>
    editing ? { name: editing.name, icon: editing.icon, color: editing.color } : { name: '', icon: ICONS[0], color: 'emerald' },
  )
  const [error, setError] = useState<string | null>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const problem = validate(draft)
    setError(problem)
    if (problem) return
    onSave(draft)
    if (!editing) setDraft({ ...draft, name: '' })
  }

  return (
    <section aria-labelledby="form-titulo" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 id="form-titulo" className="font-bold text-slate-900">
        {editing ? 'Editar hábito' : 'Novo hábito'}
      </h2>
      <form noValidate onSubmit={submit} className="mt-4 space-y-4">
        <div>
          <label htmlFor="habit-name" className="text-sm font-medium text-slate-700">
            Nome
          </label>
          <input
            id="habit-name"
            value={draft.name}
            onChange={(e) => {
              setDraft({ ...draft, name: e.target.value })
              setError(null)
            }}
            placeholder="Ex.: Beber 2 litros de água"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'habit-name-erro' : undefined}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 aria-[invalid=true]:border-rose-400"
          />
          {error && (
            <p id="habit-name-erro" className="mt-1 text-sm text-rose-600">
              {error}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Ícone</legend>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {ICONS.map((icon) => (
              <label
                key={icon}
                className="grid size-10 cursor-pointer place-items-center rounded-xl border-2 border-transparent text-xl transition hover:bg-slate-100 has-checked:border-emerald-500 has-checked:bg-emerald-50 has-focus-visible:ring-2 has-focus-visible:ring-emerald-400"
              >
                <input
                  type="radio"
                  name="icon"
                  value={icon}
                  checked={draft.icon === icon}
                  onChange={() => setDraft({ ...draft, icon })}
                  className="sr-only"
                />
                {icon}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Cor</legend>
          <div className="mt-1 flex gap-2">
            {COLORS.map((color) => (
              <label
                key={color.id}
                title={color.label}
                className="cursor-pointer rounded-full p-0.5 ring-2 ring-transparent transition has-checked:ring-slate-400 has-focus-visible:ring-slate-600"
              >
                <input
                  type="radio"
                  name="color"
                  value={color.id}
                  checked={draft.color === color.id}
                  onChange={() => setDraft({ ...draft, color: color.id })}
                  className="sr-only"
                  aria-label={color.label}
                />
                <span aria-hidden="true" className={`block size-7 rounded-full ${COLOR_CLASSES[color.id].dot}`} />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            {editing ? 'Salvar alterações' : 'Adicionar hábito'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-300 px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-slate-400"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  )
}
