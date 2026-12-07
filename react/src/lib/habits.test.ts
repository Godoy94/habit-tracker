import {
  bestStreak,
  completionRate,
  currentStreak,
  daysLabel,
  doneToday,
  isDone,
  toggleCompletion,
  validateHabit,
} from './habits';
import type { Habit } from './models';
import { loadHabits, saveHabits, STORAGE_KEY } from './storage';

const habit = (partial: Partial<Habit> = {}): Habit => ({
  id: '1',
  name: 'Beber água',
  icon: '💧',
  color: 'sky',
  createdAt: '2026-12-01',
  completions: [],
  ...partial,
});

describe('toggleCompletion', () => {
  it('marca e desmarca o dia sem alterar o original', () => {
    const original = habit({ completions: ['2026-12-05'] });
    const marked = toggleCompletion(original, '2026-12-03');
    expect(marked.completions).toEqual(['2026-12-03', '2026-12-05']);
    expect(original.completions).toEqual(['2026-12-05']);
    expect(isDone(marked, '2026-12-03')).toBe(true);
    expect(toggleCompletion(marked, '2026-12-03').completions).toEqual(['2026-12-05']);
  });
});

describe('currentStreak', () => {
  const today = '2026-12-07';

  it('conta os dias seguidos até hoje', () => {
    expect(currentStreak(['2026-12-05', '2026-12-06', '2026-12-07'], today)).toBe(3);
  });

  it('mantém a sequência se hoje ainda não foi marcado', () => {
    expect(currentStreak(['2026-12-05', '2026-12-06'], today)).toBe(2);
  });

  it('zera quando pulou ontem', () => {
    expect(currentStreak(['2026-12-04', '2026-12-05'], today)).toBe(0);
  });

  it('atravessa a virada de mês', () => {
    expect(currentStreak(['2026-11-29', '2026-11-30', '2026-12-01'], '2026-12-01')).toBe(3);
  });

  it('retorna 0 sem nenhum registro', () => {
    expect(currentStreak([], today)).toBe(0);
  });
});

describe('bestStreak', () => {
  it('acha a maior sequência mesmo fora de ordem e com repetidos', () => {
    expect(bestStreak(['2026-12-07', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-06', '2026-12-02'])).toBe(3);
  });

  it('conta a sequência que atravessa o ano', () => {
    expect(bestStreak(['2026-12-30', '2026-12-31', '2027-01-01'])).toBe(3);
  });

  it('retorna 0 sem registros', () => {
    expect(bestStreak([])).toBe(0);
  });
});

describe('completionRate', () => {
  it('calcula o percentual no período', () => {
    const h = habit({ createdAt: '2026-11-01', completions: ['2026-12-01', '2026-12-02', '2026-12-03'] });
    expect(completionRate(h, '2026-12-01', '2026-12-04')).toBe(75);
  });

  it('não conta os dias antes da criação', () => {
    const h = habit({ createdAt: '2026-12-06', completions: ['2026-12-06'] });
    expect(completionRate(h, '2026-12-01', '2026-12-07')).toBe(50);
  });

  it('retorna 0 quando o período é antes da criação', () => {
    expect(completionRate(habit({ createdAt: '2026-12-10' }), '2026-12-01', '2026-12-07')).toBe(0);
  });
});

describe('validateHabit', () => {
  const habits = [habit()];

  it('exige nome e limita o tamanho', () => {
    expect(validateHabit({ name: '  ', icon: '💧', color: 'sky' }, habits)).toBe('Dê um nome para o hábito.');
    expect(validateHabit({ name: 'x'.repeat(41), icon: '💧', color: 'sky' }, habits)).toBe('Use no máximo 40 caracteres.');
  });

  it('não deixa repetir nome, mas aceita o próprio hábito na edição', () => {
    expect(validateHabit({ name: 'beber ÁGUA ', icon: '💧', color: 'sky' }, habits)).toBe(
      'Você já tem um hábito com esse nome.',
    );
    expect(validateHabit({ name: 'Beber água', icon: '💧', color: 'sky' }, habits, '1')).toBeNull();
  });

  it('escreve dia no singular e no plural', () => {
    expect(daysLabel(1)).toBe('1 dia');
    expect(daysLabel(0)).toBe('0 dias');
    expect(daysLabel(12)).toBe('12 dias');
  });

  it('conta quantos foram feitos hoje', () => {
    expect(doneToday([habit({ completions: ['2026-12-07'] }), habit({ id: '2' })], '2026-12-07')).toBe(1);
  });
});

describe('armazenamento', () => {
  beforeEach(() => localStorage.clear());

  it('salva e carrega', () => {
    saveHabits([habit()]);
    expect(loadHabits()).toEqual([habit()]);
  });

  it('ignora dados inválidos', () => {
    localStorage.setItem(STORAGE_KEY, 'oops');
    expect(loadHabits()).toEqual([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 1 }, habit()]));
    expect(loadHabits()).toHaveLength(1);
  });
});
