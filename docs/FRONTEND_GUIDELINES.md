# Frontend Development Guidelines
## Guia de Desenvolvimento — Redux, Reducers, Selectors, Async Actions e Components

**Público-alvo:** Desenvolvedores frontend, especialmente Júnior e novos integrantes do projeto.

**Objetivo:** Estabelecer padrões obrigatórios para implementar novas funcionalidades, criar páginas, gerenciar estados e organizar regras de negócio no frontend.

---

# 1. Visão geral da arquitetura

Antes de implementar qualquer funcionalidade, é fundamental entender onde cada responsabilidade deve ficar.

A aplicação utiliza a seguinte organização:

```text
src/
├── asyncActions/
│
├── components/
│   ├── CreationMode/
│   ├── DailyVerseStory/
│   ├── Dashboard/
│   ├── LessonView/
│   ├── Profile/
│   ├── Quiz/
│   ├── ErrorBoundary.tsx
│   ├── Icons.tsx
│   └── LevelUpOverlay.tsx
│
├── mock/
│
├── services/
│
└── store/
    ├── reducers/
    │   ├── achievementsReducer.ts
    │   ├── dailyVerseReducer.ts
    │   ├── playerReducer.ts
    │   ├── questionsReducer.ts
    │   └── trailsReducer.ts
    │
    └── selectors/
        ├── achievementsSelectors.ts
        ├── dailyVerseSelector.ts
        ├── playerSelectors.ts
        ├── questionSelectors.ts
        └── trailsSelectors.ts
```

Cada diretório possui uma responsabilidade específica.

| Diretório | Responsabilidade |
|---|---|
| `components/` | Interface, apresentação e interação com o usuário |
| `store/reducers/` | Gerenciamento e atualização do estado global |
| `store/selectors/` | Leitura e derivação de informações do estado |
| `asyncActions/` | Inicialização de páginas e operações assíncronas |
| `services/` | Comunicação externa, APIs e persistência |
| `mock/` | Dados utilizados para simulação e desenvolvimento |

**Regra fundamental:** antes de criar qualquer arquivo ou implementar uma regra, verifique se já existe uma estrutura responsável por aquele domínio.

Não crie estruturas duplicadas sem necessidade.

---

# 2. Como decidir onde implementar uma lógica?

Sempre que surgir uma nova necessidade, identifique primeiro a natureza da lógica.

| Situação | Onde implementar |
|---|---|
| Renderizar um elemento | Component |
| Controlar abertura de modal | Component |
| Controlar animação ou hover | Component |
| Armazenar progresso do jogador | Reducer |
| Atualizar informações do perfil | Reducer |
| Calcular progresso de uma trilha | Selector |
| Identificar conquistas concluídas | Selector |
| Inicializar uma página | Async Action |
| Buscar dados de uma API | Service, orquestrado por Async Action |
| Executar várias atualizações relacionadas | Action ou Async Action |
| Transformar dados para apresentação com regras de domínio | Selector |

A pergunta que deve orientar o desenvolvedor é:

**Essa lógica pertence à interface ou ao domínio da aplicação?**

Se pertence à interface, permanece no componente.

Se pertence ao domínio, deve ser centralizada na camada apropriada.

---

# 3. Redux: quando criar um novo estado?

Sempre que uma funcionalidade precisar armazenar informações que representam o estado global de um domínio, avalie a utilização do Redux.

Exemplos:

- Perfil do jogador.
- Progresso do jogador.
- Conquistas.
- Perguntas de um quiz.
- Trilhas disponíveis.
- Estado de conclusão de uma trilha.
- Informações do Daily Verse.

## 3.1. Antes de criar um novo reducer

Siga esta sequência:

**Passo 1 — Verifique os reducers existentes.**

Observe:

```text
src/store/reducers/
```

Atualmente existem:

- `achievementsReducer.ts`
- `dailyVerseReducer.ts`
- `playerReducer.ts`
- `questionsReducer.ts`
- `trailsReducer.ts`

**Passo 2 — Identifique o domínio da informação.**

Exemplo:

Você precisa armazenar a quantidade de pontos acumulados pelo jogador.

Pergunta: essa informação pertence a qual domínio?

Resposta: `player`.

