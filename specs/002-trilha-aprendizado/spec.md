# Feature Specification: Trilha de Aprendizado do Acólito

**Feature Branch**: `002-trilha-aprendizado`

**Created**: 2026-11-30

**Status**: Implemented (MVP)

**Input**: "Refaça o jogo com estilo mais de aprendizado: fases que ensinam (olhar missal, olhar
lecionário, procissão de entrada, missa com bispo), personagem mais parecido comigo, missões do dia
(marcar missal e lecionário do dia) com um folheto para consultar, explicar a ordem dos objetos
litúrgicos no ofertório. Estilo jogo de celular."

Evolui a spec 001: o treino no mundo vira a 1ª lição; a marcação do dia real (US2 da 001) vira
missão diária.

## User Scenarios & Testing

### US1 – Trilha de lições (P1)
O jogador vê uma trilha com 6 lições em sequência (Primeiro dia → Missal → Lecionário → Altar e
Ofertório → Procissão de Entrada → Missa com o Bispo). Cada lição tem cartões de ensino, quiz,
montagem de ordem e/ou marcação de livros, e termina com 1–3 estrelas e XP.

**Acceptance**: lição bloqueada até concluir a anterior; erro no quiz mostra a explicação; ordem
errada indica a primeira posição errada e mantém o começo certo; repetir lição guarda a melhor nota.

### US2 – Missões do dia + Folheto (P1)
Com a data real do aparelho, o jogo mostra a celebração de hoje (nome, cor, grau, preceito) e um
folheto com o que marcar (Próprio, Prefácio, Oração Eucarística, volume e seção do lecionário).
Missões: ler o folheto, marcar o Missal, marcar o Lecionário, fazer uma lição. Cada missão dá XP
uma vez por dia; completar todas mantém a sequência (🔥).

**Acceptance**: 30/11/2026 → Santo André (festa, vermelho, Santoral, Prefácio dos Apóstolos);
marcação só conta com 100% de acerto; em dia sem Missa as missões de marcação são registradas
com aviso.

### US3 – Personagem e visual mobile (P2)
Alex parecido com a referência (cabelo escuro curto com volume, barba cheia, óculos redondos,
sorriso); retratos detalhados de Alex, Heliara, padre, bispo e leitor; interface estilo jogo
mobile (perfil com nível/XP, cartões, pílulas, barra inferior, modais).

## Requirements

- **FR-001** Calendário litúrgico calculado (tempos, semanas, solenidades, festas, transferências
  do Brasil, precedência) para qualquer data, offline.
- **FR-002** Marcação do dia com opções plausíveis (semanas vizinhas, outros volumes, outros anos).
- **FR-003** Lições definidas em `src/data/lessons.json` (conteúdo separado do código).
- **FR-004** Progresso salvo (save v2: XP, lições, missões do dia, sequência) com migração da v1.
- **FR-005** Conteúdo litúrgico conforme IGMR e Cerimonial dos Bispos; datas transferidas no Brasil
  (Pedro e Paulo, Assunção, Todos os Santos) marcadas como simplificação até conferência com a CNBB.

## Success Criteria

- **SC-001** 100% das datas de 2026–2035 geram celebração, próprio, prefácios e lecionário válidos
  (teste automatizado).
- **SC-002** Para datas de referência, a solução da marcação existe nos livros e vale 100% (teste).
- **SC-003** Telas verificadas em 1280×720 (PC) e 844×390 (celular deitado) sem erros no console.

## Assumptions

- Leituras aparecem por título/seção; o texto bíblico não é incluído (direitos autorais).
- Memórias (obrigatórias e facultativas) ainda não entram no calendário: o dia é tratado como féria.
- Grupo de WhatsApp e agenda (US3/US4 da 001) continuam para depois.
