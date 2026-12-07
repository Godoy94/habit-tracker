import { useState } from 'react'
import { HabitForm } from './components/HabitForm'
import { MonthView } from './components/MonthView'
import { TodayList } from './components/TodayList'
import { WeekView } from './components/WeekView'
import { useHabits } from './hooks/useHabits'
import { formatLong, todayISO } from './lib/dates'
import { doneToday, validateHabit } from './lib/habits'
import type { Habit, HabitDraft } from './lib/models'

type View = 'week' | 'month'

export default function App() {
  const [today] = useState(todayISO)
  const { habits, add, update, remove, toggle } = useHabits()
  const [editing, setEditing] = useState<Habit | null>(null)
  const [view, setView] = useState<View>('week')
  const [weekRef, setWeekRef] = useState(today)
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const done = doneToday(habits, today)
  const progress = habits.length === 0 ? 0 : Math.round((done / habits.length) * 100)
  const selected = habits.find((h) => h.id === selectedId) ?? habits[0]

  function save(draft: HabitDraft) {
    if (editing) {
      update(editing.id, draft)
      setEditing(null)
      setMessage('Hábito atualizado.')
    } else {
      add(draft, today)
      setMessage(`"${draft.name.trim()}" adicionado.`)
    }
  }

  function handleDelete(habit: Habit) {
    if (!window.confirm(`Excluir o hábito "${habit.name}"? O histórico dele também será apagado.`)) return
    remove(habit.id)
    if (editing?.id === habit.id) setEditing(null)
    setMessage(`"${habit.name}" excluído.`)
  }

  const tabClass =
    'rounded-lg px-4 py-1.5 text-sm font-medium text-slate-600 transition aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm focus-visible:outline-2 focus-visible:outline-emerald-500'

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-4 py-8">
          <div>
            <p className="text-sm text-emerald-300 first-letter:uppercase">{formatLong(today)}</p>
            <h1 className="text-3xl font-black tracking-tight">Meus hábitos</h1>
            <p className="mt-1 text-slate-300">Um dia de cada vez. Marque o que fez e acompanhe as sequências.</p>
          </div>
          <div className="min-w-56">
            <p className="text-sm text-slate-300" data-testid="today-summary">
              {habits.length === 0 ? 'Nenhum hábito cadastrado' : `${done} de ${habits.length} feitos hoje`}
            </p>
            <div
              className="mt-2 h-3 overflow-hidden rounded-full bg-slate-700"
              role="progressbar"
              aria-label="Progresso de hoje"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </header>

      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[340px_1fr]">
        <HabitForm
          key={editing?.id ?? 'novo'}
          editing={editing}
          validate={(draft) => validateHabit(draft, habits, editing?.id ?? null)}
          onSave={save}
          onCancel={() => setEditing(null)}
        />

        <div className="space-y-6">
          <section aria-labelledby="hoje-titulo" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 id="hoje-titulo" className="mb-4 font-bold text-slate-900">
              Hoje
            </h2>
            <TodayList
              habits={habits}
              today={today}
              onToggle={(habit) => toggle(habit.id, today)}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          </section>

          {habits.length > 0 && selected && (
            <section aria-labelledby="historico-titulo" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 id="historico-titulo" className="font-bold text-slate-900">
                  Histórico
                </h2>
                <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Modo de visualização">
                  <button type="button" aria-pressed={view === 'week'} onClick={() => setView('week')} className={tabClass}>
                    Semana
                  </button>
                  <button type="button" aria-pressed={view === 'month'} onClick={() => setView('month')} className={tabClass}>
                    Mês
                  </button>
                </div>
              </div>
              {view === 'week' ? (
                <WeekView
                  habits={habits}
                  today={today}
                  reference={weekRef}
                  onNavigate={setWeekRef}
                  onToggle={(habit, date) => toggle(habit.id, date)}
                />
              ) : (
                <MonthView
                  habits={habits}
                  habit={selected}
                  today={today}
                  month={month}
                  onSelectHabit={setSelectedId}
                  onNavigate={setMonth}
                  onToggle={(habit, date) => toggle(habit.id, date)}
                />
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
