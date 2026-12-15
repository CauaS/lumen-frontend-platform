# Proposal

## Why

Atualmente o Daily Verse é simulado com dados mock locais e o cálculo de XP/streak acontece inteiramente no frontend (playerReducer). Para evoluir a aplicação, precisamos consumir os endpoints reais da API REST que gerenciam o versículo diário, permitindo que o servidor seja a fonte da verdade para:

- Determinar se o usuário já visualizou o versículo hoje (`alreadyViewedToday`)
- Calcular e registrar XP ganho e streak ao marcar o versículo como visto

Isso desbloqueia persistência real de progresso entre sessões e prepara o caminho para funcionalidades multidispositivo.

## What Changes

- **Types (`types.ts`)**: Adicionar `id` e `alreadyViewedToday` à interface `DailyVerse`; criar nova interface `ViewDailyVerseResponse`
- **Services (`services/dev/`, `services/prod/`)**: Implementar `fetchDailyVerse()` (POST) nos services dev e prod
- **dailyVerseReducer**: Adicionar `verseId` e `viewResult` ao estado; nova action `setVerseViewResult`
- **playerReducer**: Substituir lógica local de cálculo XP/streak por dados vindos da API via `viewDailyVerse.fulfilled`
- **Async Actions**: Atualizar `initializeDailyVersePage` para tratar `alreadyViewedToday`; criar nova `viewDailyVerse` async action
- **App.tsx**: Atualizar `checkDailyVerse` para usar flag da API; `handleCompleteVerse` para chamar POST /view com `verseId`
- **Mock data**: Atualizar `mockDailyVerse` com `id` e `alreadyViewedToday`

## Capabilities

### New Capabilities

- `daily-verse`: Consumo dos endpoints GET /api/v1/daily-verse e POST /api/v1/daily-verse/view, gerenciamento de estado (exibição, loading, conclusão) e integração com o sistema de progresso do jogador (XP, streak, level)

### Modified Capabilities

*(Nenhuma — o projeto não possui specs existentes)*

## Impact

1. **Redux domains afetados**: `dailyVerse` (estado do versículo + resultado da visualização) e `player` (XP, streak, level vindos do servidor)
2. **Código existente modificado**:
   - `types.ts` — novas interfaces
   - `src/store/reducers/dailyVerseReducer.ts` — novo estado e action
   - `src/store/reducers/playerReducer.ts` — extraReducer para `viewDailyVerse.fulfilled`
   - `src/services/prod/dailyVerseService.ts` — implementação real dos endpoints
   - `src/asyncActions/initializeDailyVersePage.ts` — tratar `alreadyViewedToday`
   - `App.tsx` — fluxo de inicialização e conclusão
   - `constants.ts` + `src/mock/mockData.ts` — mock atualizado
3. **Arquivos novos**:
   - `src/asyncActions/viewDailyVerse.ts` — async action para POST /view
4. **Dependências/sistemas**: Requer bearer token de autenticação para as chamadas à API (a ser integrado com o sistema de auth do app)