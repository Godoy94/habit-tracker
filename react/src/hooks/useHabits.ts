import { useEffect, useState } from 'react'
import { toggleCompletion } from '../lib/habits'
import type { Habit, HabitDraft } from '../lib/models'
import { createId, loadHabits, saveHabits } from '../lib/storage'

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits())

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  function add(draft: HabitDraft, today: string) {
    setHabits((list) => [...list, { ...draft, name: draft.name.trim(), id: createId(), createdAt: today, completions: [] }])
  }

  function update(id: string, draft: HabitDraft) {
    setHabits((list) => list.map((h) => (h.id === id ? { ...h, ...draft, name: draft.name.trim() } : h)))
  }

  function remove(id: string) {
    setHabits((list) => list.filter((h) => h.id !== id))
  }

  function toggle(id: string, date: string) {
    setHabits((list) => list.map((h) => (h.id === id ? toggleCompletion(h, date) : h)))
  }

  return { habits, add, update, remove, toggle }
}