Portanto, utilize o `playerReducer`.

Não crie um `pointsReducer` simplesmente porque está implementando uma funcionalidade relacionada a pontos.

**Passo 3 — Verifique se o estado já existe.**

Antes de adicionar uma nova propriedade, verifique a estrutura atual do estado.

Evite armazenar a mesma informação em dois lugares diferentes.

**Passo 4 — Adicione a propriedade ao reducer correto.**

Se a informação representa um novo dado persistido no estado global, adicione-a ao estado do domínio responsável.

Exemplo conceitual:

```ts
interface PlayerState {
  profile: UserProfile;
  totalPoints: number;
}
```

O exemplo é ilustrativo. Respeite as interfaces e convenções já existentes no projeto.

## 3.2. Quando criar um novo reducer?

Crie um novo reducer somente quando existir um novo domínio que não pertença adequadamente aos reducers existentes.

Exemplo:

Uma nova funcionalidade possui informações, regras e transições de estado independentes dos domínios atuais.

Antes de criar:

1. Analise os reducers existentes.
2. Verifique se a informação pertence a algum domínio existente.
3. Verifique se não está duplicando informações.
4. Confirme que realmente existe uma nova responsabilidade de domínio.

Não crie um reducer para cada componente ou para cada pequena funcionalidade.

**Um reducer representa um domínio da aplicação, não um componente visual.**

---

# 4. Como criar e atualizar estados no Reducer?

Os reducers são responsáveis por armazenar e atualizar o estado global.

Toda alteração síncrona no estado deve ser representada por uma action do reducer responsável pelo domínio.

Exemplo:

Imagine que precisamos atualizar os pontos do jogador.

Arquivo:

```text
src/store/reducers/playerReducer.ts
```

Exemplo conceitual:

```ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface PlayerState {
  totalPoints: number;
}

const initialState: PlayerState = {
  totalPoints: 0,
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    updatePlayerPoints(
      state,
      action: PayloadAction<number>
    ) {
      state.totalPoints = action.payload;
    },
  },
});

export const {
  updatePlayerPoints,
} = playerSlice.actions;

export default playerSlice.reducer;
```

### Padrões obrigatórios

1. A action deve possuir um nome que represente claramente a operação.
2. A action deve pertencer ao reducer responsável pelo domínio.
3. O reducer não deve executar operações assíncronas.
4. O reducer não deve realizar chamadas HTTP.
5. O reducer não deve acessar componentes ou elementos da interface.
6. O reducer deve realizar apenas transições síncronas e previsíveis do estado.

O Redux Toolkit utiliza Immer para permitir a sintaxe de atualização apresentada no exemplo.

## 4.1. Como consumir uma action no componente?

O componente deve disparar a action utilizando `dispatch`.

Exemplo:

```tsx
import { useDispatch } from 'react-redux';
import { updatePlayerPoints } from '../../store/reducers/playerReducer';

function PlayerPoints() {
  const dispatch = useDispatch();

  const handleUpdatePoints = () => {
    dispatch(updatePlayerPoints(100));
  };

  return (
    <button onClick={handleUpdatePoints}>
      Update points
    </button>
  );
}
```

O componente não deve implementar manualmente a regra de atualização do estado.

Ele apenas solicita a operação.

---

# 5. Selectors: como e quando criar?

Selectors são responsáveis por disponibilizar informações do Redux para os componentes.

Eles devem centralizar regras de leitura, cálculos e informações derivadas do estado.

## 5.1. Quando criar um selector?

Sempre que um componente precisar:

- Filtrar informações do estado.
- Calcular progresso.
- Identificar elementos concluídos.
- Encontrar um elemento específico.
- Verificar condições de negócio.
- Combinar diferentes propriedades do estado.
- Derivar informações utilizadas por diferentes componentes.

Exemplo:

Um componente precisa identificar quantas conquistas foram concluídas.

Não faça isso diretamente no componente:

```tsx
const achievements = useSelector(
  state => state.achievements.items
);

const completedAchievements = achievements.filter(
  achievement => achievement.completed
);
```

A regra deve ficar no selector correspondente.

Arquivo:

```text
src/store/selectors/achievementsSelectors.ts
```

Exemplo:

