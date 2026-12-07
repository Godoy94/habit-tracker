import {
  addDays,
  addMonths,
  formatDayMonth,
  formatLong,
  monthGrid,
  monthTitle,
  startOfWeek,
  toISODate,
  weekDays,
  weekdayShort,
} from './dates';

describe('datas', () => {
  it('usa a data local', () => {
    expect(toISODate(new Date(2026, 11, 7, 23, 59))).toBe('2026-12-07');
  });

  it('soma dias atravessando mês, ano e ano bissexto', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
    expect(addDays('2026-12-07', -7)).toBe('2026-11-30');
  });

  it('começa a semana na segunda-feira', () => {
    expect(startOfWeek('2026-12-07')).toBe('2026-12-07'); // segunda
    expect(startOfWeek('2026-12-13')).toBe('2026-12-07'); // domingo
    expect(startOfWeek('2026-12-10')).toBe('2026-12-07');
  });

  it('lista os 7 dias da semana', () => {
    const days = weekDays('2026-12-10');
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-12-07');
    expect(days[6]).toBe('2026-12-13');
    expect(days.map(weekdayShort)).toEqual(['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom']);
  });

  it('monta a grade do mês com os espaços vazios', () => {
    const grid = monthGrid('2026-12'); // 1º de dezembro de 2026 é uma terça
    expect(grid[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(grid.every((week) => week.length === 7)).toBe(true);
    expect(monthGrid('2027-02').flat().filter(Boolean)).toHaveLength(28);
  });

  it('navega entre meses', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('formata em português', () => {
    expect(formatDayMonth('2026-12-07')).toBe('07/12');
    expect(formatLong('2026-12-07')).toBe('segunda-feira, 7 de dezembro');
    expect(monthTitle('2026-12')).toBe('Dezembro de 2026');
  });
});
