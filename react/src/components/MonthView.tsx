import { addMonths, formatDayMonth, monthGrid, monthTitle, WEEKDAYS_SHORT } from '../lib/dates'
import { bestStreak, completionRate, currentStreak, daysLabel, isDone } from '../lib/habits'
import { COLOR_CLASSES, type Habit } from '../lib/models'

interface Props {
  habits: Habit[]
  habit: Habit
  today: string
  month: string
  onSelectHabit: (id: string) => void
  onNavigate: (month: string) => void
  onToggle: (habit: Habit, date: string) => void
}

const navButton =
  'rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-emerald-500'

export function MonthView({ habits, habit, today, month, onSelectHabit, onNavigate, onToggle }: Props) {
  const weeks = monthGrid(month)
  const lastDay = weeks.flat().filter((d): d is string => d !== null).at(-1)!
  const end = lastDay < today ? lastDay : today
  const isCurrentMonth = today.startsWith(month)

  const stats = [
    { label: 'Sequência atual', value: daysLabel(currentStreak(habit.completions, today)) },
    { label: 'Recorde', value: daysLabel(bestStreak(habit.completions)) },
    { label: 'Feito no mês', value: `${completionRate(habit, `${month}-01`, end)}%` },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <label htmlFor="month-habit" className="block text-xs font-medium text-slate-500">
            Hábito
          </label>
          <select
            id="month-habit"
            value={habit.id}
            onChange={(e) => onSelectHabit(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          >
            {habits.map((h) => (
              <option key={h.id} value={h.id}>
                {h.icon} {h.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" className={navButton} onClick={() => onNavigate(addMonths(month, -1))} aria-label="Mês anterior">
            ←
          </button>
          <p className="min-w-36 text-center text-sm font-semibold text-slate-700" data-testid="month-label">
            {monthTitle(month)}
          </p>
          <button
            type="button"
            className={navButton}
            disabled={isCurrentMonth}
            onClick={() => onNavigate(addMonths(month, 1))}
            aria-label="Próximo mês"
          >
            →
          </button>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-xl p-2 ${COLOR_CLASSES[habit.color].soft}`}>
            <dt className="text-xs text-slate-500">{s.label}</dt>
            <dd className={`font-bold ${COLOR_CLASSES[habit.color].text}`}>{s.value}</dd>
          </div>
        ))}
      </dl>

      <table className="mt-4 w-full border-separate border-spacing-1 text-sm" aria-label={`${habit.name} em ${monthTitle(month)}`}>
        <thead>
          <tr>
            {WEEKDAYS_SHORT.map((d) => (
              <th key={d} scope="col" className="text-xs font-medium uppercase text-slate-500">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, i) => (
            <tr key={i}>
              {week.map((day, j) => (
                <td key={day ?? `vazio-${j}`} className="text-center">
                  {day && (
                    <button
                      type="button"
                      disabled={day > today}
                      aria-pressed={isDone(habit, day)}
                      aria-label={`${habit.name} em ${formatDayMonth(day)}`}
                      onClick={() => onToggle(habit, day)}
                      className={`aspect-square w-full max-w-12 rounded-xl text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-30 ${
                        isDone(habit, day) ? COLOR_CLASSES[habit.color].done : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      } ${day === today ? 'ring-2 ring-emerald-300' : ''}`}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