```ts
export const selectCompletedAchievements = (
  state: RootState
) =>
  state.achievements.items.filter(
    achievement => achievement.completed
  );
```

O componente passa a consumir o selector:

```tsx
const completedAchievements = useSelector(
  selectCompletedAchievements
);
```

## 5.2. Como decidir entre selector simples e selector memoizado?

Utilize um selector simples quando a leitura for direta ou a derivação for simples.

Quando existir uma transformação mais complexa, ou quando for importante evitar recomputações desnecessárias, avalie utilizar selectors memoizados.

Exemplo conceitual com `createSelector`:

```ts
import { createSelector } from '@reduxjs/toolkit';

const selectAchievements = (state: RootState) =>
  state.achievements.items;

export const selectCompletedAchievements = createSelector(
  [selectAchievements],
  achievements =>
    achievements.filter(
      achievement => achievement.completed
    )
);
```

Não utilize memoização desnecessariamente.

## 5.3. Convenção de nomenclatura

Os selectors devem começar com `select`.

Exemplos:

```ts
selectPlayerProfile
selectPlayerProgress
selectCompletedAchievements
selectDailyVerse
selectQuestions
selectCurrentTrail
selectCanContinue
```

O nome deve explicar o dado ou a condição que está sendo disponibilizada.

## 5.4. Onde criar o selector?

Sempre no arquivo correspondente ao domínio.

| Domínio | Arquivo |
|---|---|
| Achievements | `achievementsSelectors.ts` |
| Daily Verse | `dailyVerseSelector.ts` |
| Player/Profile | `playerSelectors.ts` |
| Questions/Quiz | `questionSelectors.ts` |
| Trails | `trailsSelectors.ts` |

Respeite os nomes existentes no projeto.

Se surgir um novo domínio, crie o arquivo correspondente seguindo a organização já utilizada.

**Importante:** selectors não atualizam o estado. Eles apenas leem e derivam informações.

---

# 6. Como gerenciar o estado dentro dos componentes?

Nem todo estado precisa estar no Redux.

O desenvolvedor deve saber diferenciar estado de domínio de estado exclusivamente visual.

## 6.1. Estado que deve ficar no Redux

Exemplos:

- Perfil do jogador.
- Progresso.
- Conquistas.
- Respostas de perguntas.
- Estado das trilhas.
- Informações compartilhadas por diferentes componentes.

Essas informações representam o estado da aplicação.

## 6.2. Estado que deve permanecer no componente

Exemplos:

- Modal aberto ou fechado.
- Input temporário.
- Hover.
- Animação.
- Estado visual de um botão.
- Controle de elementos exclusivamente visuais.

Exemplo:

```tsx
const [isModalOpen, setIsModalOpen] = useState(false);
```

Não existe necessidade de criar um reducer apenas para controlar a abertura de um modal utilizado por um único componente.

## 6.3. Regra para decidir

Pergunte:

1. Essa informação representa uma regra ou informação do domínio?
2. Outros componentes precisam acessar essa informação?
3. Essa informação precisa ser compartilhada ou gerenciada globalmente?

Se sim, avalie o Redux.

Se representa apenas um comportamento visual local, mantenha no componente.

Não mova todos os `useState` para o Redux.

---

# 7. Async Actions: padrão obrigatório para inicialização de páginas

Toda página nova deve avaliar a necessidade de uma função de inicialização.

O padrão de nomenclatura estabelecido é:

```text
initialize<NOME_DA_PAGINA>Page
```

Exemplos:

```ts
initializeAchievementsPage
initializeDailyVersePage
initializePlayerProfilePage
```

O objetivo dessa função é centralizar a preparação dos dados necessários para a página funcionar.

## 7.1. Onde criar?

Todas as funções de inicialização devem ficar em:

```text
src/asyncActions/
```

Exemplo:

```text
src/asyncActions/
├── initializeAchievementsPage.ts
├── initializeDailyVersePage.ts
└── InitializeProfilePage.ts
```

Respeite a nomenclatura e os padrões de importação já utilizados no projeto.

Ao criar uma nova página, utilize o padrão de nome:

```text
initialize<NOME_DA_PAGINA>Page.ts
```

## 7.2. O que uma initializePage deve fazer?

