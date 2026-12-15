# Design

## Context

O projeto utiliza arquitetura Redux com domÃ­nios separados por reducer (player, dailyVerse, achievements, questions, trails). Atualmente o DailyVerse funciona com dados mock locais e o cÃ¡lculo de XP/streak acontece no `extraReducers` do `playerReducer` ao escutar `completeDailyVerse`.

Veja `proposal.md â€” Why` para a motivaÃ§Ã£o completa e `specs/daily-verse/spec.md` para os requisitos funcionais.

## Goals / Non-Goals

**Goals:**
- Consumir `GET /api/v1/daily-verse` para obter o versÃ­culo diÃ¡rio com flag `alreadyViewedToday`
- Consumir `POST /api/v1/daily-verse/view` para registrar visualizaÃ§Ã£o e receber XP/streak do servidor
- Atualizar `playerReducer` com dados vindos do servidor (XP, level, streak)
- Manter compatibilidade com ambiente dev (mock) e prod (API real)
- Preservar a experiÃªncia do usuÃ¡rio (DailyVerseStory) sem mudanÃ§as visuais significativas

**Non-Goals:**
- NÃ£o implementar sistema de autenticaÃ§Ã£o (bearer token) â€” assume-se que jÃ¡ existe ou serÃ¡ adicionado separadamente
- NÃ£o criar novos reducers ou selectors â€” reaproveitar `dailyVerseReducer` e `playerReducer` existentes
- NÃ£o modificar a UI do DailyVerseStory (fluxo de slides, animaÃ§Ãµes, layout)
- NÃ£o adicionar persistÃªncia local (o servidor Ã© a fonte da verdade)
## Decisions

### DecisÃ£o 1: Service retorna objeto aninhado `{ data: ... }` em vez de dados planos

**Rationale:** O retorno da API segue o formato `{ data: { ... } }`. Manter esse formato no service permite que o cÃ³digo espelhe a resposta real da API, facilitando debugging e evitando transformaÃ§Ãµes desnecessÃ¡rias.

**Alternativa considerada:** Extrair `.data` no service e retornar apenas o objeto interno. Descartada porque introduziria uma transformaÃ§Ã£o que esconde o formato real da resposta.

### DecisÃ£o 2: Async Action `viewDailyVerse` como `createAsyncThunk` em vez de action sÃ­ncrona

**Rationale:** O POST /view Ã© uma operaÃ§Ã£o de rede com estado de loading, sucesso e falha. `createAsyncThunk` gerencia esses estados nativamente e permite que o `playerReducer` escute `viewDailyVerse.fulfilled` via `extraReducers` para atualizar o state.

**Alternativa considerada:** Disparar a chamada HTTP diretamente no componente (App.tsx) e depois atualizar o Redux. Descartada pois viola a separaÃ§Ã£o de responsabilidades (FRONTEND_GUIDELINES.md seÃ§Ã£o 7).

### DecisÃ£o 3: Manter lÃ³gica de XP/streak local no `playerReducer` como fallback para dev

**Rationale:** Em ambiente dev o service retorna dados mock. No prod, a resposta do servidor substitui o cÃ¡lculo local. O `extraReducers` escuta tanto `completeDailyVerse` (cÃ¡lculo local, jÃ¡ existente) quanto `viewDailyVerse.fulfilled` (dados do servidor). O caso `viewDailyVerse.fulfilled` sobrescreve os valores de XP, level e streak com os retornados pela API.

**Alternativa considerada:** Remover completamente o `extraReducers` do `completeDailyVerse`. Descartada pois quebraria o fluxo dev/mock.

## Estado Redux â€” ProprietÃ¡rios e ModificaÃ§Ãµes

### `dailyVerseReducer` (domÃ­nio dailyVerse)

**Estado atual:**
```ts
interface DailyVerseState extends Partial<DailyVerse> {
  data?: DailyVerse | null
  isVisible: boolean
  isLoading: boolean
  isReadingAloud: boolean
  isCompleted?: boolean
}
```

**Propriedades adicionadas:**
- `verseId?: number | null` â€” ID do versÃ­culo atual (usado no POST /view)
## Selectors

Nenhum novo selector Ã© necessÃ¡rio. Os selectors existentes continuam funcionando:
- `dailyVerseSelector` â€” acesso ao estado completo do dailyVerse (jÃ¡ incluirÃ¡ `viewResult` e `verseId`)
- `playerSelector` â€” acesso ao player state (jÃ¡ incluirÃ¡ valores atualizados)

## Async Actions
## Selectors

