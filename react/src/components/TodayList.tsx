import { bestStreak, currentStreak, daysLabel, isDone } from '../lib/habits'
import { COLOR_CLASSES, type Habit } from '../lib/models'

interface Props {
  habits: Habit[]
  today: string
  onToggle: (habit: Habit) => void
  onEdit: (habit: Habit) => void
  onDelete: (habit: Habit) => void
}

export function TodayList({ habits, today, onToggle, onEdit, onDelete }: Props) {
  if (habits.length === 0) {
    return (
      <p data-testid="empty" className="rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-slate-500">
        Nenhum hábito ainda. Comece adicionando um ao lado. 🌱
      </p>
    )
  }

  return (
    <ul className="space-y-3" aria-label="Hábitos de hoje">
      {habits.map((habit) => {
        const done = isDone(habit, today)
        const colors = COLOR_CLASSES[habit.color]
        const streak = currentStreak(habit.completions, today)
        return (
          <li key={habit.id} className={`flex flex-wrap items-center gap-3 rounded-2xl p-3 ring-1 ring-slate-200 transition ${done ? colors.soft : 'bg-white'}`}>
            <button
              type="button"
              onClick={() => onToggle(habit)}
              aria-pressed={done}
              aria-label={`${habit.name}: ${done ? 'feito hoje' : 'marcar como feito hoje'}`}
              className={`grid size-12 shrink-0 place-items-center rounded-2xl text-2xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 ${
                done ? colors.done : 'bg-slate-100 hover:bg-slate-200'
              }`}
            >
              <span aria-hidden="true">{done ? '✓' : habit.icon}</span>
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-900">
                <span aria-hidden="true">{habit.icon} </span>
                {habit.name}
              </p>
              <p className="text-sm text-slate-500" data-testid={`streak-${habit.id}`}>
                <span aria-hidden="true">🔥 </span>
                {daysLabel(streak)} seguidos · Recorde: {bestStreak(habit.completions)}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => onEdit(habit)}
                aria-label={`Editar ${habit.name}`}
                className="rounded-lg px-2 py-1 text-sm text-slate-600 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-500"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => onDelete(habit)}
                aria-label={`Excluir ${habit.name}`}
                className="rounded-lg px-2 py-1 text-sm text-rose-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-500"
              >
                Excluir
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
