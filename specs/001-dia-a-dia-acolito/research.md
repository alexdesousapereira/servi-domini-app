# Research: Servi Domini — O Dia a Dia de um Acólito

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-11-28

Cada item: Decisão → Justificativa → Alternativas consideradas.

## R1. Engine / stack

- **Decisão**: Phaser 3 (linha 3.x estável) + TypeScript, empacotado com Vite; Capacitor para
  gerar os apps Android e iOS a partir do mesmo build web.
- **Justificativa**: no PC o jogo roda no navegador com um único comando (`npm run dev`) e recarrega
  ao salvar (princípio II). Phaser tem suporte nativo a pixel art, tilemaps do Tiled, câmera,
  colisão arcade e input por toque/teclado. A lógica fica em TypeScript puro, testável em Node
  (princípio III). Todo o projeto é texto/código, o que facilita implementação assistida. Escolha
  confirmada pelo usuário em 2026-11-28.
- **Alternativas**: Godot 4 (excelente para 2D, mas fluxo centrado no editor visual e testes menos
  integrados); Flutter + Flame (bom para UI tipo app, motor 2D menos maduro); Unity (pesado, licença
  e build mais complexos para um projeto 2D pequeno).
- **Versões**: fixar no `package-lock.json` as versões estáveis no momento do setup
  (Phaser 3.x, Vite, TypeScript 5.x, Vitest, Capacitor). Não usar Phaser 4 até haver motivo.

## R2. Testes

- **Decisão**: Vitest para `src/core` (regras puras) e validação dos dados JSON; Playwright apenas
  para 1 smoke test opcional (abre o jogo no navegador, sem erros no console).
- **Justificativa**: o núcleo de regras (calendário, marcação, mensagens, agenda, progresso) não
  importa Phaser e roda direto no Node, rápido e determinístico.
- **Alternativas**: Jest (mais lento e config ESM mais trabalhosa com Vite); testar cenas Phaser
  com canvas fake (frágil, pouco valor).

## R3. Calendário litúrgico (FR-019, FR-025, SC-008)

- **Decisão**: módulo próprio `src/core/liturgy` que **calcula** o ciclo temporal e aplica o
  santoral brasileiro a partir de JSON:
  - Páscoa pelo algoritmo gregoriano (Meeus/Jones/Butcher); dele derivam Cinzas, Semana Santa,
    Ascensão, Pentecostes, Santíssima Trindade, Corpus Christi, Sagrado Coração.
  - Advento (4 domingos antes do Natal), tempo do Natal, Batismo do Senhor, Tempo Comum (incluindo
    a regra de retomada da numeração das semanas após Pentecostes), Cristo Rei.
  - Ano dominical A/B/C e ano ferial I/II a partir do 1º domingo do Advento.
  - Tabela de precedência (Normas Universais do Ano Litúrgico, nº 59) para resolver conflitos
    entre temporal e santoral, e transferências de solenidades impedidas.
  - Santoral geral + próprio do Brasil em `src/data/liturgy/santoral-br.json`.
- **Particularidades do Brasil a codificar** (a confirmar no Diretório Litúrgico da CNBB do ano
  corrente durante a implementação):
  - Transferidas para o domingo: Epifania (domingo entre 2 e 8/jan), Ascensão (7º domingo da
    Páscoa), São Pedro e São Paulo, Assunção de Nossa Senhora, Todos os Santos.
  - Dias de preceito além dos domingos: Santa Maria Mãe de Deus (1/jan), Corpus Christi
    (quinta-feira), Imaculada Conceição (8/dez), Natal (25/dez).
  - Nossa Senhora Aparecida, Padroeira do Brasil: solenidade em 12/out.
- **Justificativa**: as regras são determinísticas e cobrem qualquer ano offline; testes unitários
  conferem datas conhecidas de 2026–2035.
- **Alternativas**: biblioteca `romcal` (gera o Calendário Romano Geral; não foi confirmado suporte
  a um calendário nacional do Brasil, então seria preciso escrever o próprio Brasil de qualquer
  forma — reavaliar no início da implementação: se existir `@romcal/calendar.brazil` mantido,
  usar e manter nossos testes como verificação); tabela fixa por ano (não cobre "qualquer data").
- **Fontes de verificação**: Diretório da Liturgia CNBB do ano; calendários públicos por data
  (ex.: Universalis "Latin America – Brazil") para amostragem nos testes de SC-008.

## R4. Leituras (lecionário)

- **Decisão**: dataset JSON com **referências bíblicas** (ex.: "Is 2,1-5"), um título curto e um
  resumo de 1 linha escrito por nós, por chave de leitura:
  - `dominical/{A|B|C}/{chave-do-domingo}`, `semanal/{I|II|comum}/{chave-da-ferias}`,
    `santoral/{id-da-celebracao}`.
