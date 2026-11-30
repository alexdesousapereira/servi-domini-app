# Servi Domini

Jogo 2D top-down em pixel art: o dia a dia de **Alex**, acólito da Paróquia Nossa Senhora
Aparecida, em Eloi Mendes. Mobile (Android/iOS) e jogável no PC.

Especificação e plano: [`specs/001-dia-a-dia-acolito/`](specs/001-dia-a-dia-acolito/).

## Rodar no PC

Pré-requisito: [Node.js LTS](https://nodejs.org/) instalado.

```powershell
npm install      # só na primeira vez
npm run dev      # abre o jogo no navegador (http://localhost:5173)
```

Controles no PC: **WASD/setas** andam, **E / Espaço / Enter** interagem e avançam diálogos,
clique nos botões das telas. Para testar os controles de toque no PC: `http://localhost:5173/?touch=1`.

Só em desenvolvimento: `?data=AAAA-MM-DD` simula a data do jogo.

## Testes e build

```powershell
npm test         # regras do jogo (src/core) e validação dos dados (src/data)
npm run lint     # inclui a regra que proíbe Phaser dentro de src/core
npm run build    # build de produção em dist/
```

## Estrutura

| Pasta | O que tem |
|-------|-----------|
| `src/core/` | Regras puras em TypeScript (treino, marcação, save, campanha, calendário). Sem Phaser. |
| `src/data/` | Conteúdo em JSON: diálogos, livros, mapas, passos do treino. |
| `src/game/` | Camada Phaser: cenas, jogador, interface. |
| `src/platform/` | Adaptadores de armazenamento e dispositivo. |
| `tests/` | Testes Vitest. |

## Estado atual

MVP **US1 – Treino de acólito** (arte provisória gerada por código). Próximas fatias: marcação
da missa do dia real (US2), grupo de mensagens (US3), agenda e campanha (US4), Android/iOS.