Nenhum novo selector Ã© necessÃ¡rio. Os selectors existentes continuam funcionando:
- `dailyVerseSelector` â€” acesso ao estado completo do dailyVerse (jÃ¡ incluirÃ¡ `viewResult` e `verseId`)
- `playerSelector` â€” acesso ao player state (jÃ¡ incluirÃ¡ valores atualizados)
## Selectors

Nenhum novo selector Ã© necessÃ¡rio. Os selectors existentes continuam funcionando:
- `dailyVerseSelector` â€” acesso ao estado completo do dailyVerse (jÃ¡ incluirÃ¡ `viewResult` e `verseId`)
- `playerSelector` â€” acesso ao player state (jÃ¡ incluirÃ¡ valores atualizados)

## Async Actions

### Modificada: `initializeDailyVersePage`

**MudanÃ§as:**
- Service agora retorna `{ data: DailyVerse }` (aninhado)
- Extrair `dailyVerseData` de `response.data`
- Dispatch `populateDailyVerse(dailyVerseData)`
- Se `dailyVerseData.alreadyViewedToday === true`, nÃ£o mostrar o story (dispatch `handleVisibility(false)`)

### Nova: `viewDailyVerse`

**LocalizaÃ§Ã£o:** `src/asyncActions/viewDailyVerse.ts`
**Assinatura:** `createAsyncThunk('dailyVerse/view', async (verseId: number, { dispatch }) => ...)`

**Fluxo:**
1. Recebe `verseId` como parÃ¢metro
2. Chama `dailyVerseService.viewDailyVerse(verseId)`
3. Extrai `response.data` (ViewDailyVerseResponse)
4. Dispatch `setVerseViewResult(response.data)` no dailyVerseReducer
5. Dispatch `updatePlayer({ xp, level, dailyStreak, lastVerseViewedAt })` com dados do servidor
6. Dispatch `completeDailyVerse()` para fechar o story
7. Retorna o resultado

## Services

### `dailyVerseService` (dev)

```ts
async fetchDailyVerse(): Promise<{ data: DailyVerse }>
async fetchDailyVerse(verseId: number): Promise<{ data: ViewDailyVerseResponse }>
```

Ambiente dev retorna dados mock simulando a resposta da API.

### `dailyVerseService` (prod)

```ts
async fetchDailyVerse(): Promise<{ data: DailyVerse }>
async fetchDailyVerse(verseId: number): Promise<{ data: ViewDailyVerseResponse }>
```

Ambiente prod faz fetch real para os endpoints com `Authorization: Bearer <token>`.

Os mesmos nomes de funÃ§Ã£o (`fetchDailyVerse`, `viewDailyVerse`) sÃ£o usados em dev e prod, conforme convenÃ§Ã£o da seÃ§Ã£o 12 do FRONTEND_GUIDELINES.md.

## Testing Strategy

### Ferramentas e Framework

- **Test runner:** Vitest (configurado via `vite.config.ts`)
- **Component tests:** React Testing Library + `@testing-library/jest-dom/vitest`
- **InteraÃ§Ãµes de usuÃ¡rio:** `@testing-library/user-event`
- **Ambiente:** jsdom (configurado em `vite.config.ts`)
- **Setup global:** `src/test/setup.ts` (cleanup automÃ¡tico apÃ³s cada teste)

### Unit Tests

| Alvo | Comportamento testado | CenÃ¡rios |
|------|-----------------------|----------|
| `dailyVerseReducer` â€” `setVerseViewResult` | Action persiste `ViewDailyVerseResponse` no estado | Success: estado atualizado corretamente |
| `dailyVerseReducer` â€” `handleClose` / `completeDailyVerse` | Reset de `viewResult` para null | Estado consistente apÃ³s fechar/completar |
| `dailyVerseReducer` â€” `populateDailyVerse` | Popula `data`, `verseId`, `alreadyViewedToday` | Dados aninhados sÃ£o espalhados corretamente |
| `playerReducer` â€” `viewDailyVerse.fulfilled` | ExtraReducer atualiza `xp`, `level`, `dailyStreak`, `lastVerseViewedAt` | Sucesso: valores do payload aplicados ao estado |
| `playerReducer` â€” `viewDailyVerse.fulfilled` | Sobrescreve valores existentes | Estado anterior Ã© substituÃ­do |
| `playerReducer` â€” coexistÃªncia com `completeDailyVerse` | Ambos extraReducers funcionam sem conflito | Fallback dev nÃ£o quebra produÃ§Ã£o |

### Integration Tests

