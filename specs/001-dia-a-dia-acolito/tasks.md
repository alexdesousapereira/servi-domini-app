---

description: "Task list for Servi Domini — O Dia a Dia de um Acólito"
---

# Tasks: Servi Domini — O Dia a Dia de um Acólito

**Input**: Design documents from `/specs/001-dia-a-dia-acolito/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Incluídos para `src/core` e `src/data` — exigidos pela constituição (princípio III:
regras puras com testes automatizados; bug → teste de regressão). Cenas Phaser são validadas
manualmente pelo [quickstart.md](./quickstart.md).

**Organization**: Tarefas agrupadas por história de usuário (US1–US4 da spec).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: US1 Treino · US2 Marcação · US3 Mensagens · US4 Agenda/campanha
- Caminhos relativos à raiz do repositório (projeto único, ver plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: projeto rodando no PC com testes configurados

- [x] T001 Instalar Node.js LTS no PC e registrar a versão em `.nvmrc` (pré-requisito, research R10)
- [x] T002 Inicializar projeto Vite + TypeScript (strict) com `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- [x] T003 Adicionar Phaser 3.x e criar `src/main.ts` com `Phaser.Game` 384×216, `pixelArt: true`, escala FIT inteira, paisagem (research R8)
- [x] T004 [P] Configurar Vitest em `vite.config.ts` e script `npm test`; criar `tests/core/` e `tests/data/`
- [ ] T005 [P] Configurar ESLint + Prettier com regra `no-restricted-imports` proibindo `phaser`, DOM e `@capacitor/*` em `src/core/**` (constituição III) em `eslint.config.js` — *parcial: ESLint ok, Prettier pendente*
- [x] T006 [P] Criar estrutura de pastas do plan.md: `src/core/`, `src/data/`, `src/game/{scenes,entities,ui,devtools}/`, `src/platform/`, `public/assets/{sprites,tilesets,maps,ui,audio}/`
- [x] T007 [P] Escrever `README.md` com comando único para rodar no PC, testar e buildar (constituição II)
- [ ] T008 Criar cenas `src/game/scenes/BootScene.ts`, `PreloadScene.ts`, `TitleScene.ts` (título "Servi Domini" + botões Novo jogo/Continuar) — validar V0 do quickstart — *parcial: Boot gera a arte provisória; PreloadScene entra com a arte final*
- [ ] T009 Instalar Android Studio + SDK e configurar `ANDROID_HOME` (pré-requisito do gate de build Android da constituição)
- [ ] T010 Configurar Capacitor (`capacitor.config.ts`, `npx cap add android`) e script `npm run build:android` (build web + `cap sync` + `gradlew assembleDebug`) em `package.json`

**Gate em todo checkpoint** (constituição, Quality Gates): `npm test` passa, jogo roda no PC e
`npm run build:android` termina sem erros.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: relógio, save, movimento, diálogo e mapa da igreja — usados por todas as histórias

**⚠️ CRITICAL**: nenhuma história começa antes desta fase

### Tests (escrever primeiro, devem falhar)

- [x] T011 [P] Testes de `Clock`/`SimulatedClock` em `tests/core/clock.test.ts`
- [x] T012 [P] Testes de save: `newSave`, ida e volta JSON, `migrate` de fixture v1, save corrompido → `SaveError` em `tests/core/progress/save.test.ts` (contracts/save-format.md regras 4–5)

### Implementation

