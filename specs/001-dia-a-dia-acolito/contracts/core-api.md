# Contract: API pública de `src/core`

Interfaces que a camada `game/` (Phaser) pode chamar. Todas as funções são **puras** ou recebem
suas dependências (Clock, StorageAdapter) por parâmetro. `src/core` não importa Phaser, DOM nem
Capacitor. Tipos em [data-model.md](../data-model.md).

## liturgy

```ts
getLiturgicalYear(date: IsoDate): LiturgicalYear
getCelebration(date: IsoDate): Celebration            // exatamente 1 por data, qualquer ano 1900–2199
getReadings(c: Celebration): Readings                 // nunca lança; se faltar dado → simplification=true
isPreceptDay(date: IsoDate): boolean
```
Garantias: determinístico; sem rede; testado contra tabela de datas de referência 2026–2035
(Páscoa, Cinzas, Pentecostes, Corpus Christi, Advento, Natal, Aparecida, Epifania/Ascensão
transferidas).

## marking

```ts
getBooks(): Book[]
requiredRibbons(c: Celebration): RibbonRequirement[]
evaluateMarking(reqs: RibbonRequirement[], m: Marking): MarkingResult   // reqs = requiredRibbons(c) ou dados do treino
referenceMarking(reqs, celebrationId, date): Marking                    // solução de referência
```
Garantias: `evaluateMarking` com as primeiras seções aceitas de cada requisito → score 100;
fita ausente → `correct: false`.

## training

```ts
initialTraining(): TrainingState
advanceTraining(s: TrainingState, event: TrainingEvent, defs: TrainingStepDef[]): { state, advanced: boolean, feedback?: string[] }
isTrainingComplete(s: TrainingState): boolean
// defs = src/data/training.json (passos com condição de conclusão)
```

## messages

```ts
collectTriggered(ctx: GameContext, defs: MessageDef[], save: GameSave): ChatMessage[]
reply(save: GameSave, messageId: string, replyId: string): { save: GameSave, effects: Effect[] }
expireMessages(save: GameSave, now: IsoDateTime): GameSave
```

## agenda

```ts
buildDay(date: IsoDate, c: Celebration, save: GameSave): GameDay   // compromissos base + efeitos
completeCommitment(day: GameDay, id: string): GameDay
closeDay(day: GameDay, save: GameSave): { day: GameDay, summary: DaySummary }
```

## progress

```ts
effectiveDate(clock: Clock, save: GameSave): IsoDate
updateCampaign(save: GameSave, date: IsoDate): GameSave          // transições de fase
daysAbsent(save: GameSave, today: IsoDate): number
completeTraining(save: GameSave, date: IsoDate): GameSave         // US1: treino → preparacao | campanha
setOutfit(save: GameSave, outfit: Outfit): GameSave
newSave(): GameSave
migrate(raw: unknown, defaults: () => GameSave): GameSave         // lança SaveError se irreparável
loadGame(storage): Promise<{ save: GameSave, status: 'new' | 'loaded' | 'recovered' }>
saveGame(storage: StorageAdapter, save: GameSave): Promise<void>
```

## clock / platform

```ts
interface Clock { today(): IsoDate; now(): IsoDateTime }
class DeviceClock implements Clock
class SimulatedClock implements Clock   // usado só em DEV e em testes

interface StorageAdapter { get(key: string): Promise<string | null>; set(key: string, v: string): Promise<void> }
```

## Eventos de UI (game → core)

A camada Phaser traduz input em chamadas acima; não guarda regra de jogo. Eventos que a UI emite:
`interact(objectId)`, `placeRibbon(ribbon, book, sectionId)`, `confirmMarking()`,
`replyMessage(msgId, replyId)`, `confirmDaySummary()`.
