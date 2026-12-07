/** Datas sempre como texto AAAA-MM-DD no horário local, para não sofrer com fuso. */

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, amount: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + amount);
  return toISODate(date);
}

/** Segunda-feira da semana do dia informado. */
export function startOfWeek(iso: string): string {
  const day = parseISODate(iso).getDay(); // 0 = domingo
  return addDays(iso, day === 0 ? -6 : 1 - day);
}

export function weekDays(iso: string): string[] {
  const monday = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function addMonths(monthKey: string, amount: number): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + amount, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** Semanas do mês (segunda a domingo), com null nos dias de fora do mês. */
export function monthGrid(monthKey: string): (string | null)[][] {
  const first = `${monthKey}-01`;
  const days: (string | null)[] = [];
  const offset = (parseISODate(first).getDay() + 6) % 7;
  for (let i = 0; i < offset; i++) days.push(null);
  for (let day = first; day.startsWith(monthKey); day = addDays(day, 1)) days.push(day);
  while (days.length % 7 !== 0) days.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}

export const WEEKDAYS_SHORT = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

export function weekdayShort(iso: string): string {
  return WEEKDAYS_SHORT[(parseISODate(iso).getDay() + 6) % 7];
}

export function formatDayMonth(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}/${month}`;
}

export function formatLong(iso: string): string {
  return parseISODate(iso).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function monthTitle(monthKey: string): string {
  const label = parseISODate(`${monthKey}-01`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
