<!--
Sync Impact Report
- Version change: 1.0.0 → 1.1.0 (2026-11-28)
- Modified principles: V. Entregas Incrementais e Simplicidade — sistemas adicionais podem ser
  histórias priorizadas da mesma spec, desde que cada uma seja fatia jogável independente
  (antes exigia uma spec por sistema). MINOR: guidance ampliada, sem remover a intenção.
- Motivo: achado D1 do /speckit-analyze na spec 001.

Histórico 1.0.0:
- Version change: (template) → 1.0.0
- Modified principles: n/a (adoção inicial)
- Added principles:
  I. Mobile-First Multiplataforma (Android + iOS)
  II. Jogável e Testável no PC
  III. Lógica de Jogo Desacoplada e Testada
  IV. Fidelidade Litúrgica e Respeito ao Contexto
  V. Entregas Incrementais e Simplicidade
- Added sections: Restrições Técnicas; Fluxo de Desenvolvimento e Quality Gates; Governance
- Removed sections: nenhuma
- Templates: plan/spec/tasks lêem a constituição em tempo de execução; nenhum template alterado
- Follow-up TODOs: nenhum
-->

# Servi Domini Constitution

## Core Principles

### I. Mobile-First Multiplataforma (Android + iOS)

- O jogo MUST ser instalável em Android e iOS a partir de uma única base de código.
- Código específico de plataforma MUST ficar isolado em camadas finas de adaptação; a lógica e o
  conteúdo do jogo MUST ser compartilhados.
- A interface MUST ser projetada primeiro para toque em tela de celular (retrato ou paisagem
  definido na spec), com alvos de toque de no mínimo 44×44 pt e texto legível em telas de 5".
- O jogo MUST funcionar offline; nenhuma funcionalidade central pode depender de rede.

Rationale: o objetivo do produto é um jogo mobile para as duas lojas; divergir bases de código
dobraria o custo de manutenção.

### II. Jogável e Testável no PC

- Toda build MUST poder ser executada no PC (Windows) sem dispositivo físico, via build
  web/desktop ou preview da engine, usando a mesma lógica e os mesmos assets da versão mobile.
- No PC, os controles de toque MUST ser emulados por mouse e/ou teclado.
- Uma funcionalidade só é considerada pronta quando foi verificada rodando no PC.
- O comando para rodar o jogo no PC MUST estar documentado no README e ser executável em um
  único passo.

Rationale: o desenvolvedor acompanha e valida o jogo pelo PC; o ciclo de feedback precisa ser
curto e não depender de celular conectado.

### III. Lógica de Jogo Desacoplada e Testada

- Regras de jogo (agenda do dia, marcação do missal e lecionário, calendário litúrgico,
  mensagens do grupo, progressão do treino de acólito, save/load) MUST ficar separadas da
  renderização e da entrada, em módulos puros.
- Esses módulos MUST ter testes automatizados que rodam no PC sem abrir o jogo.
- Conteúdo (diálogos, missas, leituras, mensagens) MUST ser dado em arquivos de dados
  (ex.: JSON), não fixado no código.
- Bugs em regras de jogo MUST ganhar um teste de regressão antes da correção.

Rationale: a mecânica central é um quebra-cabeça de regras (qual página marcar em qual dia);
regras erradas quebram o jogo e são fáceis de testar isoladamente.

### IV. Fidelidade Litúrgica e Respeito ao Contexto

- O jogo se passa na Paróquia Nossa Senhora Aparecida, em Eloi Mendes; ambientes e personagens
  MUST seguir as referências visuais em `requisitos/`.
- Dados litúrgicos (tempo litúrgico, cor, domingos e dias de preceito, partes da missa,
  estrutura do missal e do lecionário) MUST ser corretos ou explicitamente marcados como
  simplificação de jogo na spec.
- Conteúdo religioso MUST ser tratado com respeito: sem paródia de ritos ou figuras sagradas.
- Arte, música e personagens MUST ser originais ou de uso permitido; referências externas (ex.:
  "óculos estilo Harry Potter") servem só de inspiração de estilo, sem usar assets ou marcas
  de terceiros.

Rationale: o jogo ensina a servir como acólito; ensinar algo errado contradiz o propósito.

### V. Entregas Incrementais e Simplicidade

- O jogo MUST ser construído em fatias jogáveis: cada feature entrega algo que pode ser jogado
  de ponta a ponta no PC.
- A primeira fatia (MVP) é o treino inicial de acólito; sistemas adicionais (WhatsApp do grupo,
  agenda, dias de preceito) entram depois como histórias priorizadas (P2, P3, …), cada uma
  entregue como fatia jogável e testável de forma independente. Elas podem ficar na mesma spec
  ou em specs separadas, desde que a ordem de entrega e o checkpoint de cada fatia estejam
  explícitos no tasks.md.
- Sem dependências, sistemas ou abstrações sem uso imediato (YAGNI); complexidade extra MUST
  ser justificada no plano.

Rationale: escopo de jogo cresce rápido; fatias pequenas mantêm o projeto sempre jogável.

## Restrições Técnicas

- Estilo visual: RPG top-down/isométrico 2D, conforme `requisitos/image.png`.
- A engine/framework escolhida no plano MUST exportar para Android, iOS e PC/web a partir do
  mesmo projeto.
- Desempenho alvo: 30 fps estáveis ou mais em aparelhos Android intermediários.
- O progresso do jogador MUST ser salvo localmente no dispositivo e sobreviver ao fechar o app.
- Textos do jogo em português do Brasil.
- A build iOS exige macOS/Xcode (ou serviço de build na nuvem); isso não pode bloquear o
  desenvolvimento e o teste no PC.

## Fluxo de Desenvolvimento e Quality Gates

- Fluxo Spec Kit: constitution → specify → (clarify) → plan → tasks → implement.
- Cada plano MUST incluir um "Constitution Check" verificando os princípios I–V.
- Antes de concluir uma feature: testes automatizados passando, jogo rodando no PC e build
  Android gerando sem erros.
- Assets novos MUST ficar em pastas organizadas por tipo (personagens, cenários, UI, áudio).

## Governance

- Esta constituição prevalece sobre outras práticas do projeto; specs e planos que a
  contrariem MUST ser ajustados ou justificar a exceção explicitamente.
- Emendas exigem: atualização deste arquivo, Sync Impact Report e incremento de versão.
- Versionamento semântico: MAJOR para remoção/redefinição de princípio; MINOR para princípio ou
  seção nova; PATCH para ajustes de redação.
- A conformidade é revisada no Constitution Check de cada plano e antes de cada implementação.

**Version**: 1.1.0 | **Ratified**: 2026-11-28 | **Last Amended**: 2026-11-28
