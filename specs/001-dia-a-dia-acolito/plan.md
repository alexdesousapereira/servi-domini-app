# Implementation Plan: Servi Domini — O Dia a Dia de um Acólito

**Branch**: `001-dia-a-dia-acolito` | **Date**: 2026-11-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-dia-a-dia-acolito/spec.md`

## Summary

Jogo 2D top-down em pixel art em que o acólito Alex aprende a servir na Paróquia Nossa Senhora
Aparecida (Eloi Mendes): treino guiado (P1), marcação diária do missal e do lecionário para a
liturgia do dia real (P2), grupo de mensagens da coordenadora Heliara (P3) e agenda com domingos e
dias de preceito (P4), numa campanha de um ano litúrgico.

Abordagem técnica: Phaser 3 + TypeScript (Vite) roda no navegador do PC e é empacotado com
Capacitor para Android e iOS. Toda a lógica (calendário litúrgico calculado, avaliação das fitas,
motor de mensagens, agenda, progresso/save) vive em `src/core`, TypeScript puro sem Phaser, coberto
por Vitest. Conteúdo (diálogos, mensagens, santoral, leituras, seções dos livros) em JSON validado
por testes. Detalhes e alternativas em [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 5.x (strict), alvo ES2020

**Primary Dependencies**: Phaser 3.x, Vite, Capacitor (core, android, ios, preferences); Tiled
(editor de mapas, ferramenta externa)

**Storage**: documento JSON versionado — Capacitor Preferences (mobile) / `localStorage` (PC/web)

**Testing**: Vitest (core + validação de dados); Playwright para 1 smoke test opcional

**Target Platform**: Android 8+ e iOS 15+ via Capacitor; navegador desktop (Chrome/Edge) no PC
Windows para desenvolvimento e teste

**Project Type**: mobile-app (jogo web empacotado), projeto único

**Performance Goals**: 60 fps no PC; ≥ 30 fps estáveis em Android intermediário (constituição);
carregamento inicial < 5 s no aparelho

**Constraints**: 100% offline; resolução lógica 384×216 escalada por inteiro; paisagem; textos
pt-BR; APK < 80 MB; painel de data simulada ausente do build de produção

**Scale/Scope**: 1 jogador; ~6 mapas (exterior, nave, presbitério, sacristia, casa de Alex,
rua/praça opcional); ~8 cenas Phaser; calendário para qualquer ano; dataset de leituras com
~800–1000 entradas de referência ao final da cobertura

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Como o plano atende | Status |
|-----------|---------------------|--------|
| I. Mobile-first multiplataforma | Um único código web; Capacitor gera Android e iOS; UI de toque com joystick virtual e alvos ≥ 44 pt; offline total | ✅ |
| II. Jogável e testável no PC | `npm run dev` abre no navegador com hot reload; teclado/mouse emulam toque; README com comando único | ✅ |
| III. Lógica desacoplada e testada | `src/core` sem import de Phaser (regra de lint); Vitest; conteúdo em JSON; teste de regressão por bug | ✅ |
| IV. Fidelidade litúrgica e respeito | Calendário calculado + santoral BR testado contra datas conhecidas 2026–2035; `simplificacao` marcada nos dados; arte original | ✅ |
| V. Incremental e simples | Fases entregam P1 → P4 jogáveis no PC; sem backend, sem contas, sem ECS/framework extra | ✅ |
| Restrições técnicas | Engine exporta Android/iOS/web; save local; pt-BR; iOS via Mac/nuvem não bloqueia o PC | ✅ |

Sem violações → Complexity Tracking vazio.

**Re-check pós-design (Phase 1)**: data-model, contratos e quickstart mantêm `core` puro, dados em
JSON e verificação no PC em todos os cenários → ✅ sem mudanças.

## Project Structure

### Documentation (this feature)

```text
specs/001-dia-a-dia-acolito/
├── plan.md              # Este arquivo
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/           # Phase 1
│   ├── core-api.md          # API pública dos módulos de src/core
│   ├── content-schemas.md   # formato dos arquivos JSON de conteúdo
│   └── save-format.md       # formato do save e regras de migração
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
index.html
package.json
vite.config.ts
tsconfig.json
capacitor.config.ts
README.md                    # como rodar no PC, testar e gerar APK

