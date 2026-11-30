# Feature Specification: Servi Domini — O Dia a Dia de um Acólito

**Feature Branch**: `001-dia-a-dia-acolito`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "requisitos\dicisoes.md" — jogo mobile (Android/iOS, visível no PC) estilo
RPG top-down em pixel art, ambientado na Paróquia Nossa Senhora Aparecida em Eloi Mendes, em que o
acólito Alex aprende a servir: treino inicial, marcação diária do missal e do lecionário conforme a
missa do dia, mensagens do grupo de WhatsApp dos acólitos coordenado por Heliara, agenda do dia e
missas de domingo e dias de preceito.

> Nota de escopo: o arquivo de entrada também contém um trecho de outro jogo (corrida side-scroller
> com Duda, Cabo Martins e caldo de cana). Esse trecho está **fora do escopo** desta spec.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Treino inicial de acólito (Priority: P1)

O jogador começa o jogo como Alex, um novo acólito. Ele chega à igreja (exterior e interior
baseados nas referências da paróquia), conhece Heliara, a coordenadora, e passa por um treino
guiado: anda pelo mapa top-down, veste a túnica de acólito na sacristia, conhece os objetos
litúrgicos (missal, lecionário, galhetas, etc.) e aprende, passo a passo, o que é marcar o missal e
o lecionário para a missa do dia. Ao final do treino ele é "aprovado" como acólito e desbloqueia o
dia a dia do jogo.

**Why this priority**: é a porta de entrada do jogo e ensina todas as mecânicas; sozinho já é uma
experiência jogável completa (MVP da constituição, princípio V).

**Independent Test**: iniciar um jogo novo no PC e jogar o treino do começo ao fim, verificando
que cada etapa é ensinada, que é possível errar e tentar de novo, e que ao final aparece a
conclusão do treino.

**Acceptance Scenarios**:

1. **Given** um jogo novo, **When** o jogador inicia, **Then** Alex aparece em frente à igreja e
   Heliara o recebe com um diálogo de boas-vindas.
2. **Given** o treino em andamento, **When** o jogador interage com a sacristia, **Then** Alex
   troca a roupa comum pela túnica de acólito e a aparência dele no mapa muda.
3. **Given** a etapa de marcação, **When** o jogador coloca uma fita na seção errada do missal,
   **Then** o jogo explica o erro e permite tentar novamente, sem penalidade permanente.
4. **Given** todas as etapas concluídas, **When** o treino termina, **Then** o jogo registra Alex
   como acólito, salva o progresso e libera o primeiro dia de serviço.

---

### User Story 2 - Marcar o missal e o lecionário da missa do dia (Priority: P2)

A cada dia de jogo em que há missa para servir, Alex precisa preparar os livros: consultar qual é a
celebração do dia (tempo litúrgico, cor, leituras) e colocar as fitas do missal e do lecionário nas
seções corretas antes da missa começar. O jogo avalia a marcação e mostra o resultado durante a
missa (ex.: o padre encontra ou não a página certa).

**Why this priority**: é a mecânica central e diária do jogo; depende só do conhecimento ensinado
no treino.

**Independent Test**: iniciar um dia de missa com progresso pós-treino e marcar os livros; verificar
que marcações corretas e incorretas são identificadas e explicadas.

**Acceptance Scenarios**:

1. **Given** um dia com missa, **When** o jogador abre o missal na sacristia, **Then** vê a
   celebração do dia (nome, tempo litúrgico, cor) e as fitas disponíveis.
2. **Given** todas as fitas colocadas nas seções certas, **When** a missa começa, **Then** a missa
   corre sem interrupções e o jogador recebe avaliação máxima no dia.
3. **Given** uma fita no lugar errado, **When** a missa chega àquele momento, **Then** ocorre uma
   pequena situação de atraso visível e, ao final, o jogo mostra qual era a marcação correta.
4. **Given** o lecionário, **When** o jogador marca as leituras, **Then** as leituras corretas são
   as do dia (1ª leitura, salmo, 2ª leitura quando houver, evangelho).

---

### User Story 3 - Grupo de WhatsApp dos acólitos (Priority: P3)

Alex tem um celular dentro do jogo com o grupo dos acólitos, onde Heliara, a coordenadora, manda
avisos: escala de quem serve em cada missa, lembretes, pedidos e perguntas. O jogador lê as
mensagens e responde escolhendo entre opções de resposta. As respostas afetam a agenda (ex.:
confirmar presença em uma missa).