- **Justificativa**: referências são fatos públicos; o texto bíblico da tradução litúrgica da CNBB
  tem direitos autorais (Assumption da spec). Para a mecânica de marcação, basta saber qual livro
  (Dominical, Semanal, Santoral) e qual página/seção.
- **Cobertura em fases**: (1) amostra para o treino; (2) todos os domingos e solenidades A/B/C;
  (3) férias de Advento, Natal, Quaresma e Páscoa; (4) férias do Tempo Comum anos I/II;
  (5) memórias e festas do santoral. Até a cobertura completa, um dia sem leitura cadastrada usa o
  marcador `simplificacao: true` (FR-011) e o jogo pede apenas o livro e a seção, não a página.
- **Alternativas**: buscar leituras online (viola offline, princípio I); incluir texto completo
  (licença).

## R5. Modelo da mecânica de marcação

- **Decisão**: cada livro tem "seções" com IDs; cada celebração define, para cada fita, um
  **conjunto de seções aceitas** (às vezes há mais de uma resposta certa, ex.: Prefácio comum I–VI
  ou Oração Eucarística II/III em dia de semana).
  - Missal Romano: fitas para *Próprio do dia* (antífona/coleta), *Ordinário da Missa*, *Prefácio*,
    *Oração Eucarística*; opcional *Bênção solene* em solenidades.
  - Lecionário: escolher o volume certo (Dominical, Semanal ou Santoral) e marcar a(s) leitura(s)
    do dia.
- **Justificativa**: reflete a prática real dos acólitos e é avaliável por regra pura.
- **Alternativas**: quiz de múltipla escolha (menos lúdico); página exata única (falso para
  prefácios e orações eucarísticas, que têm escolhas legítimas).

## R6. Data do jogo e anti-trapaça de relógio (FR-019, FR-026, edge cases)

- **Decisão**: interface `Clock` com duas implementações: `DeviceClock` (data local do aparelho) e
  `SimulatedClock` (apenas em build de desenvolvimento, via `?data=AAAA-MM-DD` na URL ou painel
  dev). O dia efetivo é `max(hoje, últimoDiaJogado)`; um dia já iniciado só termina ao confirmar o
  resumo, mesmo que passe da meia-noite.
- **Justificativa**: cobre todos os edge cases da spec com regra pura e testável; o painel de data
  é removido do build de produção por `import.meta.env.DEV` (FR-027).
- **Alternativas**: hora de servidor (exige internet, viola princípio I).

## R7. Save local (FR-021)

- **Decisão**: um documento JSON versionado (`schemaVersion`) com migrações puras em
  `src/core/progress/migrations.ts`; persistido por um `StorageAdapter`: Capacitor Preferences
  no Android/iOS e `localStorage` no navegador. Autosave ao fim de cada atividade e de cada dia.
- **Alternativas**: SQLite (desnecessário para um único documento pequeno); IndexedDB
  (mais complexo, sem ganho).

## R8. Arte, mapas e resolução

- **Decisão**: pixel art 16×16 por tile, resolução lógica 384×216 (16:9) escalada por inteiro,
  `pixelArt: true`, orientação **paisagem**. Mapas desenhados no **Tiled** (gratuito) e exportados
  como JSON. Sprites em spritesheets PNG com animação de 4 direções.
- **Pipeline**: começar com placeholders (formas/cores simples) para não travar a lógica; arte
  final original desenhada a partir das referências (`requisitos/`), em Aseprite/LibreSprite.
- **Alternativas**: isométrico real (mais caro de produzir arte e colisão; a referência
  `image.png` é top-down 3/4, não isométrica pura).

## R9. Controles

- **Decisão**: joystick virtual (lado esquerdo) + botão de ação (direito) no toque; WASD/setas +
  E/Espaço no teclado; clique para avançar diálogos. Detectar dispositivo de toque e mostrar o
  joystick só quando houver toque.
- **Alternativas**: tocar no destino para andar (pathfinding; mais complexo, menos preciso em
  ambientes apertados como a sacristia).

## R10. Builds mobile

- **Decisão**: Capacitor gera `android/` e `ios/`. Android: build pelo Android Studio/Gradle no
  Windows (precisa instalar Android Studio + SDK; Java 17 já existe). iOS: requer macOS + Xcode ou
  serviço de build na nuvem com suporte a Capacitor (ex.: Codemagic) — não bloqueia o
  desenvolvimento (constituição, Restrições Técnicas).
- **Pré-requisitos a instalar no PC**: Node.js LTS (obrigatório), Tiled (mapas), Android Studio
  (somente para gerar o APK).

## R11. Conteúdo do grupo de mensagens

- **Decisão**: mensagens definidas em JSON com gatilhos declarativos (ex.: `onDayStart` com
  condição "domingo", `afterTraining`, `missedCommitment`, `daysAbsent>=3`), opções de resposta e
  efeitos (`addCommitment`, `setFlag`). O motor de mensagens é puro e testável.
- **Alternativas**: roteiro fixo por data (não funciona com data real e ausências).
