import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import type { Habit } from './lib/models'
import { STORAGE_KEY } from './lib/storage'

const habit = (partial: Partial<Habit> & Pick<Habit, 'id' | 'name'>): Habit => ({
  icon: '💧',
  color: 'sky',
  createdAt: '2026-11-01',
  completions: [],
  ...partial,
})

function seed(habits: Habit[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits))
}

const saved = (): Habit[] => JSON.parse(localStorage.getItem(STORAGE_KEY)!)

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 9, 0)) // quarta-feira, 9 de dezembro
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('mostra o dia de hoje e o estado vazio', () => {
    render(<App />)
    expect(screen.getByText('quarta-feira, 9 de dezembro')).toBeInTheDocument()
    expect(screen.getByTestId('empty')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Histórico' })).not.toBeInTheDocument()
  })

  it('adiciona um hábito com ícone e cor', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Nome'), 'Ler 10 páginas')
    await user.click(screen.getByLabelText('📚'))
    await user.click(screen.getByLabelText('Roxo'))
    await user.click(screen.getByRole('button', { name: 'Adicionar hábito' }))

    expect(screen.getByRole('button', { name: 'Ler 10 páginas: marcar como feito hoje' })).toBeInTheDocument()
    expect(saved()[0]).toMatchObject({ name: 'Ler 10 páginas', icon: '📚', color: 'violet', createdAt: '2026-12-09', completions: [] })
    expect(screen.getByLabelText('Nome')).toHaveValue('')
  })

  it('valida nome vazio e repetido', async () => {
    seed([habit({ id: '1', name: 'Beber água' })])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Adicionar hábito' }))
    expect(screen.getByText('Dê um nome para o hábito.')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Nome'), 'beber água')
    await user.click(screen.getByRole('button', { name: 'Adicionar hábito' }))
    expect(screen.getByText('Você já tem um hábito com esse nome.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'true')
  })

  it('faz o check-in de hoje e atualiza a sequência e o progresso', async () => {
    seed([
      habit({ id: '1', name: 'Beber água', completions: ['2026-12-07', '2026-12-08'] }),
      habit({ id: '2', name: 'Meditar' }),
    ])
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByTestId('streak-1')).toHaveTextContent('2 dias seguidos · Recorde: 2')
    expect(screen.getByTestId('today-summary')).toHaveTextContent('0 de 2 feitos hoje')

    await user.click(screen.getByRole('button', { name: 'Beber água: marcar como feito hoje' }))
    expect(screen.getByRole('button', { name: 'Beber água: feito hoje' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('streak-1')).toHaveTextContent('3 dias seguidos · Recorde: 3')
    expect(screen.getByTestId('today-summary')).toHaveTextContent('1 de 2 feitos hoje')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
    expect(saved()[0].completions).toEqual(['2026-12-07', '2026-12-08', '2026-12-09'])

    await user.click(screen.getByRole('button', { name: 'Beber água: feito hoje' }))
    expect(screen.getByTestId('streak-1')).toHaveTextContent('2 dias seguidos')
  })

  it('marca dias passados na semana e não deixa marcar o futuro', async () => {
    seed([habit({ id: '1', name: 'Meditar' })])
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByTestId('week-label')).toHaveTextContent('07/12 a 13/12')
    expect(screen.getByRole('button', { name: 'Meditar em qui 10/12' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Próxima semana →' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Meditar em seg 07/12' }))
    await user.click(screen.getByRole('button', { name: 'Meditar em ter 08/12' }))
    expect(screen.getByRole('button', { name: 'Meditar em seg 07/12' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('streak-1')).toHaveTextContent('2 dias seguidos')
  })

  it('navega para a semana anterior', async () => {
    seed([habit({ id: '1', name: 'Meditar', completions: ['2026-12-01'] })])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '← Semana anterior' }))
    expect(screen.getByTestId('week-label')).toHaveTextContent('30/11 a 06/12')
    expect(screen.getByRole('button', { name: 'Meditar em ter 01/12' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Próxima semana →' })).toBeEnabled()
  })

  it('mostra o calendário do mês com as estatísticas', async () => {
    seed([
      habit({ id: '1', name: 'Beber água' }),
      habit({ id: '2', name: 'Correr', icon: '🏃', completions: ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-08'] }),
    ])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Mês' }))
    await user.selectOptions(screen.getByLabelText('Hábito'), '2')
    expect(screen.getByTestId('month-label')).toHaveTextContent('Dezembro de 2026')

    const calendar = screen.getByRole('table', { name: 'Correr em Dezembro de 2026' })
    expect(within(calendar).getAllByRole('button')).toHaveLength(31)
    expect(within(calendar).getByRole('button', { name: 'Correr em 02/12' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(calendar).getByRole('button', { name: 'Correr em 25/12' })).toBeDisabled()

    // 3 de 9 dias de dezembro feitos até hoje
    expect(screen.getByText('Feito no mês').nextSibling).toHaveTextContent('33%')
    expect(screen.getByText('Recorde').nextSibling).toHaveTextContent('3 dias')
    expect(screen.getByText('Sequência atual').nextSibling).toHaveTextContent('1 dia')

    await user.click(screen.getByRole('button', { name: 'Mês anterior' }))
    expect(screen.getByTestId('month-label')).toHaveTextContent('Novembro de 2026')
    expect(screen.getByRole('button', { name: 'Correr em 30/11' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('edita um hábito', async () => {
    seed([habit({ id: '1', name: 'Agua' })])
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Editar Agua' }))
    expect(screen.getByRole('heading', { name: 'Editar hábito' })).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Nome'))
    await user.type(screen.getByLabelText('Nome'), 'Beber água')
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }))

    expect(screen.getByRole('button', { name: 'Beber água: marcar como feito hoje' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Novo hábito' })).toBeInTheDocument()
  })

  it('pede confirmação antes de excluir', async () => {
    seed([habit({ id: '1', name: 'Meditar' })])
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Excluir Meditar' }))
    expect(confirm).toHaveBeenCalledWith('Excluir o hábito "Meditar"? O histórico dele também será apagado.')
    expect(screen.getByRole('button', { name: 'Excluir Meditar' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Excluir Meditar' }))
    expect(screen.getByTestId('empty')).toBeInTheDocument()
    expect(saved()).toEqual([])
  })
})