**Why this priority**: dá vida ao dia a dia e conecta o jogador à agenda, mas o núcleo do jogo
funciona sem ele.

**Independent Test**: abrir o celular do jogo após o treino, receber uma mensagem de escala de
Heliara, responder confirmando, e verificar que o compromisso aparece na agenda.

**Acceptance Scenarios**:

1. **Given** uma nova mensagem no grupo, **When** ela chega, **Then** aparece uma notificação no
   ícone do celular do jogo.
2. **Given** uma mensagem que pede resposta, **When** o jogador escolhe uma opção, **Then** a
   resposta aparece no grupo como mensagem de Alex e Heliara reage quando aplicável.
3. **Given** uma escala confirmada, **When** o jogador abre a agenda, **Then** a missa confirmada
   está listada no dia e horário certos.
4. **Given** uma mensagem que pede resposta e não foi respondida até o prazo, **When** o prazo
   passa, **Then** Heliara manda um lembrete e o jogo registra a falta de resposta.

---

### User Story 4 - Agenda do dia, domingos e dias de preceito (Priority: P4)

O jogo avança em dias. Cada dia começa mostrando a agenda de Alex: missas a servir, horários e
outras tarefas da paróquia. Domingos e dias de preceito têm missa obrigatória. O jogador cumpre os
compromissos indo até a igreja no horário; ao fim do dia recebe um resumo do que fez e avança para o
próximo dia.

**Why this priority**: amarra as outras histórias num ciclo contínuo de jogo; precisa delas
para ter conteúdo.

**Independent Test**: com um calendário de teste de alguns dias (incluindo um domingo e um dia de
preceito), jogar dia a dia e verificar que os compromissos certos aparecem e que o resumo do dia é
exibido.

**Acceptance Scenarios**:

1. **Given** o início de um dia, **When** a agenda é exibida, **Then** ela lista todos os
   compromissos do dia com horário.
2. **Given** um domingo ou dia de preceito, **When** o dia começa, **Then** a missa aparece
   destacada como obrigatória.
3. **Given** um compromisso não cumprido, **When** o dia termina, **Then** o resumo registra a falta
   e Heliara comenta no grupo.
4. **Given** o fim do dia, **When** o jogador confirma o resumo, **Then** o jogo salva e avança
   para o próximo dia.

---

### Edge Cases

- O jogador fecha o app no meio da missa ou da marcação dos livros: ao reabrir, retoma do último
  ponto salvo (início da atividade em andamento), sem perder o progresso do dia.
- Dia sem nenhuma missa para servir: a agenda indica "dia livre" e o jogador pode avançar o dia.
- Celebração com leituras especiais (solenidade com 2ª leitura, dia de semana sem 2ª leitura): o
  lecionário só oferece as seções que existem naquele dia.
- Duas missas no mesmo dia: cada missa exige sua própria preparação dos livros.
- Jogador ignora todas as mensagens do grupo: o jogo continua, mas com consequências apenas
  narrativas (comentários de Heliara), nunca bloqueando o progresso.
- O jogador passa dias ou semanas sem abrir o jogo: ao voltar, o jogo vai direto para o dia de
  hoje, mostrando de forma resumida quantos dias foram perdidos.
- O jogador muda a data do aparelho para trás: o jogo nunca volta para antes do último dia jogado
  e não permite rejogar dias concluídos. Se o último dia jogado já foi fechado e a data do aparelho
  é igual ou anterior a ele, não há dia jogável: o jogo mostra "Volte amanhã" (o treino e o modo
  livre de exploração continuam acessíveis).
- O jogador adianta a data do aparelho: o jogo aceita a nova data como o dia de hoje (não há como
  verificar a data offline); os dias pulados contam como não jogados (FR-026). Isso é uma limitação
  aceita.
- O jogador abre o jogo perto da meia-noite: o dia em andamento continua válido até ele terminar o
  resumo, mesmo que a data real mude no meio.
- Tela pequena / orientação: elementos de toque e textos continuam legíveis e acessíveis.

## Requirements *(mandatory)*

### Functional Requirements

**Mundo e personagens**