src/
├── main.ts                  # cria o Phaser.Game e registra cenas
├── core/                    # TypeScript puro — NUNCA importa Phaser
│   ├── liturgy/
│   │   ├── easter.ts            # cálculo da Páscoa
│   │   ├── temporal.ts          # tempos, semanas, domingos, ano A/B/C e I/II
│   │   ├── sanctoral.ts         # aplica santoral BR + precedência + transferências
│   │   ├── calendar.ts          # getCelebration(date) → Celebration
│   │   └── lectionary.ts        # getReadings(celebration) → Readings
│   ├── marking/
│   │   ├── books.ts             # seções do Missal e Lecionários
│   │   ├── requirements.ts      # requiredRibbons(celebration)
│   │   └── evaluate.ts          # avalia fitas → MarkingResult
│   ├── training/steps.ts        # máquina de estados do treino
│   ├── messages/engine.ts       # gatilhos, respostas, efeitos
│   ├── agenda/agenda.ts         # compromissos do dia, resumo
│   ├── progress/
│   │   ├── campaign.ts          # dia efetivo, Advento→Cristo Rei, modo livre
│   │   ├── save.ts              # GameSave + autosave
│   │   └── migrations.ts
│   └── clock.ts                 # Clock, DeviceClock, SimulatedClock
├── data/                    # conteúdo em JSON (pt-BR)
│   ├── liturgy/santoral-br.json
│   ├── liturgy/lecionario/{dominical,semanal,santoral}.json
│   ├── books/missal.json
│   ├── dialogs/*.json
│   ├── messages/*.json
│   ├── parish.json
│   ├── training.json
│   └── training-celebration.json
├── game/                    # camada Phaser
│   ├── content.ts               # carrega JSON de src/data
│   ├── TrainingDirector.ts      # liga o treino (core) aos gatilhos do mundo
│   ├── GameFlow.ts              # título → agenda → mundo → marcação → missa → resumo
│   ├── scenes/  Boot, Preload, Title, World, Marking, Mass, Phone, Agenda, DaySummary, Ending
│   ├── entities/ Player.ts, Npc.ts, Interactable.ts
│   ├── ui/ DialogBox.ts, TouchControls.ts, Hud.ts
│   └── devtools/ DatePanel.ts   # só em import.meta.env.DEV
└── platform/
    ├── storage.ts           # StorageAdapter: Preferences | localStorage
    └── device.ts            # detecção de toque, orientação

public/assets/
├── sprites/   (alex, alex-acolito, heliara, padre, fieis)
├── tilesets/
├── maps/      (Tiled .tmj)
├── ui/
└── audio/

tests/
├── core/      # unitários por módulo (liturgy, marking, messages, agenda, progress, training)
├── data/      # validação de todos os JSON contra os schemas
└── smoke/     # Playwright opcional: jogo abre sem erros

scripts/
└── check-prod-build.mjs     # garante que o build de produção não contém devtools (FR-027)

android/  ios/               # gerados por `npx cap add` (não editar à mão salvo config)
```

**Structure Decision**: projeto único web + Capacitor. A separação `core` (regras puras) ×
`game` (Phaser) × `platform` (adaptadores) materializa o princípio III; `data` materializa
"conteúdo em arquivos de dados". `android/` e `ios/` são saídas do Capacitor.

## Fases de entrega (para /speckit-tasks)

1. **Setup**: projeto Vite + TS + Phaser, Vitest, lint (proibir Phaser em `src/core`), README,
   cena vazia rodando no PC, Capacitor Android + `npm run build:android` (gate de build Android
   da constituição em todo checkpoint).
2. **Fundação**: Clock, StorageAdapter, save/migrações, Player com movimento (teclado + toque),
   DialogBox, mapa da igreja com placeholders.
3. **P1 – Treino**: roteiro do treino, troca de roupa, objetos litúrgicos, marcação de exemplo,
   conclusão + save. *Checkpoint: MVP jogável no PC.*
4. **P2 – Marcação diária**: calendário litúrgico completo + testes 2026–2035, lecionário
   (domingos/solenidades primeiro), cena de marcação, missa com consequências, resultado.
5. **P3 – Mensagens**: celular do jogo, motor de mensagens, respostas, integração com agenda.
6. **P4 – Agenda e campanha**: ciclo diário com data real, preceitos, resumo do dia, ausências,
   Advento→Cristo Rei, encerramento, modo livre, painel de data simulada.
7. **Polimento e mobile**: arte final, áudio, Capacitor Android (APK), iOS (quando houver Mac/nuvem),
   performance em aparelho real.

## Complexity Tracking

Nenhuma violação da constituição a justificar.