A função de inicialização deve ser responsável por:

1. Receber os parâmetros necessários para inicializar a página.
2. Obter os dados necessários, utilizando Services quando houver comunicação externa.
3. Preparar ou transformar os dados necessários para o domínio.
4. Disparar as actions dos reducers responsáveis.
5. Garantir que o estado necessário esteja disponível para os componentes consumirem.

A função deve centralizar a inicialização da página.

O componente não deve precisar conhecer todos os passos necessários para preparar os dados.

## 7.3. Exemplo baseado no projeto atual

Considere a implementação existente:

```ts
import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  populatePlayerProfile,
} from '../store/reducers/playerReducer';

import { INITIAL_USER } from '../../constants';

import type { UserProfile } from '../../types';

export const initializePlayerProfilePage = createAsyncThunk(
  'player/populatePlayerProfile',
  async (playerId: string, { dispatch }) => {
    const mockProfileData: UserProfile = {
      ...INITIAL_USER,
      name: playerId
        ? `Player_${playerId}`
        : INITIAL_USER.name,
    };

    const profileResponse = new Response(
      JSON.stringify(mockProfileData),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const profileData: UserProfile =
      await profileResponse.json();

    dispatch(populatePlayerProfile(profileData));
  }
);
```

Essa função representa o padrão de inicialização de uma página.

Observe suas responsabilidades:

- Recebe o identificador do jogador.
- Prepara os dados do perfil.
- Obtém os dados.
- Dispara a action `populatePlayerProfile`.
- Atualiza o estado global através do reducer `playerReducer`.

O componente não precisa implementar essas operações.

## 7.4. Como criar uma nova initializePage?

Imagine que estamos criando uma nova página chamada `Achievements`.

Arquivo:

```text
src/asyncActions/initializeAchievementsPage.ts
```

Exemplo conceitual:

```ts
import { createAsyncThunk } from '@reduxjs/toolkit';

import {
  populateAchievements,
} from '../store/reducers/achievementsReducer';

import { getAchievements } from '../services/achievementsService';

export const initializeAchievementsPage = createAsyncThunk(
  'achievements/initializePage',
  async (_, { dispatch }) => {
    const achievements = await getAchievements();

    dispatch(populateAchievements(achievements));
  }
);
```

Nesse exemplo:

1. A página solicita sua inicialização.
2. A Async Action chama o Service.
3. O Service retorna os dados.
4. A Async Action dispara a action do reducer.
5. O Redux recebe os dados.
6. Os componentes acessam os dados através dos selectors.

O exemplo pressupõe que o Service e a action de atualização já tenham sido implementados.

## 7.5. Como o componente deve utilizar a initializePage?

O componente responsável pela página deve disparar a função de inicialização.

Exemplo:

```tsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  initializeAchievementsPage,
} from '../../asyncActions/initializeAchievementsPage';

import {
  selectCompletedAchievements,
} from '../../store/selectors/achievementsSelectors';

function AchievementsPage() {
  const dispatch = useDispatch();

  const achievements = useSelector(
    selectCompletedAchievements
  );

  useEffect(() => {
    dispatch(initializeAchievementsPage());
  }, [dispatch]);

  return (
    <div>
      {achievements.map(achievement => (
        <div key={achievement.id}>
          {achievement.name}
        </div>
      ))}
    </div>
  );
}
```

O componente deve:

- Solicitar a inicialização.
- Consumir os dados através dos selectors.
- Renderizar a interface.

Ele não deve implementar o processo de obtenção ou preparação dos dados.

**Atenção:** se a página puder ser montada novamente, verifique se a inicialização deve ocorrer novamente ou se existe alguma condição para evitar carregamentos desnecessários. Não implemente essa decisão sem analisar o comportamento esperado da funcionalidade.

---

# 8. Quando criar uma Async Action?

Não crie uma Async Action apenas porque existe um evento de clique.

Ela deve ser criada quando existir uma operação assíncrona ou um workflow que precise ser centralizado.

Exemplos:

| Necessidade | Async Action? |
|---|---|
| Inicializar uma página | Sim, quando houver workflow de inicialização |
| Buscar dados de uma API | Sim |
| Carregar informações de um perfil | Sim |
| Buscar perguntas de um quiz | Sim |
| Executar múltiplas operações assíncronas relacionadas | Sim |
| Atualizar um estado de maneira síncrona | Não necessariamente |
| Abrir um modal | Não |
| Alterar uma propriedade simples do estado | Não necessariamente |

## 8.1. Como organizar uma Async Action?

A Async Action deve orquestrar o workflow.

Quando existir comunicação externa, utilize o Service responsável.

Exemplo de organização:

```text
Component
   |
   v
Async Action
   |
   v
Service
   |
   v
API / External Source
   |
   v
Async Action
   |
   v
Reducer Action
   |
   v
Redux State
   |
   v
Selector
   |
   v
Component
```

Não coloque chamadas HTTP dentro dos reducers.

Não deixe a lógica de orquestração espalhada por vários componentes.

---

# 9. Services: quando utilizar?

Services devem concentrar a comunicação com fontes externas.

Exemplos:

- Requisições HTTP.
- Integrações com APIs.
- Persistência.
- Acesso a serviços externos.
- Operações de obtenção de dados.

Organização:

```text
src/
├── asyncActions/
│
├── services/
│   ├── achievementsService.ts
│   ├── playerService.ts
│   └── questionsService.ts
│
└── store/
```

Os nomes são ilustrativos: antes de criar um novo Service, verifique a organização existente.

## 9.1. Separação de responsabilidades

O Service não deve:

- Conhecer componentes.
- Renderizar elementos.
- Controlar modais.
- Manipular diretamente a UI.
- Disparar decisões visuais.

A Async Action é responsável por orquestrar a operação e atualizar o Redux através das actions apropriadas.

---

# 10. Como desenvolver uma página nova?

Toda página nova deve seguir uma sequência padronizada.

Considere como exemplo a implementação de uma página chamada `Leaderboard`.

## Passo 1 — Identificar o domínio

Antes de escrever código, identifique:

- Quais informações a página precisa?
- Quais dessas informações já existem no Redux?
- Qual reducer é responsável por elas?
- Existem regras que precisam ser reutilizadas?

Se o domínio já existir, reutilize o reducer.

Se representar um domínio realmente novo, avalie a criação de um reducer.

## Passo 2 — Criar ou ajustar o estado

Se a página precisar armazenar novas informações globais, adicione-as ao reducer responsável.

Exemplo conceitual:

```ts
interface LeaderboardState {
  players: Player[];
}
```

Não crie estados duplicados para informações que já são controladas por outro domínio.

## Passo 3 — Criar as actions necessárias

Identifique quais operações podem atualizar o estado.

Exemplo:

```ts
populateLeaderboard
updateLeaderboard
```

Implemente-as no reducer correspondente.

## Passo 4 — Criar os selectors

Identifique quais informações os componentes precisam consumir.

Exemplo:

```ts
selectLeaderboardPlayers
selectLeaderboardTopPlayer
selectLeaderboardPosition
```

Crie os selectors no arquivo correspondente ao domínio.

## Passo 5 — Criar o Service, quando necessário

Se a página precisar obter informações externas, implemente ou reutilize o Service responsável.

Não coloque a comunicação externa dentro do componente.

## Passo 6 — Criar a initializePage

Crie:

```text
src/asyncActions/initializeLeaderboardPage.ts
```

Utilize `createAsyncThunk` e siga o padrão existente de inicialização.

A função deve preparar os dados necessários e atualizar o Redux através das actions apropriadas.

## Passo 7 — Criar os componentes

Organize os componentes dentro de:

```text
src/components/
```

Exemplo:

```text
src/components/Leaderboard/
├── LeaderboardPage.tsx
├── LeaderboardHeader.tsx
├── LeaderboardList.tsx
└── LeaderboardItem.tsx
```

Os componentes devem consumir selectors e disparar actions quando necessário.

Não devem implementar regras de negócio que pertencem ao domínio.

## Passo 8 — Conectar a página ao Redux

A página deve disparar a inicialização e os componentes devem consumir os dados necessários.

Exemplo:

```tsx
function LeaderboardPage() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(initializeLeaderboardPage());
  }, [dispatch]);

  return (
    <main>
      <LeaderboardHeader />
      <LeaderboardList />
    </main>
  );
}
```