- **FR-001**: O jogo MUST apresentar um mundo 2D top-down em pixel art com, no mínimo: exterior da
  igreja, interior da igreja (nave e presbitério) e sacristia, baseados nas referências da paróquia.
- **FR-002**: O jogador MUST controlar Alex (óculos redondos, roupa comum fora do serviço, túnica
  branca de acólito durante o serviço) com movimentação por toque no celular e teclado/mouse no PC.
- **FR-003**: O jogo MUST ter a personagem Heliara como coordenadora dos acólitos, presente no mundo
  e no grupo de mensagens.
- **FR-004**: O jogador MUST poder interagir com pessoas e objetos (diálogo, pegar, usar) por toque
  ou tecla de ação.

**Treino**

- **FR-005**: Um jogo novo MUST começar pelo treino guiado de acólito, que ensina movimentação,
  vestimenta, objetos litúrgicos e marcação do missal e do lecionário.
- **FR-006**: O treino MUST permitir erros com explicação e nova tentativa, sem fim de jogo.
- **FR-007**: A conclusão do treino MUST liberar o ciclo de dias de serviço.

**Missal e lecionário**

- **FR-008**: Para cada missa a servir, o jogo MUST informar a celebração do dia: nome, tempo
  litúrgico, cor litúrgica e leituras.
- **FR-009**: O jogador MUST poder colocar e mover fitas no missal (ex.: Ordinário, Próprio do
  dia, Prefácio, Oração Eucarística) e no lecionário (leituras do dia) antes da missa.
- **FR-010**: O jogo MUST avaliar cada fita como correta ou incorreta e mostrar, ao fim da missa,
  a marcação correta e a explicação de cada erro.
- **FR-011**: Os dados de celebrações e leituras MUST ser corretos segundo a liturgia católica do
  rito romano no Brasil, ou explicitamente marcados como simplificação de jogo.

**Mensagens do grupo**

- **FR-012**: O jogo MUST oferecer um celular dentro do jogo com o grupo de mensagens dos acólitos.
- **FR-013**: Heliara e outros membros do grupo MUST enviar mensagens de acordo com eventos do jogo
  (escala, lembretes, avisos, reações).
- **FR-014**: O jogador MUST responder mensagens que pedem resposta escolhendo entre opções
  pré-definidas.
- **FR-015**: Respostas de confirmação de escala MUST atualizar a agenda.

**Agenda e dias**

- **FR-016**: O jogo MUST avançar em dias, mostrando a agenda no início de cada dia.
- **FR-017**: Domingos e dias de preceito MUST ter missa obrigatória destacada na agenda.
- **FR-018**: Ao fim de cada dia o jogo MUST mostrar um resumo (missas servidas, acertos na
  marcação, mensagens respondidas, faltas).
- **FR-019**: O dia de jogo MUST corresponder à data real do aparelho: a missa a preparar é a
  celebração litúrgica daquele dia no calendário real. Só é possível jogar o dia de hoje; o dia
  seguinte fica disponível quando a data real muda.
- **FR-020**: A campanha MUST cobrir um ano litúrgico completo, do primeiro domingo do Advento
  após a conclusão do treino até a solenidade de Cristo Rei seguinte, terminando com um
  encerramento narrativo. Dias jogados entre o treino e esse Advento contam como fase de
  preparação. Depois do encerramento, o jogo continua no modo livre acompanhando o calendário.
- **FR-025**: O jogo MUST conhecer o calendário litúrgico (tempos, domingos, solenidades, dias de
  preceito no Brasil e leituras dos ciclos A/B/C e anos pares/ímpares) para qualquer data em que
  seja jogado, sem precisar de internet. O calendário (celebração, cor, preceito) MUST estar
  completo desde a US2; as leituras podem ser cadastradas em fases e, enquanto um dia não tiver
  leitura cadastrada, ele é marcado como simplificação (FR-011).
- **FR-026**: Dias reais em que o jogador não abriu o jogo MUST ser tratados como não jogados, sem
  penalidade; Heliara pode comentar a ausência no grupo, apenas narrativamente.
- **FR-027**: O jogo MUST oferecer, no PC, uma forma de simular outra data, para testar
  celebrações específicas sem esperar o dia real. Esse recurso MUST ficar fora das builds
  publicadas nas lojas.

**Plataforma e progresso**

- **FR-021**: O progresso MUST ser salvo automaticamente no aparelho ao concluir cada atividade e ao
  fim de cada dia, e restaurado ao reabrir o jogo.
