# daily-verse Specification

## Purpose

Permite que o usuário receba e interaja com o versículo bíblico diário, registrando visualização no servidor para ganho de XP e manutenção de streak.

## Requirements

### Requirement: Obter versículo diário

O sistema DEVE obter o versículo do dia a partir do endpoint `GET /api/v1/daily-verse` com autenticação bearer.

O retorno DEVE conter:
- `verse`: texto do versículo
- `reference`: referência bíblica
- `blessing`: bênção/oração do dia
- `theme`: tema do versículo
- `alreadyViewedToday`: booleano indicando se o usuário já visualizou o versículo hoje

#### Scenario: Obtenção bem-sucedida do versículo diário

- **WHEN** a aplicação inicia e o usuário está autenticado
- **THEN** o sistema chama `GET /api/v1/daily-verse`
- **AND** o estado `dailyVerse` é populado com os dados retornados
- **AND** se `alreadyViewedToday === false`, o sistema exibe o DailyVerseStory
- **AND** se `alreadyViewedToday === true`, o sistema não exibe o story

#### Scenario: Falha na obtenção (não autenticado)

- **WHEN** a requisição retorna `401 Unauthorized`
- **THEN** o sistema não exibe o DailyVerseStory
- **AND** o erro é tratado sem quebrar a experiência do usuário

### Requirement: Marcar versículo como visto

O sistema DEVE permitir que o usuário marque o versículo diário como visto, enviando `POST /api/v1/daily-verse/view` com `verseId` no corpo da requisição e autenticação bearer.

O retorno DEVE conter:
- `xpEarned`: XP ganho pela visualização
- `totalXp`: XP total acumulado do jogador
- `currentLevel`: nível atual do jogador após o ganho
- `streak`: streak atual atualizado
- `lastVerseViewedAt`: timestamp ISO da visualização

#### Scenario: Marcação bem-sucedida

- **WHEN** o usuário clica em "Claim" no último slide do DailyVerseStory
- **THEN** o sistema chama `POST /api/v1/daily-verse/view` com `verseId` do versículo atual
- **AND** o estado `player` é atualizado com `xp`, `level`, `dailyStreak` e `lastVerseViewedAt` retornados pelo servidor
- **AND** o DailyVerseStory é fechado

#### Scenario: Marcação duplicada no mesmo dia

- **WHEN** o usuário tenta marcar o mesmo versículo como visto novamente no mesmo dia
- **THEN** o servidor retorna erro apropriado (422)
- **AND** o sistema trata o erro sem duplicar XP ou streak

#### Scenario: verseId inválido

- **WHEN** o usuário envia `verseId` inválido (menor que 1)
- **THEN** o servidor retorna `422 Validation Error`
- **AND** o sistema trata o erro sem modificar o estado do jogador