## Passo 9 — Validar a implementação

Antes de considerar a página pronta:

- Verifique se o estado está sendo atualizado corretamente.
- Verifique se os selectors retornam os dados esperados.
- Verifique se a inicialização funciona.
- Verifique se os componentes estão consumindo o Redux corretamente.
- Verifique se não existem regras de negócio duplicadas.
- Execute os testes e as verificações existentes no projeto.

---

# 11. Como desenvolver componentes pai e filhos?

A aplicação possui páginas divididas em componentes menores.

Essa divisão deve continuar sendo utilizada.

Entretanto, dividir a interface em componentes não significa distribuir as regras de negócio entre eles.

## 11.1. Componentes pai

O componente pai deve ser responsável principalmente por:

- Composição da página.
- Organização dos componentes filhos.
- Inicialização da página, quando aplicável.
- Coordenação de interações que realmente pertencem à composição da UI.

Evite colocar no componente pai:

- Cálculos complexos.
- Regras de progressão.
- Regras de conclusão.
- Transformações complexas de dados.
- Regras de negócio compartilhadas.

Se a lógica pertence ao domínio, utilize reducers, selectors ou Async Actions.

## 11.2. Componentes filhos

Os componentes filhos devem ser responsáveis principalmente pela apresentação e interação.

Exemplo:

```tsx
function PlayerProfile() {
  const profile = useSelector(selectPlayerProfile);

  return (
    <section>
      <ProfileHeader profile={profile} />
      <ProfileStatistics />
      <ProfileAchievements />
    </section>
  );
}
```

Cada filho pode consumir diretamente os selectors necessários.

Não é obrigatório que o componente pai obtenha todos os dados e repasse tudo através de props.

A escolha deve seguir a responsabilidade de cada componente.

## 11.3. Quando utilizar props?

Utilize props quando o dado representa uma informação necessária para a composição ou apresentação de um componente.

Não utilize props para transportar grandes quantidades de informações entre vários níveis de componentes quando o dado já pertence ao estado global.

Evite também criar dependências desnecessárias entre componentes.

---

# 12. Convenções de nomenclatura

Os nomes devem indicar claramente a responsabilidade do arquivo, função ou variável.

## Reducers

Actions devem utilizar nomes que representem operações de domínio.

Exemplos:

```ts
populatePlayerProfile
updatePlayerPoints
completeAchievement
populateQuestions
```

## Selectors

Devem começar com `select`.

Exemplos:

```ts
selectPlayerProfile
selectPlayerProgress
selectCompletedAchievements
selectCurrentTrail
```

## Async Actions

Devem utilizar nomes que indiquem a operação assíncrona.

Para inicialização de páginas, seguir o padrão:

```ts
initializeAchievementsPage
initializeDailyVersePage
initializePlayerProfilePage
```

## Services

Devem utilizar nomes que identifiquem o domínio e a operação.

Exemplos:

```ts
getPlayerProfile
getAchievements
getQuestions
```

Tanto services da pasta dev como da pasta prod. devem usar o mesmo nome de função, seguindo nomes que identifiquem o domínio e a operação

Exemplos bons:

```ts
dev/getPlayerProfile e prod/getPlayerProfile
dev/getAchievements e dev/getAchievements
```
---

Exemplos ruins:

```ts
dev/getPlayerProfile e prod/viewPlayerProfile
dev/viewAchievements e prod/getAchievements
```

---

# 13. Erros que devem ser evitados

Os seguintes padrões não devem ser utilizados:

### Erro 1 — Implementar regras de negócio diretamente no componente

```tsx
const progress = completedLessons.length / totalLessons;
```

Se representa uma regra de domínio, deve ser extraída para um selector.

### Erro 2 — Duplicar cálculos em componentes diferentes

```tsx
// Component A
const completed = items.filter(item => item.completed);

// Component B
const completed = items.filter(item => item.completed);
```

Centralize a regra em um selector.

### Erro 3 — Fazer chamadas HTTP no componente

```tsx
useEffect(() => {
  fetch('/api/player')
    .then(response => response.json())
    .then(data => {
      // Atualizar dados
    });
}, []);
```

