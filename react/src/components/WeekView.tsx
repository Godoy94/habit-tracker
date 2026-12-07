import { addDays, formatDayMonth, weekDays, weekdayShort } from '../lib/dates'
import { isDone } from '../lib/habits'
import { COLOR_CLASSES, type Habit } from '../lib/models'

interface Props {
  habits: Habit[]
  today: string
  reference: string
  onNavigate: (reference: string) => void
  onToggle: (habit: Habit, date: string) => void
}

const navButton =
  'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-emerald-500'

export function WeekView({ habits, today, reference, onNavigate, onToggle }: Props) {
  const days = weekDays(reference)
  const isCurrentWeek = days.includes(today)

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={navButton} onClick={() => onNavigate(addDays(reference, -7))}>
          ← Semana anterior
        </button>
        <p className="text-sm font-semibold text-slate-700" data-testid="week-label">
          {formatDayMonth(days[0])} a {formatDayMonth(days[6])}
        </p>
        <button type="button" className={navButton} disabled={isCurrentWeek} onClick={() => onNavigate(addDays(reference, 7))}>
          Próxima semana →
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left font-medium text-slate-500">
                Hábito
              </th>
              {days.map((day) => (
                <th
                  key={day}
                  scope="col"
                  className={`w-12 text-center font-medium ${day === today ? 'text-emerald-700' : 'text-slate-500'}`}
                >
                  <span className="block text-xs uppercase">{weekdayShort(day)}</span>
                  <span className="block">{formatDayMonth(day).slice(0, 2)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {habits.map((habit) => (
              <tr key={habit.id}>
                <th scope="row" className="max-w-40 truncate pr-2 text-left font-medium text-slate-800">
                  <span aria-hidden="true">{habit.icon} </span>
                  {habit.name}
                </th>
                {days.map((day) => {
                  const done = isDone(habit, day)
                  return (
                    <td key={day} className="text-center">
                      <button
                        type="button"
                        disabled={day > today}
                        aria-pressed={done}
                        aria-label={`${habit.name} em ${weekdayShort(day)} ${formatDayMonth(day)}`}
                        onClick={() => onToggle(habit, day)}
                        className={`size-10 rounded-xl transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-30 ${
                          done ? COLOR_CLASSES[habit.color].done : 'bg-slate-100 hover:bg-slate-200'
                        } ${day === today ? 'ring-2 ring-emerald-300' : ''}`}
                      >
                        <span aria-hidden="true">{done ? '✓' : ''}</span>
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
