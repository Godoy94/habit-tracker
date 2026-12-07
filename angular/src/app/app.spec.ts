import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { Habit } from './core/models';
import { STORAGE_KEY } from './core/storage';

const normalize = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

const habit = (partial: Partial<Habit> & Pick<Habit, 'id' | 'name'>): Habit => ({
  icon: '💧',
  color: 'sky',
  createdAt: '2026-11-01',
  completions: [],
  ...partial,
});

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const text = (testId: string) => normalize($(`[data-testid="${testId}"]`)?.textContent);
  const saved = (): Habit[] => JSON.parse(localStorage.getItem(STORAGE_KEY)!);

  function button(label: string): HTMLButtonElement {
    const found = Array.from(el.querySelectorAll('button')).find(
      (b) => b.getAttribute('aria-label') === label || normalize(b.textContent) === label,
    );
    if (!found) throw new Error(`Botão "${label}" não encontrado`);
    return found;
  }

  async function click(label: string) {
    button(label).click();
    await fixture.whenStable();
  }

  async function typeName(value: string) {
    const input = $<HTMLInputElement>('#habit-name')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function render(seed?: Habit[]) {
    if (seed) localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    await fixture.whenStable();
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 9, 9, 0)); // quarta-feira, 9 de dezembro
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('mostra o dia de hoje e o estado vazio', async () => {
    await render();
    expect(el.textContent).toContain('quarta-feira, 9 de dezembro');
    expect($('[data-testid=empty]')).toBeTruthy();
    expect($('#historico-titulo')).toBeNull();
  });

  it('adiciona um hábito com ícone e cor', async () => {
    await render();
    await typeName('Ler 10 páginas');
    $<HTMLInputElement>('input[name=icon][value="📚"]')!.click();
    $<HTMLInputElement>('input[name=color][value=violet]')!.click();
    await fixture.whenStable();
    await click('Adicionar hábito');

    expect(button('Ler 10 páginas: marcar como feito hoje')).toBeTruthy();
    expect(saved()[0]).toMatchObject({ name: 'Ler 10 páginas', icon: '📚', color: 'violet', createdAt: '2026-12-09', completions: [] });
    expect($<HTMLInputElement>('#habit-name')!.value).toBe('');
  });

  it('valida nome vazio e repetido', async () => {
    await render([habit({ id: '1', name: 'Beber água' })]);
    await click('Adicionar hábito');
    expect(el.textContent).toContain('Dê um nome para o hábito.');

    await typeName('beber água');
    await click('Adicionar hábito');
    expect(el.textContent).toContain('Você já tem um hábito com esse nome.');
    expect($('#habit-name')!.getAttribute('aria-invalid')).toBe('true');
  });

  it('faz o check-in de hoje e atualiza a sequência e o progresso', async () => {
    await render([
      habit({ id: '1', name: 'Beber água', completions: ['2026-12-07', '2026-12-08'] }),
      habit({ id: '2', name: 'Meditar' }),
    ]);
    expect(text('streak-1')).toContain('2 dias seguidos · Recorde: 2');
    expect(text('today-summary')).toBe('0 de 2 feitos hoje');

    await click('Beber água: marcar como feito hoje');
    expect(button('Beber água: feito hoje').getAttribute('aria-pressed')).toBe('true');
    expect(text('streak-1')).toContain('3 dias seguidos · Recorde: 3');
    expect(text('today-summary')).toBe('1 de 2 feitos hoje');
    expect($('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('50');
    expect(saved()[0].completions).toEqual(['2026-12-07', '2026-12-08', '2026-12-09']);

    await click('Beber água: feito hoje');
    expect(text('streak-1')).toContain('2 dias seguidos');
  });

  it('marca dias passados na semana e não deixa marcar o futuro', async () => {
    await render([habit({ id: '1', name: 'Meditar' })]);
    expect(text('week-label')).toBe('07/12 a 13/12');
    expect(button('Meditar em qui 10/12').disabled).toBe(true);
    expect(button('Próxima semana →').disabled).toBe(true);

    await click('Meditar em seg 07/12');
    await click('Meditar em ter 08/12');
    expect(button('Meditar em seg 07/12').getAttribute('aria-pressed')).toBe('true');
    expect(text('streak-1')).toContain('2 dias seguidos');
  });

  it('navega para a semana anterior', async () => {
    await render([habit({ id: '1', name: 'Meditar', completions: ['2026-12-01'] })]);
    await click('← Semana anterior');
    expect(text('week-label')).toBe('30/11 a 06/12');
    expect(button('Meditar em ter 01/12').getAttribute('aria-pressed')).toBe('true');
    expect(button('Próxima semana →').disabled).toBe(false);
  });

  it('mostra o calendário do mês com as estatísticas', async () => {
    await render([
      habit({ id: '1', name: 'Beber água' }),
      habit({ id: '2', name: 'Correr', icon: '🏃', completions: ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-08'] }),
    ]);
    await click('Mês');
    const select = $<HTMLSelectElement>('#month-habit')!;
    select.value = '2';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(text('month-label')).toBe('Dezembro de 2026');
    const calendar = $('table[aria-label="Correr em Dezembro de 2026"]')!;
    expect(calendar.querySelectorAll('button')).toHaveLength(31);
    expect(button('Correr em 02/12').getAttribute('aria-pressed')).toBe('true');
    expect(button('Correr em 25/12').disabled).toBe(true);

    const stats = Array.from(el.querySelectorAll('dl > div')).map(
      (d) => `${normalize(d.querySelector('dt')?.textContent)}: ${normalize(d.querySelector('dd')?.textContent)}`,
    );
    expect(stats).toEqual(['Sequência atual: 1 dia', 'Recorde: 3 dias', 'Feito no mês: 33%']);

    await click('Mês anterior');
    expect(text('month-label')).toBe('Novembro de 2026');
    expect(button('Correr em 30/11').getAttribute('aria-pressed')).toBe('true');
  });

  it('edita um hábito', async () => {
    await render([habit({ id: '1', name: 'Agua' })]);
    await click('Editar Agua');
    expect(normalize($('#form-titulo')!.textContent)).toBe('Editar hábito');
    expect($<HTMLInputElement>('#habit-name')!.value).toBe('Agua');

    await typeName('Beber água');
    await click('Salvar alterações');
    expect(button('Beber água: marcar como feito hoje')).toBeTruthy();
    expect(normalize($('#form-titulo')!.textContent)).toBe('Novo hábito');
  });

  it('pede confirmação antes de excluir', async () => {
    await render([habit({ id: '1', name: 'Meditar' })]);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);

    await click('Excluir Meditar');
    expect(confirm).toHaveBeenCalledWith('Excluir o hábito "Meditar"? O histórico dele também será apagado.');
    expect(button('Excluir Meditar')).toBeTruthy();

    await click('Excluir Meditar');
    expect($('[data-testid=empty]')).toBeTruthy();
    expect(saved()).toEqual([]);
  });
});