O workflow deve ser centralizado na Async Action, com comunicação externa através do Service.

### Erro 4 — Colocar operações assíncronas no reducer

Reducers devem ser síncronos.

### Erro 5 — Criar um reducer para cada componente

Reducers representam domínios, não elementos visuais.

### Erro 6 — Colocar todo estado local no Redux

Estados exclusivamente visuais devem permanecer nos componentes.

### Erro 7 — Criar uma Async Action para qualquer interação

Uma simples atualização síncrona pode ser realizada diretamente através de uma action do reducer.

### Erro 8 — Fazer o componente conhecer a implementação interna do Redux

Evite espalhar acessos diretos a estruturas complexas do estado.

Prefira selectors.

---

# 14. Checklist obrigatório antes de abrir um Pull Request

Todo desenvolvedor deve validar os seguintes pontos:

## Redux

- [ ] Verifiquei se já existe um reducer responsável pelo domínio.
- [ ] Evitei duplicação de informações no estado.
- [ ] Criei ou reutilizei as actions apropriadas.
- [ ] Mantive os reducers síncronos e sem efeitos colaterais.

## Selectors

- [ ] Verifiquei se já existe um selector equivalente.
- [ ] Extraí cálculos e regras de derivação do estado.
- [ ] Evitei implementar regras de domínio nos componentes.
- [ ] Utilizei memoização quando apropriado.

## Async Actions

- [ ] Verifiquei se a operação precisa ser assíncrona.
- [ ] Centralizei a orquestração.
- [ ] Criei ou reutilizei a initializePage quando aplicável.
- [ ] Evitei espalhar workflows entre componentes.

## Services

- [ ] Centralizei a comunicação externa.
- [ ] Reutilizei Services existentes quando possível.
- [ ] Evitei chamadas externas diretamente nos componentes e reducers.

## Components

- [ ] Mantive os componentes focados em apresentação e interação.
- [ ] Mantive estados exclusivamente visuais localmente.
- [ ] Evitei duplicação de regras de negócio.
- [ ] Evitei componentes pai excessivamente responsáveis.
- [ ] Utilize selectors para consumir informações derivadas.

## Qualidade

- [ ] Preservei o comportamento funcional existente.
- [ ] Atualizei ou adicionei testes quando necessário.
- [ ] Executei os testes existentes.
- [ ] Executei o TypeScript/typecheck.
- [ ] Executei o lint.

---

# 15. Resumo: fluxo de desenvolvimento

Sempre que começar uma nova funcionalidade, siga esta ordem:

```text
1. Entender a funcionalidade
          |
          v
2. Identificar o domínio responsável
          |
          v
3. Verificar reducers existentes
          |
          v
4. Criar ou atualizar o estado
          |
          v
5. Criar ou atualizar actions
          |
          v
6. Criar ou atualizar selectors
          |
          v
7. Criar ou reutilizar Services
          |
          v
8. Criar Async Action quando necessário
          |
          v
9. Criar os componentes
          |
          v
10. Conectar componentes ao Redux
          |
          v
11. Validar a implementação
          |
          v
12. Executar testes e verificações
```

---

# 16. Regra de ouro do projeto

Todo desenvolvedor deve seguir esta separação:

| Pergunta | Responsabilidade |
|---|---|
| Onde armazenar informações globais? | Reducer |
| Como atualizar informações globais? | Reducer Action |
| Como obter informações derivadas? | Selector |
| Como inicializar uma página? | Async Action |
| Como executar operações assíncronas? | Async Action |
| Onde realizar chamadas externas? | Service |
| Onde renderizar a interface? | Component |
| Onde controlar estados exclusivamente visuais? | Component |

**O princípio mais importante:**

Os componentes não devem ser responsáveis por conhecer e implementar todas as regras necessárias para uma funcionalidade funcionar.

Eles devem consumir as informações preparadas pelo Redux, disparar as operações necessárias e apresentar os resultados ao usuário.

A lógica de domínio deve estar centralizada, organizada e reutilizável.

O objetivo é que qualquer desenvolvedor, independentemente do nível de experiência, consiga entender onde implementar uma nova funcionalidade, como integrá-la à aplicação e como manter a arquitetura consistente com o restante do projeto.