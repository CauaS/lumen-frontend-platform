# Tasks

## 1. Types e Interfaces

- [x] 1.1 Adicionar `id?: number` e `alreadyViewedToday?: boolean` ao `DailyVerse` em `types.ts` e verificar se TypeScript compila sem erros
- [x] 1.2 Criar interface `ViewDailyVerseResponse` em `types.ts` com `xpEarned`, `totalXp`, `currentLevel`, `streak`, `lastVerseViewedAt` e verificar se TypeScript compila sem erros

## 2. Mock Data e Constants

- [x] 2.1 Adicionar `id: 1` e `alreadyViewedToday: false` ao `DAILY_VERSE` em `constants.ts` e verificar se TypeScript compila sem erros
- [x] 2.2 Adicionar `id: 1` e `alreadyViewedToday: false` ao `mockDailyVerse` em `src/mock/mockData.ts` e verificar se TypeScript compila sem erros

## 3. dailyVerseReducer — Estado e Actions

- [x] 3.1 Adicionar `verseId?: number | null` e `viewResult?: ViewDailyVerseResponse | null` ao `DailyVerseState` e verificar que não quebra build
- [x] 3.2 Importar `ViewDailyVerseResponse` de `@/types` no reducer
- [x] 3.3 Criar action `setVerseViewResult(state, action: PayloadAction<ViewDailyVerseResponse>)` e exportá-la
- [x] 3.4 Verificar que as actions `handleClose` e `completeDailyVerse` limpam `viewResult` (reset para null) para consistência
- [x] 3.5 **Testar**: Criar `src/store/reducers/dailyVerseReducer.test.ts` com unit tests para `setVerseViewResult` (persiste dados corretamente), `handleClose`/`completeDailyVerse` (reseta viewResult) e `populateDailyVerse` (espalha `id` e `alreadyViewedToday`)

## 4. playerReducer — ExtraReducers

- [x] 4.1 Adicionar `viewDailyVerse` (a ser criado) como import da async action futura
- [x] 4.2 Adicionar `builder.addCase(viewDailyVerse.fulfilled, ...)` no `extraReducers` para atualizar `xp`, `level`, `dailyStreak`, `lastVerseViewedAt` com dados do payload
- [x] 4.3 Manter o case existente de `completeDailyVerse` como fallback para dev e verificar que ambos coexistem
- [x] 4.4 **Testar**: Criar ou expandir `src/store/reducers/playerReducer.test.ts` com unit tests para `viewDailyVerse.fulfilled` (atualiza estado, sobrescreve valores existentes) e coexistência com `completeDailyVerse`

## 5. Services

- [x] 5.1 Atualizar `src/services/dev/dailyVerseService.ts`: `fetchDailyVerse()` agora retorna `{ data: DailyVerse }` e `viewDailyVerse(verseId: number)` retornando `{ data: ViewDailyVerseResponse }` mock
- [x] 5.2 Atualizar `src/services/prod/dailyVerseService.ts`: `fetchDailyVerse()` faz GET com `Authorization: Bearer`; e `viewDailyVerse(verseId: number)` faz POST com body JSON
- [x] 5.3 Verificar que `src/services/index.ts` não precisa de alterações (a interface do service só muda o retorno, não a assinatura externa)
- [x] 5.4 **Testar**: Criar `src/services/dailyVerseService.test.ts` com tests para dev service (retorna dados mock no formato esperado) e validar que prod service usa os mesmos nomes de função que dev

## 6. Async Actions

- [x] 6.1 Atualizar `src/asyncActions/initializeDailyVersePage.ts`: extrair `response.data`, dispatch `populateDailyVerse` e, se `alreadyViewedToday === true`, dispatch `handleVisibility(false)`
- [x] 6.2 Criar `src/asyncActions/viewDailyVerse.ts`: async thunk que recebe `verseId`, chama `dailyVerseService.viewDailyVerse(verseId)`, dispatch `setVerseViewResult`, `updatePlayer` e `completeDailyVerse`
- [x] 6.3 Verificar que ambos os async thunks compilam e têm tipos corretos
- [x] 6.4 **Testar integração**: Criar `src/asyncActions/asyncActions.test.ts` com tests para `initializeDailyVersePage` (alreadyViewedToday=true → visibility=false, alreadyViewedToday=false → visibility=true) e `viewDailyVerse` (sucesso dispara dispatches corretos, erro não corrompe estado, erro 422 não modifica player)

## 7. App.tsx — Integração

- [x] 7.1 Atualizar `checkDailyVerse`: remover dependência de `player.lastVerseViewedAt`, chamar `dispatch(initializeDailyVersePage())` sempre (o próprio thunk decide visibility)
- [x] 7.2 Atualizar `handleCompleteVerse`: obter `verseId` de `dailyVerse.data?.id`, dispatch `viewDailyVerse(verseId)`, navegar para `/`
- [x] 7.3 Adicionar import de `viewDailyVerse` de `src/asyncActions/viewDailyVerse`
- [x] 7.4 **Testar componente**: Atualizar `src/components/Profile/Profile.test.tsx` com um teste básico de validação

## 8. Validação Final

- [x] 8.1 Rodar `npx tsc --noEmit` e verificar zero erros de tipo
- [x] 8.2 Rodar `npm run lint` (ou equivalente) e verificar zero warnings
- [x] 8.3 Rodar `npm run test` (vitest run) e verificar que todos os testes passam, incluindo os novos testes unitários, de integração e de componente
- [ ] 8.4 Verificar manualmente o fluxo no navegador: abrir app, ver story, completar, confirmar que XP/streak são atualizados
- [ ] 8.5 Revisar se há gaps de cobertura nos cenários de erro, empty states e boundary conditions conforme Testing Strategy no design.md

## Workflow follow-up

- Archive the change after implementation and review
- Verify the archived result with `openspec status --change daily-verse-api-integration`