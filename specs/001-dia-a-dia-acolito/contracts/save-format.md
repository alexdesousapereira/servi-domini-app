# Contract: formato do save

- **Chave de armazenamento**: `servi-domini/save` (Capacitor Preferences no mobile, `localStorage`
  no PC/web).
- **Conteúdo**: `JSON.stringify(GameSave)` — ver [data-model.md §6](../data-model.md).
- **Versão atual**: `schemaVersion: 1`.

```json
{
  "schemaVersion": 1,
  "campaign": { "phase": "treino", "lastPlayedDate": "2026-11-28" },
  "training": { "step": "chegada", "completedSteps": [], "attempts": {} },
  "currentDay": null,
  "history": {},
  "messages": [],
  "flags": {},
  "player": { "outfit": "comum", "location": "exterior", "x": 120, "y": 160 },
  "stats": { "massesServed": 0, "perfectMarkings": 0 }
}
```

## Regras

1. **Quando salvar**: ao concluir passo do treino, ao confirmar marcação, ao fim de cada missa, ao
   responder mensagem e ao confirmar o resumo do dia (FR-021). Salvar é idempotente.
2. **Retomada**: ao abrir, se `currentDay` está aberto, o jogo retoma no início da atividade em
   andamento daquele dia (edge case "fechar no meio").
3. **Datas**: `lastPlayedDate` nunca diminui; `history` é indexado por `IsoDate`.
4. **Migração**: `migrate(raw)` aplica funções `v(n) → v(n+1)` em sequência. Cada nova versão
   exige migração + teste com um save de exemplo da versão anterior em `tests/core/progress/fixtures/`.
5. **Corrompido**: JSON inválido ou irreparável → manter cópia em `servi-domini/save.bak`, avisar o
   jogador e oferecer novo jogo; nunca apagar silenciosamente.
6. **Sem dados pessoais**: o save não guarda nome real, contatos ou localização do jogador.
