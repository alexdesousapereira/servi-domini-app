# Data Model: Servi Domini — O Dia a Dia de um Acólito

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

Tipos descritos em notação TypeScript simplificada. `IsoDate` = string `AAAA-MM-DD` (data local,
sem hora). Formatos de arquivo em [contracts/content-schemas.md](./contracts/content-schemas.md) e
[contracts/save-format.md](./contracts/save-format.md).

## 1. Liturgia (calculado + dados estáticos)

### LiturgicalYear
| Campo | Tipo | Regra |
|-------|------|-------|
| startAdvent | IsoDate | 1º domingo do Advento (domingo mais próximo de 30/nov) |
| endChristKing | IsoDate | Cristo Rei = domingo anterior ao Advento seguinte (o ano termina no sábado depois dele) |
| sundayCycle | `'A' \| 'B' \| 'C'` | (ano civil em que termina) mod 3: 1→A, 2→B, 0→C |
| weekdayCycle | `'I' \| 'II'` | ano civil em que termina ímpar → I, par → II |
| easter | IsoDate | algoritmo gregoriano |

### Celebration (resultado de `getCelebration(date)`)
| Campo | Tipo | Regra |
|-------|------|-------|
| date | IsoDate | |
| id | string | ex.: `advento-1-domingo`, `n-sra-aparecida`, `to-semana-14-terca` |
| name | string | pt-BR, ex.: "1º Domingo do Advento" |
| season | `advento \| natal \| quaresma \| triduo \| pascoa \| comum` | |
| rank | `solenidade \| domingo \| festa \| memoria \| memoria-facultativa \| feria` | precedência NUALC 59 |
| color | `branco \| vermelho \| verde \| roxo \| rosa \| preto` | |
| isPrecept | boolean | todo domingo + 1/jan, Corpus Christi, 8/dez, 25/dez (R3) |
| hasMass | boolean | false só na Sexta-feira Santa (Celebração da Paixão) e Sábado Santo diurno |
| readingsKey | string | chave no lecionário |
| lectionaryVolume | `dominical \| semanal \| santoral` | |
| simplification | boolean | true quando o dado é simplificação de jogo (FR-011) |

Validação: exatamente uma celebração principal por data; memórias facultativas podem ser listadas
em `optionalMemorials[]` sem alterar a principal.

### Readings
| Campo | Tipo |
|-------|------|
| key | string |
| firstReading | `ReadingRef` |
| psalm | `ReadingRef` |
| secondReading? | `ReadingRef` (só domingos/solenidades) |
| gospel | `ReadingRef` |

`ReadingRef = { ref: string /* "Is 2,1-5" */, title: string, summary: string }`

### SanctoralEntry (dados: `santoral-br.json`)
`{ id, name, month, day, rank, color, isPrecept?, transferToSunday?, readingsKey? }`

## 2. Livros e marcação

### Book / Section (dados: `books/missal.json`, volumes do lecionário)
- `Book = { id: 'missal' | 'lec-dominical' | 'lec-semanal' | 'lec-santoral', name, sections: Section[] }`
  — mapeamento: `Celebration.lectionaryVolume = X` ↔ `Book.id = 'lec-' + X`.
- `Section = { id, label, page, group }` — ex.: `{ id:'prefacio-advento-1', label:'Prefácio do Advento I', page: 412, group:'prefacio' }`

### RibbonRequirement (derivado da Celebration por `requiredRibbons(celebration)`)
| Campo | Tipo | Exemplo |
|-------|------|---------|
| ribbon | `proprio \| ordinario \| prefacio \| oracao-eucaristica \| bencao \| leituras` | |
| book | Book.id | `missal` |
| accepted | string[] (Section.id) | `['prefacio-advento-1','prefacio-advento-2']` |
| explanation | string | por que essas seções |

### Marking (feita pelo jogador)
`{ celebrationId, date, placements: { ribbon, book, sectionId }[] }`

### MarkingResult (saída de `evaluateMarking`)
`{ score: 0..100, perRibbon: { ribbon, correct: boolean, chosen?, accepted[], explanation }[] }`

Regras: fita ausente = incorreta; volume do lecionário errado = todas as leituras incorretas;
score = % de fitas corretas.