| Alvo | Comportamento testado | CenÃ¡rios |
|------|-----------------------|----------|
| `initializeDailyVersePage` thunk | Service mock â†’ dispatch `populateDailyVerse` + `handleVisibility` | `alreadyViewedToday=true` â†’ visibility=false |
| `initializeDailyVersePage` thunk | Service mock â†’ dispatch `populateDailyVerse` + `handleVisibility` | `alreadyViewedToday=false` â†’ visibility=true |
| `viewDailyVerse` thunk | Service mock â†’ dispatch `setVerseViewResult` + `updatePlayer` + `completeDailyVerse` | Sucesso: todos os dispatches ocorrem |
| `viewDailyVerse` thunk | ServiÃ§o lanÃ§a erro â†’ estado nÃ£o Ã© corrompido | Falha: nenhum dispatch de atualizaÃ§Ã£o ocorre |
| `viewDailyVerse` thunk | verseId invÃ¡lido â†’ trata 422 sem quebrar | Erro 422: estado permanece inalterado |

### Component Tests

| Alvo | Comportamento testado | CenÃ¡rios |
|------|-----------------------|----------|
| `App.tsx` | `checkDailyVerse` dispara `initializeDailyVersePage` no mount | Loading state â†’ dados carregados |
| `App.tsx` | `handleCompleteVerse` dispara `viewDailyVerse(verseId)` | Clique "Claim" â†’ thunk dispatch |
| `DailyVerseStory` | Renderiza verse e blessing slides | Props â†’ conteÃºdo visÃ­vel |
| `DailyVerseStory` | Callback `onComplete` Ã© chamado ao clicar "Claim" | InteraÃ§Ã£o â†’ callback disparado |

### Critical Business Rules / Edge Cases

- `alreadyViewedToday === true` â†’ story nÃ£o deve aparecer (`handleVisibility(false)`)
- `alreadyViewedToday === false` â†’ story deve aparecer (`handleVisibility(true)`)
- `viewDailyVerse.fulfilled` sobrescreve XP/streak com dados do servidor (nÃ£o acumula)
- Token de autenticaÃ§Ã£o ausente â†’ prod service lanÃ§a erro, dev service funciona sem token
- `verseId` invÃ¡lido (ex: 0 ou negativo) â†’ servidor retorna 422, estado nÃ£o Ã© modificado

### O que NÃƒO serÃ¡ testado

- UI de terceiros (framer-motion animations, lucide-react icons)
- Speech Synthesis API (navegador, nÃ£o testÃ¡vel em jsdom)
- Comportamento de navegaÃ§Ã£o (react-router) â€” testado indiretamente via mudanÃ§a de rota

## LÃ³gica local (mantida nos componentes)

- Controle de timer/auto-progresso dos slides (STORY_DURATION)
- Estado `currentIndex` e `progress` do story
- Speech synthesis (`readAloud`)
- Toggle de tema (light/dark)
- Overlay de Level Up

## Risks / Trade-offs

- **[Risk]** Token de autenticaÃ§Ã£o nÃ£o implementado â†’ **Mitigation**: Prod service lanÃ§arÃ¡ erro claro atÃ© que auth seja integrado. Dev service continua funcionando sem token.
- **[Risk]** Servidor retornar dados inconsistentes (ex: streak negativo) â†’ **Mitigation**: Validar valores antes de aplicar no Redux; tratar erros 422 sem quebrar a UI
- **[Trade-off]** Remover lÃ³gica local de `lastViewedAt` â†’ A UI depende do servidor para decidir se mostra o verse. Se o servidor estiver offline, o story nÃ£o serÃ¡ exibido â€” comportamento aceitÃ¡vel para uma PWA conectada.

## Componentes â€” Consumo de Redux

### App.tsx (pai / orquestrador)

- `checkDailyVerse()`: Dispatch `initializeDailyVersePage()` â€” nÃ£o depende mais de `lastVerseViewedAt` local
- `handleCompleteVerse()`: Dispatch `viewDailyVerse(verseId)` com o ID do versÃ­culo atual
- A visibilidade do `DailyVerseStory` continua sendo controlada por `dailyVerse.isVisible`

### DailyVerseStory (filho)

- Continua recebendo `data`, `streak` como props
- `onComplete` agora dispara `viewDailyVerse` indiretamente via App.tsx
- `verseId` Ã© acessado via `dailyVerse.verseId` ou `dailyVerse.data.id`
- `verseId` Ã© acessado via `dailyVerse.verseId` ou `dailyVerse.data.id`
- `verseId` Ã© acessado via `dailyVerse.verseId` ou `dailyVerse.data.id`








