# Contract: arquivos de conteúdo (`src/data`)

Todo arquivo de conteúdo é JSON UTF-8, textos em pt-BR, e é validado por `tests/data/` (schema +
regras de integridade). Uma alteração de conteúdo que quebre um schema faz a suíte de testes falhar.

## `liturgy/santoral-br.json`

```json
[
  { "id": "n-sra-aparecida", "name": "Nossa Senhora da Conceição Aparecida, Padroeira do Brasil",
    "month": 10, "day": 12, "rank": "solenidade", "color": "branco",
    "readingsKey": "santoral/n-sra-aparecida" },
  { "id": "assuncao", "name": "Assunção de Nossa Senhora", "month": 8, "day": 15,
    "rank": "solenidade", "color": "branco", "transferToSunday": true }
]
```
Regras: `id` único; `month/day` válidos; `rank` ∈ data-model; `readingsKey` existe no lecionário
ou a entrada declara `"simplification": true`.

## `liturgy/lecionario/{dominical,semanal,santoral}.json`

```json
{
  "dominical/A/advento-1": {
    "firstReading": { "ref": "Is 2,1-5", "title": "Primeira leitura", "summary": "Todas as nações virão ao monte do Senhor." },
    "psalm":        { "ref": "Sl 121(122)", "title": "Salmo", "summary": "Vamos com alegria à casa do Senhor." },
    "secondReading":{ "ref": "Rm 13,11-14a", "title": "Segunda leitura", "summary": "A noite vai adiantada, o dia vem chegando." },
    "gospel":       { "ref": "Mt 24,37-44", "title": "Evangelho", "summary": "Vigiai, pois não sabeis o dia." },
    "page": 3
  }
}
```
Regras: `ref` no formato da Bíblia litúrgica (`Livro cap,vers-vers`); `summary` escrito pelo
projeto (≤ 120 caracteres), nunca o texto bíblico oficial; `page` inteiro positivo.

## `books/missal.json`

```json
{ "id": "missal", "name": "Missal Romano",
  "sections": [
    { "id": "ordinario", "label": "Ordinário da Missa", "page": 401, "group": "ordinario" },
    { "id": "prefacio-advento-1", "label": "Prefácio do Advento I", "page": 412, "group": "prefacio" },
    { "id": "oe-2", "label": "Oração Eucarística II", "page": 478, "group": "oracao-eucaristica" }
  ] }
```
Regras: páginas são do **jogo** (fictícias e coerentes), não do Missal impresso; `id` único.

## `training-celebration.json`

Uma `Celebration` fixa (data-model §1) usada só no treino, com `"simplification": true`, mais o
`Readings` correspondente embutido no mesmo arquivo (`{ "celebration": {…}, "readings": {…} }`).

## `training.json`

Lista ordenada de passos: `{ "id", "location", "objective", "dialogId", "completeWhen": { ... } }`.

## `dialogs/*.json`

```json
{ "id": "heliara-boas-vindas",
  "lines": [ { "speaker": "heliara", "text": "Seja bem-vindo, Alex! Vamos começar o seu treino?" } ],
  "choices": [ { "text": "Vamos!", "next": null } ] }
```

## `messages/*.json`

Lista de `MessageDef` (ver data-model §4):

```json
{ "id": "escala-domingo", "author": "heliara",
  "text": "Bom dia, acólitos! Domingo, missa das {hora}. Quem confirma?",
  "trigger": { "on": "dayStart", "when": { "weekday": 5 } },
  "replies": [
    { "id": "sim", "text": "Confirmado! 🙏", "effects": [ { "type": "addCommitment", "daysAhead": 2, "kind": "missa" } ] },
    { "id": "nao", "text": "Esse domingo não consigo.", "effects": [ { "type": "setFlag", "key": "recusou-escala" } ] }
  ],
  "deadlineHours": 24,
  "onNoReply": [ { "type": "sendMessage", "defId": "lembrete-escala" } ] }
```
Regras: todo `defId` referenciado existe; `trigger.on` ∈ lista do data-model; `weekday` usa
`0 = domingo … 6 = sábado` (no exemplo, `5` = sexta-feira).

## Configuração da paróquia `parish.json`

`{ "name": "Paróquia Nossa Senhora Aparecida", "city": "Eloi Mendes", "massTimes": { "sunday": ["07:00","19:00"], "weekday": ["19:00"] } }`
(horários são do jogo; ajustar conforme a paróquia real se desejado).