## 3. Treino

### TrainingState
`{ step: TrainingStepId, completedSteps: TrainingStepId[], attempts: Record<TrainingStepId, number>, seen: string[] }`
(`seen` = objetos já vistos no passo atual, para condições "interagir com todos"; `step = 'concluido'` ao final.)

Steps (máquina de estados linear): `chegada → conhecer-heliara → sacristia-veste → objetos-liturgicos
→ missal-intro → marcar-exemplo → lecionario-intro → marcar-leituras-exemplo → conclusao`.
Transição só avança com a condição do passo satisfeita; erros incrementam `attempts` e não
retrocedem (FR-006).

## 4. Mensagens

### MessageDef (dados: `messages/*.json`)
| Campo | Tipo |
|-------|------|
| id | string |
| author | `heliara \| padre \| acolito-*` |
| text | string (aceita `{celebracao}`, `{hora}`) |
| trigger | `Trigger` |
| replies? | `{ id, text, effects: Effect[] }[]` |
| deadlineHours? | number |
| onNoReply? | `Effect[]` |
| once? | boolean |

`Trigger = { on: 'afterTraining' | 'dayStart' | 'missedCommitment' | 'absence' | 'markingResult', when?: Condition }`
`Condition` = objeto declarativo (ex.: `{ weekday: 0 }`, `{ isPrecept: true }`, `{ daysAbsentGte: 3 }`, `{ scoreLt: 50 }`).
`Effect = { type: 'addCommitment' | 'setFlag' | 'sendMessage', ... }`

### ChatMessage (instância no save)
`{ id, defId, author, text, at: IsoDateTime, replied?: replyId, status: 'unread' | 'read' | 'awaiting' | 'answered' | 'expired' }`

## 5. Agenda e dia

### Commitment
| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | |
| date | IsoDate | |
| time | `HH:MM` | horários de missa da paróquia definidos em dados |
| kind | `missa \| tarefa` | |
| celebrationId? | string | |
| mandatory | boolean | true em domingo/preceito |
| status | `pendente \| cumprido \| faltou` | |

Transições: `pendente → cumprido` (jogador conclui a atividade) | `pendente → faltou` (fim do dia).

### GameDay
`{ date, celebrationId, commitments: Commitment[], startedAt, closed: boolean, summary?: DaySummary }`

### DaySummary
`{ massesServed, massesMissed, avgMarkingScore, messagesAnswered, messagesMissed }`

## 6. Progresso e campanha

### Campaign
| Campo | Tipo | Regra |
|-------|------|-------|
| phase | `treino \| preparacao \| campanha \| encerrada \| livre` | |
| trainingCompletedOn? | IsoDate | |
| campaignStart? | IsoDate | 1º Advento após o treino |
| campaignEnd? | IsoDate | Cristo Rei do mesmo ano litúrgico |
| lastPlayedDate? | IsoDate | dia efetivo nunca é anterior a este |

Transições: `treino → preparacao` (treino concluído, antes do Advento) → `campanha` (data ≥
campaignStart) → `encerrada` (resumo do dia de Cristo Rei confirmado; mostra Ending) → `livre`.
Se o treino terminar exatamente num 1º domingo do Advento, vai direto para `campanha`.

Dia efetivo: `effectiveDate = max(clock.today(), lastPlayedDate)`; se existe `GameDay` aberto, ele
é o dia corrente até ser fechado.

### Character / Location (dados de mundo)
- `Character = { id, name, sprite, outfit?: 'comum' | 'acolito' }`
- `Location = { id: 'exterior' | 'nave' | 'presbiterio' | 'sacristia' | 'casa', map: string, spawns, interactables[] }`
  — `nave` e `presbiterio` são áreas distintas do **mesmo** mapa (`nave.tmj`); os demais têm mapa
  próprio.
- Convenção de dia da semana em todo o projeto: `0 = domingo … 6 = sábado`.

### GameSave
Documento raiz: `{ schemaVersion, campaign, training, currentDay?, history: DaySummary-by-date,
messages: ChatMessage[], flags: Record<string, boolean|number|string>, player: { outfit, location, x, y }, stats }`
— ver [save-format.md](./contracts/save-format.md).