- **FR-022**: O jogo MUST funcionar sem conexão com a internet.
- **FR-023**: Todos os textos do jogo MUST estar em português do Brasil.
- **FR-024**: O mesmo jogo MUST poder ser jogado no PC para acompanhamento e teste, com as mesmas
  regras e conteúdo da versão mobile.

### Key Entities

- **Personagem**: Alex (jogador) e NPCs como Heliara e o padre; nome, aparência, roupa atual,
  diálogos.
- **Local**: área do mapa (exterior, nave, presbitério, sacristia); objetos interativos e pontos
  de entrada/saída.
- **Celebração**: missa de um dia; nome, tempo litúrgico, cor, se é domingo/preceito, horário,
  seções exigidas do missal e leituras do lecionário.
- **Marcação**: fitas colocadas pelo jogador em um livro (missal ou lecionário) para uma
  celebração; posição escolhida × posição correta.
- **Mensagem**: item do grupo de acólitos; autor, texto, horário, opções de resposta,
  prazo, efeito na agenda.
- **Compromisso**: entrada da agenda; dia, horário, tipo (missa, tarefa), obrigatório ou não,
  status (pendente, cumprido, faltou).
- **Dia de jogo**: data real, celebração do dia, compromissos, mensagens, resumo final.
- **Ano litúrgico**: ciclo da campanha (Advento a Cristo Rei); ano de leituras (A/B/C, par/ímpar),
  datas móveis (Páscoa, Pentecostes, etc.).
- **Progresso**: treino concluído, último dia jogado, início da campanha, histórico de resumos,
  estatísticas de acertos, campanha concluída ou não.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Um jogador novo conclui o treino inicial em 10 a 20 minutos sem ajuda externa.
- **SC-002**: Após o treino, pelo menos 80% dos jogadores de teste marcam corretamente o missal e o
  lecionário de um dia comum na primeira tentativa.
- **SC-003**: Um dia de jogo completo (agenda, preparação, missa, mensagens, resumo) dura entre 3 e 8
  minutos.
- **SC-004**: 100% das celebrações incluídas no jogo têm dados litúrgicos revisados como corretos ou
  marcados como simplificação.
- **SC-005**: O jogo instala e roda em Android e iOS e também roda no PC, com as mesmas regras e
  conteúdo nas três plataformas.
- **SC-006**: Ao fechar e reabrir o app, o jogador perde no máximo a atividade que estava em
  andamento.
- **SC-007**: O jogo se mantém fluido (sem travadas perceptíveis) em um celular Android
  intermediário durante a movimentação e a missa.
- **SC-008**: Para qualquer data de teste de 2026 a 2035, a celebração, a cor e as leituras
  mostradas batem com o calendário litúrgico oficial do Brasil em 100% das datas verificadas por
  amostragem (incluindo Páscoa, Pentecostes, Natal, Aparecida e dias de preceito).

## Assumptions

- O trecho do `dicisoes.md` sobre o jogo de corrida (Duda, Cabo Martins, caldo de cana, 5/10/20 km)
  pertence a outro projeto e não faz parte deste jogo.
- A arte será original em pixel art, inspirada no estilo de `requisitos/image.png` e nas fotos da
  igreja e dos personagens; nenhuma foto real será usada diretamente no jogo.
- Respostas no grupo de mensagens são por opções pré-definidas, não por texto livre.
- Erros na marcação têm consequência apenas na avaliação do dia e em reações dos personagens; não
  existe "game over".
- O jogo é single-player, sem contas, sem login e sem recursos online.
- O conteúdo litúrgico vem embutido no jogo, sem download. Na marcação, as leituras aparecem pela
  referência bíblica e por um trecho curto ou resumo; o texto bíblico completo só entra se houver
  uma fonte com licença de uso adequada.
- A campanha completa dura cerca de um ano real (ver FR-019/FR-020); o treino e o modo livre não
  dependem da data.
- A data simulada (FR-027) é ferramenta de desenvolvimento e teste, não um recurso para o jogador.
- O padre e os fiéis aparecem como NPCs genéricos; personagens reais além de Alex e Heliara não
  serão retratados.
- A imagem `imagem_alex.jpeg` citada no documento não existe; a referência de Alex usada é
  `requisitos/acolito-alex.png`.
