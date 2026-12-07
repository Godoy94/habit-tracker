# Meus Hábitos ✅

[![CI](https://github.com/Godoy94/habit-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/habit-tracker/actions/workflows/ci.yml)

Um app para acompanhar hábitos do dia a dia: você marca o que fez, vê a sequência de dias seguidos e o histórico da semana ou do mês. Fiz o mesmo app **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual.

## O que dá para fazer

- Cadastrar hábitos com nome, ícone e cor.
- Fazer o **check-in do dia** com um clique (e desfazer, se marcou sem querer).
- Ver a **sequência atual** e o **recorde** de cada hábito.
- Ver a barra de progresso do dia ("2 de 3 feitos hoje").
- **Visão da semana**: uma grade com todos os hábitos, de segunda a domingo, navegando entre semanas. Dá para marcar dias que passaram, caso tenha esquecido.
- **Visão do mês**: calendário de um hábito, com sequência, recorde e percentual de dias feitos no mês.
- Editar e excluir (pede confirmação, porque o histórico vai junto).
- Tudo salvo no `localStorage`.

### Regras que pensei com cuidado

- **Sequência atual**: se você ainda não marcou hoje, a sequência que vem até ontem continua valendo. Ela só zera quando um dia inteiro passa em branco.
- Dias no futuro ficam bloqueados.
- O percentual do mês não conta os dias antes do hábito existir nem os dias que ainda não chegaram.
- As datas são guardadas como texto `AAAA-MM-DD` no horário local, para não ter problema de fuso (o famoso "marquei hoje e apareceu ontem").
- Não deixa criar dois hábitos com o mesmo nome (ignorando maiúsculas).

## Acessibilidade

- Cada dia da grade é um botão com `aria-pressed` e um nome descritivo, por exemplo "Meditar em seg 07/12".
- Ícones e cores são escolhidos com radio buttons de verdade, então funcionam no teclado.
- Progresso do dia com `role="progressbar"` e avisos com `role="status"`.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `linkedSignal`, `@let`, zoneless), Tailwind CSS 4, testes com Vitest |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, testes com Vitest e React Testing Library, lint com oxlint |

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24 (o CI usa a versão 24).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm test           # roda os testes uma vez
npm run build      # gera a versão de produção em dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build      # gera a versão de produção em dist
```

## Estrutura

```
habit-tracker/
├── angular/src/app/
│   ├── core/            # dates.ts, habits.ts (sequências, percentual, validação), storage.ts
│   ├── habit-store.ts   # estado com signals + localStorage
│   ├── components/      # habit-form, today-list, week-view, month-view
│   └── app.ts / app.html
├── react/src/
│   ├── lib/             # as mesmas regras do Angular
│   ├── hooks/useHabits.ts
│   ├── components/      # HabitForm, TodayList, WeekView, MonthView
│   └── App.tsx
└── .github/workflows/ci.yml
```

## Testes

- **Regras**: datas (virada de mês e de ano, ano bissexto, semana começando na segunda, grade do mês), sequência atual e recorde, percentual, validação e `localStorage`.
- **Tela**: cadastro, validação, check-in, progresso, semana (inclusive dias futuros bloqueados), navegação, calendário do mês com estatísticas, edição e exclusão com confirmação.

A data do sistema é fixada nos testes (`vi.setSystemTime`), senão as sequências mudariam conforme o dia em que o teste roda.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
