# Quickstart & Validação: Servi Domini

Guia para rodar o jogo no PC e validar cada história da [spec](./spec.md). Detalhes de API e dados
em [contracts/](./contracts/) e [data-model.md](./data-model.md).

## Pré-requisitos (Windows)

| Ferramenta | Para quê | Obrigatório |
|------------|----------|-------------|
| Node.js LTS (inclui npm) | rodar, testar e buildar | Sim |
| Chrome ou Edge | jogar no PC | Sim |
| Tiled | editar mapas | Para editar mapas |
| Android Studio + SDK (Java 17 já instalado) | gerar e instalar APK | Só para Android |
| Mac com Xcode, ou serviço de build na nuvem | gerar app iOS | Só para iOS |

## Comandos

```powershell
npm install            # primeira vez
npm run dev            # abre o jogo no navegador (http://localhost:5173) com recarga automática
npm test               # testes de regras e de dados (Vitest)
npm run build          # build de produção em dist/ (sem painel de data simulada)
npx cap sync android   # copia o build para o projeto Android
npx cap open android   # abre no Android Studio → Run para instalar no celular/emulador
```

Data simulada (somente em `npm run dev`): `http://localhost:5173/?data=2026-12-25`, ou painel
"Data" no canto da tela. Para começar do zero: botão "Novo jogo" no título, ou limpar o
`localStorage` do site.

## Cenários de validação

### V0 — Setup
`npm run dev` abre a tela de título sem erros no console; `npm test` passa.

### V1 — Treino (US1)
1. Novo jogo → Alex aparece em frente à igreja; Heliara dá boas-vindas.
2. Entrar na sacristia e interagir com o armário → Alex passa a usar a túnica.
3. Na marcação de exemplo, colocar uma fita errada → explicação + nova tentativa.
4. Concluir → mensagem de conclusão; recarregar a página → o treino continua concluído.
**Esperado**: 10–20 min para um jogador novo (SC-001).

### V2 — Marcação do dia (US2)
Com treino concluído, abrir `?data=2026-11-29` (1º Domingo do Advento, ano B, roxo):
1. O missal mostra "1º Domingo do Advento", tempo do Advento, cor roxa.
2. Volume correto = Lecionário Dominical; leituras Is 63,16b-17.19b; 64,2b-7 · Sl 79(80) ·
   1Cor 1,3-9 · Mc 13,33-37 (conferir com o lecionário na carga de dados).
3. Marcar tudo certo → missa sem interrupções, avaliação 100.
4. Repetir com o prefácio errado → atraso visível na missa e explicação no final.

### V3 — Mensagens (US3)
1. Numa sexta-feira de jogo, chega a mensagem de escala de Heliara (ícone do celular com badge).
2. Responder "Confirmado" → a missa de domingo aparece na agenda.
3. Simular o dia seguinte sem responder outra mensagem com prazo → Heliara manda lembrete.

### V4 — Agenda, preceitos e campanha (US4)
1. `?data=2026-12-08` → agenda destaca a missa da Imaculada Conceição como **obrigatória**.
2. Não ir à missa e fechar o dia → resumo registra falta; Heliara comenta.
3. Jogar 2026-12-10 e depois abrir com `?data=2026-12-05` → o jogo continua em 2026-12-10
   (não volta no tempo).
4. Abrir com `?data=2026-12-20` após ausência → aviso de dias perdidos, sem penalidade.
5. Com treino concluído antes de 2026-11-29, jogar `?data=2027-11-21` (Cristo Rei) e confirmar o
   resumo → encerramento da campanha; o dia seguinte abre em modo livre.

### V5 — Calendário (SC-008), automatizado em `npm test`
Datas de referência mínimas:

| Data | Celebração esperada | Cor | Preceito |
|------|---------------------|-----|----------|
| 2026-11-29 | 1º Domingo do Advento (início do ano B) | roxo | sim |
| 2026-12-08 | Imaculada Conceição | branco | sim |
| 2026-12-25 | Natal do Senhor | branco | sim |
| 2027-01-03 | Epifania do Senhor (transferida p/ domingo) | branco | sim |
| 2027-02-10 | Quarta-feira de Cinzas | roxo | não |
| 2027-03-28 | Domingo de Páscoa | branco | sim |
| 2027-05-09 | Ascensão do Senhor (transferida p/ domingo) | branco | sim |
| 2027-05-16 | Pentecostes | vermelho | sim |
| 2027-05-27 | Corpus Christi | branco | sim |
| 2027-10-12 | N. Sra. Aparecida | branco | não* |
| 2027-11-21 | Cristo Rei | branco | sim |

Nota: o ano litúrgico iniciado em 2026-11-29 termina em 2027 → ciclo dominical **B**, ferial **I**.
(*) confirmar no Diretório Litúrgico CNBB se Aparecida é dia de preceito; ajustar o teste conforme
a fonte.

### V6 — Mobile
`npm run build && npx cap sync android && npx cap open android` → instalar no aparelho; jogar o
treino com toque; fechar o app no meio da marcação e reabrir → retoma no início da marcação;
fluidez sem travadas (SC-007).