- [x] T013 [P] Definir tipos compartilhados (`IsoDate`, `IsoDateTime`, enums) em `src/core/types.ts` conforme data-model.md
- [x] T014 [P] Implementar `Clock`, `DeviceClock`, `SimulatedClock` em `src/core/clock.ts` (contracts/core-api.md §clock)
- [x] T015 Implementar `GameSave`, `newSave` e `schemaVersion: 1` em `src/core/progress/save.ts` (data-model.md GameSave; Character.outfit ∈ `comum | acolito`; Location.id ∈ data-model §6)
- [x] T016 Implementar `migrate` e cópia `save.bak` em `src/core/progress/migrations.ts` (contracts/save-format.md)
- [ ] T017 [P] Implementar `StorageAdapter` (localStorage no PC; Capacitor Preferences no mobile) em `src/platform/storage.ts` — *parcial: localStorage pronto; Preferences junto com T010*
- [x] T018 [P] Implementar detecção de toque/orientação em `src/platform/device.ts`
- [x] T019 Implementar `loadGame`/`saveGame` com autosave em `src/core/progress/save.ts` usando o adapter
- [x] T020 [P] Criar `Player` com movimento 4 direções (WASD/setas) e colisão em `src/game/entities/Player.ts`
- [x] T021 [P] Criar joystick virtual + botão de ação (alvos ≥ 44 pt, só em toque) em `src/game/ui/TouchControls.ts` (research R9)
- [x] T022 [P] Criar `DialogBox` (texto pt-BR, avançar por toque/clique/E, escolhas) em `src/game/ui/DialogBox.ts`
- [ ] T023 [P] Criar `Interactable` e `Npc` em `src/game/entities/Interactable.ts` e `src/game/entities/Npc.ts` — *parcial: interação implementada dentro de WorldScene; extrair quando houver mais NPCs*
- [ ] T024 [P] Criar tileset placeholder 16×16 e mapas Tiled do exterior, nave+presbitério e sacristia em `public/assets/maps/{exterior,nave,sacristia}.tmj` com base em `requisitos/igreja.png` e `requisitos/igreja-dentro.png` — *parcial: mapas provisórios em src/data/maps/*.json (grade de caracteres); Tiled entra com a arte final*
- [ ] T025 [P] Criar sprites placeholder de Alex (comum e acólito), Heliara e padre em `public/assets/sprites/` — *parcial: sprites provisórios gerados por código em src/game/textures.ts*
- [x] T026 Criar `WorldScene` que carrega mapas, troca de local por portas e câmera seguindo Alex em `src/game/scenes/WorldScene.ts`
- [x] T027 Criar loader de dados JSON e de diálogos em `src/game/content.ts` e validador de diálogos em `tests/data/dialogs.test.ts` (contracts/content-schemas.md §dialogs)

**Checkpoint**: Alex anda pela igreja no PC (teclado) e no modo toque do navegador; save funciona.

---

## Phase 3: User Story 1 - Treino inicial de acólito (Priority: P1) 🎯 MVP

**Goal**: jogo novo → treino guiado completo com Heliara → Alex aprovado como acólito.

**Independent Test**: quickstart V1 — novo jogo no PC, treino do início ao fim, erro com
nova tentativa, recarregar e treino continua concluído.

### Tests for User Story 1

- [x] T028 [P] [US1] Testes da máquina de estados do treino (ordem dos passos, erro não retrocede, conclusão) em `tests/core/training/steps.test.ts`
- [x] T029 [P] [US1] Testes de `evaluateMarking` com celebração de exemplo do treino (100 quando certo; fita ausente = incorreta) em `tests/core/marking/evaluate.test.ts`
- [x] T030 [P] [US1] Validação de `training.json` e `books/missal.json` (ids únicos, páginas positivas) em `tests/data/training.test.ts`
- [x] T031 [P] [US1] Testes de `completeTraining` (vai para `preparacao`; vai direto para `campanha` se a data é 1º domingo do Advento; calcula início/fim da campanha) e `setOutfit` em `tests/core/progress/campaign.test.ts`

### Implementation for User Story 1

- [x] T032 [P] [US1] Implementar `initialTraining`/`advanceTraining`/`isTrainingComplete` em `src/core/training/steps.ts` (data-model.md TrainingState.step: sequência fixa do §3; TrainingState.attempts)
- [x] T033 [P] [US1] Implementar livros e seções em `src/core/marking/books.ts` (data-model.md Book.id ∈ `missal | lec-dominical | lec-semanal | lec-santoral`; Section.page)
- [x] T034 [US1] Implementar `evaluateMarking` em `src/core/marking/evaluate.ts` (data-model.md MarkingResult.score 0..100 = % de fitas corretas; RibbonRequirement.ribbon ∈ enum do §2; RibbonRequirement.accepted pode ter várias seções)
- [x] T035 [P] [US1] Escrever conteúdo `src/data/books/missal.json` e volumes do lecionário (seções com páginas do jogo) conforme contracts/content-schemas.md
- [x] T036 [P] [US1] Escrever `src/data/training.json` e diálogos do treino em `src/data/dialogs/treino-*.json` (pt-BR, explicações dos erros)
- [x] T037 [P] [US1] Criar celebração fixa de exemplo do treino em `src/data/training-celebration.json` (marcada `simplification: true` — data-model.md Celebration.simplification)
- [x] T038 [US1] Criar `MarkingScene` (abrir livro, arrastar/tocar fitas nas seções, confirmar, mostrar resultado por fita) em `src/game/scenes/MarkingScene.ts`
- [x] T039 [US1] Implementar `completeTraining(save, date)` em `src/core/progress/campaign.ts` e `setOutfit(save, outfit)` em `src/core/progress/save.ts` (data-model.md Campaign.phase, Campaign.trainingCompletedOn, Campaign.campaignStart, Campaign.campaignEnd, Character.outfit)
- [x] T040 [US1] Troca de roupa na sacristia: armário chama `setOutfit(save, 'acolito')` do core e atualiza o sprite em `src/game/scenes/WorldScene.ts`
- [x] T041 [US1] Implementar diretor do treino (objetivos na HUD, gatilhos por local/objeto, Heliara guiando) em `src/game/TrainingDirector.ts` e `src/game/ui/Hud.ts`
- [x] T042 [US1] Implementar objetos litúrgicos interativos (missal, lecionário, galhetas, cálice) com diálogos explicativos em `src/data/dialogs/objetos.json`
- [x] T043 [US1] Conclusão do treino: chamar `completeTraining` do core, mostrar tela de aprovação e autosave em `src/game/scenes/WorldScene.ts` (nenhuma regra de fase na cena)
- [ ] T044 [US1] Validar quickstart V1 no PC (teclado e modo toque) e anotar tempo de treino (SC-001)

**Checkpoint**: MVP — treino jogável de ponta a ponta no PC.

---

## Phase 4: User Story 2 - Marcar o missal e o lecionário da missa do dia (Priority: P2)

**Goal**: liturgia real do dia → marcação das fitas → missa com consequências → avaliação.

**Independent Test**: quickstart V2 (`?data=2026-11-29`) e V5 (`npm test` com datas de referência).

### Tests for User Story 2

- [ ] T045 [P] [US2] Testes da Páscoa 2026–2035 em `tests/core/liturgy/easter.test.ts`
- [ ] T046 [P] [US2] Testes de `getLiturgicalYear` (Advento, Cristo Rei, ciclos) em `tests/core/liturgy/year.test.ts` (data-model.md LiturgicalYear.sundayCycle, LiturgicalYear.weekdayCycle, LiturgicalYear.startAdvent, LiturgicalYear.endChristKing)
- [ ] T047 [P] [US2] Testes de `getCelebration` com a tabela V5 do quickstart + transferências BR + precedência solenidade×domingo em `tests/core/liturgy/calendar.test.ts`
- [ ] T048 [P] [US2] Testes de `requiredRibbons` por tempo litúrgico (prefácios aceitos, volume do lecionário, 2ª leitura só quando existe) em `tests/core/marking/requirements.test.ts`
- [ ] T049 [P] [US2] Validação de `santoral-br.json` e lecionários (referências no formato `Livro cap,vers`, resumo ≤ 120 chars, `readingsKey` existente) em `tests/data/liturgy.test.ts`

### Implementation for User Story 2

- [ ] T050 [P] [US2] Implementar cálculo da Páscoa em `src/core/liturgy/easter.ts` (data-model.md LiturgicalYear.easter)
- [ ] T051 [US2] Implementar ciclo temporal (tempos, semanas do Tempo Comum, Semana Santa, Tríduo, datas móveis) em `src/core/liturgy/temporal.ts` (data-model.md Celebration.season, LiturgicalYear.sundayCycle, LiturgicalYear.weekdayCycle, LiturgicalYear.startAdvent, LiturgicalYear.endChristKing)
- [ ] T052 [US2] Confirmar no Diretório Litúrgico CNBB do ano a lista de preceitos e transferências do Brasil e registrar a fonte em `src/data/liturgy/FONTES.md` (research R3)
- [ ] T053 [P] [US2] Escrever `src/data/liturgy/santoral-br.json` (calendário geral + próprio do Brasil, incluindo N. Sra. Aparecida 12/out) conforme contracts/content-schemas.md
- [ ] T054 [US2] Implementar santoral, precedência (NUALC 59) e transferências em `src/core/liturgy/sanctoral.ts` (data-model.md Celebration.rank, Celebration.color, Celebration.isPrecept, Celebration.hasMass, SanctoralEntry.rank, SanctoralEntry.transferToSunday)
- [ ] T055 [US2] Implementar `getCelebration`/`isPreceptDay` em `src/core/liturgy/calendar.ts` (data-model.md Celebration.id, Celebration.lectionaryVolume, Celebration.readingsKey; uma celebração principal por data)
- [ ] T056 [P] [US2] Dados do lecionário fase 2: todos os domingos e solenidades anos A/B/C em `src/data/liturgy/lecionario/dominical.json` (data-model.md Readings.secondReading presente em domingos/solenidades)
- [ ] T057 [P] [US2] Dados do lecionário fase 3: férias de Advento, Natal, Quaresma e Páscoa em `src/data/liturgy/lecionario/semanal.json`
- [ ] T058 [US2] Implementar `getReadings` com fallback `simplification: true` em `src/core/liturgy/lectionary.ts` (data-model.md Celebration.simplification)
- [ ] T059 [US2] Implementar `requiredRibbons` em `src/core/marking/requirements.ts` (data-model.md RibbonRequirement.ribbon, RibbonRequirement.accepted, RibbonRequirement.explanation)
- [ ] T060 [US2] Estender `MarkingScene` para celebração do dia: cabeçalho com nome/tempo/cor, escolha de volume do lecionário, leituras com referência+resumo em `src/game/scenes/MarkingScene.ts`
- [ ] T061 [US2] Criar `MassScene` (sequência da missa; fita errada → atraso visível no momento correspondente; resultado final com explicações) em `src/game/scenes/MassScene.ts`
- [ ] T062 [US2] Criar painel de data simulada (`?data=` e painel) só em `import.meta.env.DEV` em `src/game/devtools/DatePanel.ts` (FR-027, research R6)
- [ ] T063 [US2] Criar `scripts/check-prod-build.mjs` (falha se `dist/` contém `DatePanel`/`SimulatedClock`) e encadear em `npm run build` (FR-027)
- [ ] T064 [US2] Validar quickstart V2 e V5 no PC

**Checkpoint**: US1 + US2 funcionam; o jogo prepara a missa do dia real.

---

## Phase 5: User Story 3 - Grupo de WhatsApp dos acólitos (Priority: P3)

**Goal**: celular no jogo com mensagens de Heliara, respostas por opção e efeito na agenda.

**Independent Test**: quickstart V3.

### Tests for User Story 3

- [ ] T065 [P] [US3] Testes do motor: gatilhos (`afterTraining`, `dayStart` com condição, `absence`), `once`, resposta gera efeitos, prazo expira e dispara `onNoReply` em `tests/core/messages/engine.test.ts`
- [ ] T066 [P] [US3] Validação de `messages/*.json` (todo `defId` existe; `trigger.on` válido; autores válidos) em `tests/data/messages.test.ts`

### Implementation for User Story 3

- [ ] T067 [US3] Implementar `collectTriggered`, `reply`, `expireMessages` em `src/core/messages/engine.ts` (data-model.md MessageDef.trigger, MessageDef.author, MessageDef.deadlineHours, MessageDef.once, MessageDef.replies, MessageDef.onNoReply, ChatMessage.status)
- [ ] T068 [P] [US3] Escrever mensagens de Heliara (boas-vindas pós-treino, escala, lembretes, avisos de preceito, reações a resultado) em `src/data/messages/heliara.json`
- [ ] T069 [P] [US3] Escrever mensagens de outros membros do grupo (padre, acólitos) em `src/data/messages/grupo.json` (FR-013)
- [ ] T070 [P] [US3] Criar ícone do celular com badge na HUD em `src/game/ui/Hud.ts`
- [ ] T071 [US3] Criar `PhoneScene` com conversa estilo app de mensagens (balões, horário, opções de resposta) em `src/game/scenes/PhoneScene.ts`
- [ ] T072 [US3] Aplicar efeito `addCommitment` em `src/core/agenda/agenda.ts` (data-model.md Commitment.kind, Commitment.time, Commitment.mandatory) — mínimo necessário para a confirmação aparecer na agenda
- [ ] T073 [US3] Validar quickstart V3 no PC

**Checkpoint**: US1–US3 funcionam independentemente.

---

## Phase 6: User Story 4 - Agenda do dia, domingos e dias de preceito (Priority: P4)

**Goal**: ciclo diário pela data real, preceitos obrigatórios, resumo, ausências e campanha
Advento → Cristo Rei com encerramento e modo livre.

**Independent Test**: quickstart V4.

### Tests for User Story 4

- [ ] T074 [P] [US4] Testes de `buildDay`/`completeCommitment`/`closeDay` (preceito → obrigatório; pendente → faltou ao fechar) em `tests/core/agenda/agenda.test.ts`
- [ ] T075 [P] [US4] Estender testes de campanha: `effectiveDate` nunca volta, relógio voltou com último dia fechado → sem dia jogável ("Volte amanhã"), relógio adiantado → dias pulados = não jogados, dia aberto atravessa meia-noite, `daysAbsent`, transições de fase em `tests/core/progress/campaign.test.ts`

### Implementation for User Story 4

- [ ] T076 [P] [US4] Escrever `src/data/parish.json` (nome, cidade, horários de missa) conforme contracts/content-schemas.md
- [ ] T077 [US4] Implementar `buildDay`, `completeCommitment`, `closeDay` em `src/core/agenda/agenda.ts` (data-model.md Commitment.status `pendente → cumprido | faltou`; Commitment.mandatory em domingo/preceito; GameDay.closed; DaySummary)
- [ ] T078 [US4] Estender `src/core/progress/campaign.ts` com `effectiveDate` (inclui estado "sem dia jogável"), `daysAbsent`, `updateCampaign` (data-model.md Campaign.phase, Campaign.lastPlayedDate nunca diminui, Campaign.campaignStart, Campaign.campaignEnd)
- [ ] T079 [US4] Criar `AgendaScene` (início do dia, compromissos com horário, obrigatório destacado, aviso de dias perdidos) em `src/game/scenes/AgendaScene.ts`
- [ ] T080 [US4] Criar `DaySummaryScene` (resumo, confirmar → autosave → próximo dia) em `src/game/scenes/DaySummaryScene.ts`
- [ ] T081 [US4] Integrar fluxo do dia: título → agenda → mundo → marcação → missa → resumo, com retomada do dia aberto em `src/game/GameFlow.ts`
- [ ] T082 [P] [US4] Mensagens de ausência e falta (gatilhos `absence`, `missedCommitment`) em `src/data/messages/heliara.json`
- [ ] T083 [US4] Criar `EndingScene` (encerramento após resumo de Cristo Rei) e transição para modo livre em `src/game/scenes/EndingScene.ts`
- [ ] T084 [US4] Validar quickstart V4 no PC

**Checkpoint**: todas as histórias funcionam; campanha completa jogável com data simulada.

---

## Phase 7: Polish & Cross-Cutting Concerns

- [ ] T085 [P] Dados do lecionário fase 4: férias do Tempo Comum anos I/II em `src/data/liturgy/lecionario/semanal.json`
- [ ] T086 [P] Dados do lecionário fase 5: memórias e festas em `src/data/liturgy/lecionario/santoral.json`
- [ ] T087 [P] Teste de amostragem 2026–2035 contra calendário de referência (SC-008) em `tests/core/liturgy/sampling.test.ts`
- [ ] T088 [P] Arte final pixel art original: Alex (óculos redondos, roupa comum e túnica), Heliara, padre, fiéis em `public/assets/sprites/`
- [ ] T089 [P] Tilesets e mapas finais da igreja (exterior, nave, presbitério, sacristia) e casa de Alex em `public/assets/tilesets/` e `public/assets/maps/`
- [ ] T090 [P] Áudio (música ambiente, sinos, efeitos de UI) em `public/assets/audio/`
- [ ] T091 Ícone, splash e nome do app no Capacitor em `capacitor.config.ts` e `android/`
- [ ] T092 Instalar APK em aparelho real e validar quickstart V6 (SC-006, SC-007)
- [ ] T093 Gerar build iOS via Mac/Xcode ou serviço de nuvem com suporte a Capacitor (`npx cap add ios`)
- [ ] T094 [P] Smoke test Playwright (jogo abre sem erros no console) em `tests/smoke/boot.spec.ts`
- [ ] T095 Revisão de acessibilidade mobile: tamanho de fonte em tela de 5", alvos ≥ 44 pt, contraste
- [ ] T096 Revisão litúrgica do conteúdo (SC-004) e atualização de `src/data/liturgy/FONTES.md`
- [ ] T097 Playtest com 3–5 pessoas medindo tempo do treino, acerto na 1ª marcação e duração de um dia (SC-001, SC-002, SC-003) e registrar em `specs/001-dia-a-dia-acolito/playtest.md`
- [ ] T098 Rodar todos os cenários do quickstart.md (V0–V6), verificar modo avião (FR-022) e textos 100% pt-BR (FR-023), e atualizar README

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2)** → bloqueia todas as histórias
- **US1 (Phase 3)**: depende só da Fase 2 — é o MVP
- **US2 (Phase 4)**: depende da Fase 2; reaproveita `books.ts`/`evaluate.ts`/`MarkingScene` da US1 (T033, T034, T038)
- **US3 (Phase 5)**: depende da Fase 2; usa `agenda.ts` mínimo (T072), que a US4 completa
- **US4 (Phase 6)**: depende da Fase 2 e de `getCelebration` (T055) para preceitos; integra US2 e US3 no fluxo do dia
- **Polish (Phase 7)**: após as histórias desejadas; T085–T090 podem começar a qualquer momento

### Within Each User Story

- Testes primeiro (devem falhar) → `src/core` → dados JSON → cenas Phaser → validação no PC

### Parallel Opportunities

- Fase 1: T004–T007
- Fase 2: T011–T014, T017–T018, T020–T025
- US1: T028–T031 e T032, T033, T035–T037
- US2: T045–T049, T050, T053, T056–T057
- Arte/áudio/dados (T085–T090) em paralelo com qualquer fase

---

## Parallel Example: User Story 2

```text
Task: "Testes da Páscoa em tests/core/liturgy/easter.test.ts"
Task: "Testes de getLiturgicalYear em tests/core/liturgy/year.test.ts"
Task: "Testes de getCelebration em tests/core/liturgy/calendar.test.ts"
Task: "Escrever santoral-br.json"
Task: "Dados do lecionário dominical A/B/C"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Fase 1 (Setup) → 2. Fase 2 (Fundação) → 3. Fase 3 (Treino)
4. **PARAR E VALIDAR**: quickstart V1 no PC
5. Opcional: APK de teste com o treino

### Incremental Delivery

1. Setup + Fundação → Alex anda pela igreja
2. + US1 → treino completo (MVP)
3. + US2 → missa do dia real com marcação
4. + US3 → grupo de mensagens
5. + US4 → ciclo diário e campanha de um ano
6. Polish → arte final, lecionário completo, Android/iOS

---

## Notes

- `src/core` nunca importa Phaser (lint T005)
- Bugs em regras → teste de regressão antes da correção (constituição III)
- Conteúdo litúrgico: só referência + resumo próprio, nunca o texto bíblico oficial
- Commit a cada tarefa ou grupo lógico; validar no PC em cada checkpoint
