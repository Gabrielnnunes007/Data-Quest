# DATA QUEST · Especificação do sistema

> Documento de referência do projeto: o que o sistema faz, como está construído e quais regras ele segue.
> O histórico de mudanças e decisões fica em [LOG.md](LOG.md). Instalação e uso estão no [README](../README.md) e no [PASSO-A-PASSO](../PASSO-A-PASSO.md).
>
> **Versão descrita:** commit `f47ef50` (12/10/2026) · migrations até `20261009000700_hardening.sql`

---

## 1. Visão do produto

**O que é:** um RPG de evolução profissional em Dados. O jogador começa como *Data Apprentice* e atravessa o **Data Realm** até o destino final, o **First Data Job**.

**Para quem:** quem está migrando ou evoluindo para análise de dados e quer treinar SQL, Python, Power BI, projetos, inglês e carreira com prática verificada, e não só com checklist.

**Princípios:**
1. **Prática verificada.** O SQL e o Python rodam de verdade no navegador, e o servidor confere o resultado sem nunca enviar o gabarito.
2. **Servidor autoritativo.** XP, moedas, streak, desbloqueios e conquistas são calculados no Postgres. O frontend só apresenta.
3. **Não punitivo.** Streak com dia de graça e escudo, erros não custam progresso, revisão espaçada em vez de castigo.
4. **Treinar o que a vaga cobra.** Simulado com tempo, code review de SQL, casos de stakeholder e entrevista.
5. **Conteúdo como código.** Todo o conteúdo é TypeScript versionado, validado por um build que executa as soluções de referência.

---

## 2. Stack e infraestrutura

| Camada | Tecnologia | Observação |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite + Tailwind 4 | SPA com lazy loading por rota |
| SQL no navegador | PGlite (Postgres em WebAssembly) | Consulta roda numa transação com rollback |
| Python no navegador | Pyodide 0.26.4 + pandas (Web Worker) | Mesmo *prelude* usado no build |
| Backend | Supabase: Postgres, Auth e RLS | Toda a regra de negócio em funções RPC |
| Deploy | Netlify, automático a cada push na branch `master` | `netlify.toml` define o build e o redirect de SPA |
| Repositório | GitHub `Gabrielnnunes007/data-quest` | |

**Variáveis de ambiente (Netlify e `.env.local`):** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e, opcionalmente, `VITE_PYODIDE_URL`. A anon key é pública por design; a `service_role` key nunca vai para o frontend.

---

## 3. Arquitetura

```
Navegador (React)
  ├─ lê conteúdo e estado do jogador  ── supabase.from(...)  (RLS: só leitura do que é seu)
  ├─ roda SQL (PGlite) / Python (Pyodide) localmente
  ├─ calcula a impressão digital (SHA-256) do resultado
  └─ chama a RPC ── supabase.rpc('submit_*') ──▶ Postgres (security definer, search_path = '')
                                                 ├─ valida pré-requisitos (fase, missão, etapa)
                                                 ├─ compara com a chave no schema private
                                                 ├─ concede XP/moedas, streak, conquistas, desbloqueios
                                                 └─ devolve { ..., events: [...] } ──▶ UI anima
```

### 3.1 Verificação sem gabarito no cliente

- **SQL/Python:** `resultSetFingerprint(rows, ordered)`. Valores normalizados (números com 2 casas, datas `YYYY-MM-DD`), nomes e ordem das colunas ignorados e ordem das linhas só quando `ordered = true`.
- **Múltipla escolha:** `choiceFingerprint(exerciseId, índice 1-based)`.
- **Resposta curta:** `answerFingerprint(exerciseId, valor, formato)`. Formato `number` aceita vírgula, `R$` e `%`; `text` ignora maiúsculas, acentos e pontuação final.
- **Bosses:** `columnFingerprint` por coluna indexada por chave, de modo que uma única consulta pode acertar vários objetivos.
- Chaves ficam em `private.exercise_keys`, `private.boss_objective_keys` e `private.exam_answers`. Explicações ficam em `private.exercise_explanations` e só são devolvidas após um acerto.

### 3.2 Eventos

As RPCs devolvem uma lista de eventos (`xp`, `coins`, `level_up`, `achievement`, `streak`, `daily_minimum`, `mission_completed`, `exam_unlocked`, `boss_unlocked`, `stage_completed`, `stage_unlocked`, `boss_damage`, `boss_defeated`, `recovery_*`, `item*`, `reward_redeemed`). O motor diz *o que aconteceu* e a UI decide *como celebrar* (toasts, Level Up, Boss derrotado). O tipo está em `src/types/events.ts`.

### 3.3 Helpers internos (schema `private`)

| Função | Papel |
|---|---|
| `require_user()` | Exige login e devolve o `auth.uid()` |
| `cfg(key)` | Lê um valor de `game_config` |
| `today(uid)` | Data local do jogador, respeitando o fuso do perfil |
| `grant(uid, xp, coins, reason, source_type, source_id)` | Lança no ledger de XP e moedas, aplica o XP Boost e o level up, e devolve eventos |
| `register_activity(uid, minutes, exercises)` | Mínimo diário e streak |
| `log_activity(...)` | Linha no histórico (`activity_log`) |
| `check_achievements(uid)` | Avalia conquistas pendentes via `achievement_met(uid, condition)` |
| `review_interval(box)` | Intervalo do Leitner (1, 3, 7, 14 e 30 dias) |
| `daily_exercise(day)` / `daily_streak(uid)` | Sorteio e sequência do Desafio Diário |

> `achievement_met` é redefinida em cada migration que cria um tipo de condição novo. Ao mexer nela, copie a versão mais recente (hoje em `..._practice.sql`).

---

## 4. Modelo de dados

### 4.1 Migrations (rodar sempre nesta ordem)

| # | Arquivo | O que cria |
|---|---|---|
| 1 | `20261008000100_schema.sql` | Todas as tabelas base, RLS, grants, trigger de cadastro |
| 2 | `20261008000200_game_engine.sql` | Motor: exercícios, prova, boss, dicas, estudo, loja, itens, projetos |
| 3 | `20261008000300_all_territories.sql` | Tipos `choice`/`answer`/`deliverable`, boss `quiz`, explicações |
| 4 | `20261009000400_nightmare.sql` | Modo Pesadelo (`bosses.requires_boss_id`) |
| 5 | `20261009000500_study_tools.sql` | Grimório, Simulado e Mapa de Fraquezas |
| 6 | `20261009000600_practice.sql` | Drills (Code Review e Stakeholder) e Desafio Diário |
| 7 | `20261009000700_hardening.sql` | Fecha brechas de farm de XP e corridas: trava por jogador, limites diários, fuso validado, boss de quiz, Recovery Quest, prova reprovada sem gabarito |
| 9 | `20261012000900_streak_time.sql` | Dia válido único (`private.day_is_valid`), ofensiva recalculada (`get_streak`, `streak_protections`), tempo medido por minuto (`study_minutes`, `record_study_pulse`), gráfico (`get_study_time`), estudo externo retroativo (7 dias) e editável (24 h) |
| 8 | `20261009000800_content_lifecycle.sql` | Conteúdo arquivado em vez de apagado (`archived_at`), histórico protegido (FKs `on delete restrict`), `campaign_stages.tier`, missões bônus (`missions.is_optional`), Modo Prova sorteado (`exam_draws`, `start_exam`) |

Todas podem ser executadas de novo sem quebrar nada (`if not exists`, `create or replace`).

### 4.2 Tabelas

**Conteúdo** (leitura para `authenticated`, escrito pelo seed):
`game_config`, `titles`, `subjects`, `topics`, `campaigns`, `campaign_stages`, `missions`, `exercises`, `datasets`, `exam_questions`, `bosses`, `boss_objectives`, `boss_hint_slots`, `achievements`, `inventory_items`, `default_rewards`, `drills`.

- `exercises` pertence a uma missão **ou** a um drill (`check ((mission_id is null) <> (drill_id is null))`).
- `bosses.requires_boss_id` aponta para o boss base quando o boss é um Pesadelo. Os índices parciais garantem um boss regular e um Pesadelo por fase.
- `archived_at` em `missions`, `exercises`, `exam_questions`, `bosses`, `boss_objectives` e `boss_hint_slots`: conteúdo que saiu de `/content` fica arquivado. O motor e o app ignoram linhas arquivadas; o histórico dos jogadores nelas continua.
- Nenhuma tabela de jogador apaga em cascata a partir do conteúdo: as FKs são `on delete restrict` (migration 0008). Apagar um exercício já jogado falha em vez de levar as tentativas junto.
- `campaign_stages.tier` (`inicial`, `intermediario`, `avancado`) nas 30 fases de SQL, Python e Power BI. `missions.is_optional` marca as missões bônus.

**Jogador** (RLS `user_id = auth.uid()`, somente leitura; escrita só por RPC):
`profiles`, `streaks`, `daily_goals`, `user_stage_progress`, `user_missions`, `mission_attempts`, `exam_attempts`, `exam_draws`, `user_bosses`, `boss_attempts`, `user_hints`, `recovery_quests`, `xp_transactions`, `coin_transactions`, `user_achievements`, `user_inventory`, `activity_log`, `study_sessions`, `user_reviews`, `mock_tests`, `drill_attempts`, `user_drills`, `daily_challenge_results`.

**Do usuário** (CRUD do dono): `rewards`, `reward_redemptions`, `projects`, `project_tasks`, `career_tasks`.

**Privadas** (schema `private`, sem acesso pela API): `exercise_keys`, `exercise_explanations`, `exam_answers`, `boss_objective_keys`, `boss_hints`, `mock_test_answers`.

### 4.3 RPCs públicas (execute apenas para `authenticated`)

| Área | Funções |
|---|---|
| Campanha | `submit_exercise`, `start_exam(p_stage)`, `submit_exam`, `submit_boss_attempt`, `get_boss_hints`, `buy_hint` |
| Estudo e economia | `log_study_session`, `redeem_reward`, `buy_item`, `use_item`, `claim_project_rewards`, `bootstrap_player` |
| Grimório | `get_review_queue(p_limit)`, `submit_review(p_exercise, p_fingerprint, p_query)` |
| Simulado | `start_mock_test(p_campaign, p_size, p_minutes)`, `get_mock_test`, `submit_mock_answer`, `finish_mock_test` |
| Mapa | `get_weakness_map()` |
| Prática | `submit_drill_step(p_exercise, p_fingerprint, p_answer)` |
| Desafio Diário | `get_daily_challenge()`, `submit_daily_challenge(p_fingerprint, p_answer)` |

---

## 5. Regras de jogo

Os valores numéricos vivem em `content/catalog.ts` (`gameConfig`) e vão para a tabela `game_config`. Para mudar um valor, altere o catálogo e regenere o seed, sem mexer em SQL.

### 5.1 Progressão
- **Territórios** correm em paralelo. Dentro de um território, a fase seguinte só abre depois do boss da anterior.
- **Fase:** missões de 5 exercícios em sequência → **Modo Prova** → **Boss** → próxima fase.
- **Missões bônus:** nas 11 fases iniciais (tier `inicial`), as missões 4 e 5 (caso aplicado e armadilhas) são bônus: pagam XP e moedas, mas não bloqueiam a prova. Uma missão bônus espera as obrigatórias e as bônus anteriores. Fases intermediárias e avançadas, e os territórios Projetos, Inglês e Carreira, não mudaram.
- **Modo Prova:** cada fase tem um banco de 10 perguntas; cada tentativa sorteia `exam_questions_per_attempt` (5) e passa com `exam_pass_percent` (80%, ou seja 4 de 5). O sorteio fica em `exam_draws` até a entrega, então recarregar a página não troca as perguntas. Reprovou: pode tentar de novo na hora (`exam_retry_cooldown_seconds` = 0), com um novo sorteio. Um app antigo que não chama `start_exam` é corrigido no banco inteiro (8 de 10).
- **First Data Job:** abre quando caem os 7 guardiões finais.
- **Nível:** XP acumulado para o nível L = `50 · L · (L − 1)`. Títulos nos níveis 1, 4, 8, 13, 19 e 26.

### 5.2 Boss e Modo Pesadelo
- Boss: 100 HP, objetivos dão dano, o dano persiste entre tentativas, dicas pagas (moedas ou Hint Token).
- **Recovery Quest:** depois de 2 tentativas seguidas sem dano, o jogador refaz 2 exercícios da fase indicada e ganha +30 XP e 1 Hint Token.
- **Pesadelo** (7 bosses finais): abre depois do boss normal, tem 150 HP (6 × 25), não tem dicas e dá +800 XP e +300 moedas. Não muda a conclusão da fase. Vencer os 7 dá a conquista `nightmare-legend` e o título **Lenda dos Dados**.

### 5.3 Ofensiva, mínimo diário e tempo de estudo (migration 0009)
- **Dia de estudo:** a data no fuso do perfil (`private.local_day`). Todos os limites diários, o mínimo e a ofensiva usam essa regra.
- **Dia válido** (`private.day_is_valid` sobre `daily_goals`): 15 min (registrados + medidos no app) **ou** 1 exercício resolvido **ou** 1 Modo Prova entregue **ou** tentativa errada com 5+ min medidos. Tentativas erradas, ataques sem dano e provas entram por trigger.
- **Ofensiva recalculada:** dias válidos consecutivos terminando hoje (ou ontem, enquanto hoje está aberto). Dias sem estudo podem ser cobertos por `streak_protections` (`grace`: 1 a cada 7 dias; `shield`: escudo do inventário), gravados no momento em que a falta é coberta. Se o jogador registra estudo num dia protegido, o escudo volta. Quando a corrente quebrou mas as proteções livres ainda cobrem a falta, `get_streak` devolve `at_risk`. O recorde nunca diminui. `streaks` virou cache.
- **Tempo no app:** o cliente (`StudyPulse`) manda 1 pulso por minuto numa tela de estudo visível e com interação nos últimos 2 min. `study_minutes` tem PK (usuário, minuto): duas abas ou recarregar não duplicam. Cada minuto vai para o dia local em que aconteceu (sessão que atravessa a meia-noite se divide).
- **Estudo externo:** até `study_backdate_days` (7) para trás, XP pago no dia do registro, limite diário de XP contado pelos minutos registrados hoje (`rewarded_minutes`, não diminui ao editar). Correção ou exclusão (soft delete) por `study_edit_hours` (24); o dia e a ofensiva seguem os valores corrigidos, as moedas do mínimo são pagas uma vez por dia.
- **Telas:** `/ofensiva` (calendário mensal, legenda com ícones, proteções, detalhe do dia) e painel de tempo em `/progresso` (dia/semana/mês, por área, barras empilhadas app + externo, toque lista os registros).
- A sequência do Desafio Diário passou a se chamar "sequência do desafio".

### 5.3.1 Regras anteriores (referência)
- **Mínimo diário:** 15 minutos de estudo **ou** 1 exercício resolvido.
- **Streak não punitiva:** um dia de graça a cada 7 dias ou um **Streak Shield** salva a sequência. A melhor sequência fica registrada.

### 5.4 Ferramentas de estudo
- **Grimório (Leitner):** todo exercício resolvido, exceto entregas, vira card. Acerto sobe uma caixa (1, 3, 7, 14 e 30 dias); erro volta para a caixa 1 no dia seguinte. +5 XP e +1 moeda por acerto, até 30 cards pagos por dia.
- **Simulado:** 5 a 20 questões de missões já concluídas de um território, com 10 a 90 minutos. As respostas ficam em `private` até a entrega, que tem 10 s de tolerância. +15 XP por acerto, +50 de bônus ao passar (70%). Só os 3 primeiros simulados do dia pagam.
- **Mapa de Fraquezas:** nota de 0 a 100 por fase, uma média ponderada das taxas de acerto (missões 1, revisões 1,25, prova 1, simulado 1,25, boss 0,5). Com menos de 5 respostas a nota é marcada como provisória. Questão de simulado em branco conta como erro.

### 5.5 Prática (drills)
- Treinos em etapas fora da campanha. Cada um abre quando a fase indicada em `requires_stage_id` é concluída.
- As etapas têm que ser feitas em ordem. A recompensa sai uma vez só, quando todas as etapas estão certas: +120 XP e +40 moedas (Code Review) ou +180 XP e +60 moedas (Stakeholder).
- **Code Review de SQL (8):** achar o defeito, corrigir e medir o impacto.
- **Caso do Stakeholder (6):** fazer a pergunta de esclarecimento, a análise em SQL ou pandas e a comunicação do resultado.

### 5.6 Desafio Diário
- Um exercício por dia, o mesmo para todos: missões publicadas, tipos `sql`/`python`/`choice`/`answer`, dificuldade média ou difícil, ordenados por `md5(dia || ':' || id)`.
- Paga uma vez por dia: +40 XP e +15 moedas, mais +5 XP por dia de sequência (até +50).
- A sequência usa *gaps and islands* (`day - row_number()`) e continua viva até o fim do dia seguinte ao último resolvido.

### 5.7 Conquistas
São 42, definidas em `content/catalog.ts`. Tipos de condição: `mission_completed`, `bosses_defeated`, `boss_defeated`, `bosses_all`, `exercises_solved`, `exercises_total`, `perfect_exam`, `streak`, `study_minutes`, `subject_minutes`, `level`, `campaign_completed`, `projects_completed`, `projects_published`, `reviews_correct`, `mock_tests_passed`, `daily_streak`, `daily_solved` e `drills_completed` (com `mode` opcional).

### 5.8 Limites anti-farm (migration 0007)
Todos ficam em `game_config` (`content/catalog.ts`):
- **Uma ação por jogador por vez:** `private.lock_player(uid)` (advisory lock) no início de `submit_exercise`, `submit_drill_step`, `submit_boss_attempt`, `log_study_session` e `claim_project_rewards`. Duas requisições paralelas não recebem duas vezes.
- **Fuso horário:** só nomes reais (`pg_timezone_names`) e uma troca a cada `timezone_change_days` (7). O "hoje" de todos os limites diários depende dele.
- **Sessões de estudo:** até `max_daily_study_minutes` (600) por dia e um Daily Minimum por dia.
- **Projetos:** `max_project_rewards_per_day` (1) a cada 24 horas, então apagar e recriar não paga de novo.
- **Boss de quiz:** no máximo uma resposta por pergunta em cada ataque, e `boss_attempt_cooldown_seconds` (3) entre ataques.
- **Recovery Quest:** cada exercício conta uma vez, uma quest por objetivo e a sequência de erros zera quando a quest abre.
- **Modo Prova reprovado:** mostra só as habilidades para revisar (sem o certo/errado por questão). A espera `exam_retry_cooldown_seconds` existe, mas está em 0 desde a migration 0008: com 5 perguntas sorteadas de 10, repetir não revela o gabarito.
- **Simulado:** entregue mais de 10 minutos depois do prazo não rende XP; os vencidos são fechados ao começar outro.
- **Histórico:** `activity_log` registra o XP realmente creditado (com XP Boost).

---

## 6. Conteúdo

| Território | Fases | Observação |
|---|---|---|
| SQL Kingdom | 12 | Exercícios SQL verificados no PGlite |
| Python Forest | 10 | pandas no Pyodide |
| Power BI City | 8 | Escolha e resposta curta (DAX, modelagem, visuais) |
| Project Realm | 6 | Inclui entregas com checklist |
| English World | 7 | Inglês para dados |
| Career Realm | 6 | GitHub, currículo, LinkedIn, entrevistas |
| **Total** | **49** | 246 missões (22 bônus) e 1230 exercícios de missão, 490 perguntas de prova, 49 bosses + 7 Pesadelos, 14 drills (48 etapas) |

**Datasets** (`content/datasets/`): `kingdom` (lojas, vendedores, produtos, clientes, vendas e devoluções de jan a jun/2026), `gatekeeper` (arquivos Norte e Sul) e `forest` (colheitas, coletores, espécies e dados sujos para limpeza).

**Build do conteúdo** (`npm run content:build`, script `scripts/build-content.mts`):
1. Executa cada solução de referência (SQL no PGlite, Python no Pyodide) e falha se a solução quebrar, vier vazia ou devolver colunas diferentes das anunciadas.
2. Valida ids únicos, dano dos bosses somando o HP, mínimos de conteúdo por fase e referências entre fases, conquistas e drills.
3. Gera `supabase/seed.sql`, idempotente, e o mesmo conteúdo em `supabase/seed-parts/parte-NN-de-MM.sql` (hoje 12 partes), com até ~200 KB por parte por causa do limite do SQL Editor.
4. Antes de cada upsert, move as posições para +10000, assim reordenar o conteúdo não colide com a restrição de unicidade.
5. **Nunca apaga conteúdo:** o que saiu de `/content` recebe `archived_at`; o que volta é restaurado pelo upsert. No fim, `private.reconcile_stage_progress()` abre a prova para quem já cumpriu as missões obrigatórias (só avança, nunca volta).
6. **Ids são permanentes:** `content/id-registry.json` (gerado e versionado) guarda os ids ativos e os aposentados. Reusar um id aposentado para outro conteúdo quebra o build; se for o mesmo conteúdo voltando, tire o id de `retired` à mão.
7. O tier de cada fase fica em `content/tiers.ts`; o build exige tier em todas as fases de SQL, Python e Power BI e em nenhuma outra.

Sem internet, defina `PYODIDE_INDEX_URL` apontando para uma cópia local do Pyodide.

---

## 7. Frontend

### 7.1 Rotas

| Rota | Página |
|---|---|
| `/` | Início (painel, atalhos de estudo, Desafio Diário) |
| `/campanha`, `/campanha/:campaignId` | Mapa do reino e território |
| `/fase/:stageId`, `/missao/:missionId`, `/prova/:stageId`, `/boss/:bossId` | Ciclo da fase |
| `/missoes` | Próximas missões |
| `/pratica`, `/pratica/:drillId` | Prática (Code Review e Stakeholder) |
| `/desafio-diario` | Desafio Diário |
| `/grimorio` | Grimório de Revisão |
| `/simulado`, `/simulado/:testId` | Simulado |
| `/fraquezas` | Mapa de Fraquezas |
| `/progresso`, `/historico`, `/conquistas` | Estatísticas, histórico e conquistas |
| `/ofensiva` | Calendário de dias válidos e protegidos |
| `/loja`, `/inventario`, `/perfil` | Economia e perfil |
| `/first-data-job` | Destino final |

### 7.2 Módulos principais
- `src/features/exercise/ExerciseSolver.tsx`: telas de exercício compartilhadas por missão, Grimório, Simulado, drills e Desafio Diário. Cada tela decide para onde vai a resposta (`submit`) e como mostrar o retorno (`renderFeedback`). Rascunhos ficam no `localStorage` com a chave `dq-draft:<chave>`.
- `src/services/content.ts`: carrega o conteúdo uma vez por sessão. Drills são opcionais, então se a migration 0006 não rodou o resto do jogo funciona. Filtra no cliente as linhas com `archived_at`; a tela da prova cai no modo antigo (banco inteiro) se `start_exam` ainda não existir.
- `src/services/engine.ts`: wrappers das RPCs.
- `src/lib/game.ts`, `mastery.ts` e `practice.ts`: regras puras de status, domínio e desbloqueio.
- `src/layouts/AppLayout.tsx`: `NAV_GROUPS` é a fonte única dos destinos. Desktop: menu lateral agrupado. Celular: 5 abas fixas; "Estudar" e "Mais" abrem uma folha com os destinos do grupo.
- `src/components/ui/PageTitle.tsx`: título centralizado "Seção: título" + descrição, usado em todas as telas de seção.
- Arte 100% em SVG próprio, tokens de design no `@theme` do Tailwind e respeito a `prefers-reduced-motion`.

---

## 8. Qualidade

| Verificação | Como rodar | O que cobre |
|---|---|---|
| Testes do motor | `PGHOST=... ./scripts/test-db.sh` | Banco descartável, migrations + seed 2×, 22 blocos (RLS, campanha inteira, missões bônus, prova sorteada, Pesadelo, Grimório, Simulado, Mapa, drills, Desafio Diário, loja, limites anti-farm, arquivamento, isolamento entre jogadores) |
| Atualização com progresso | `PGHOST=... ./scripts/test-upgrade.sh [ref-base]` | Banco na versão anterior (migrations + seed de `origin/master`) com jogadores no meio da campanha → migrations novas 2× → partes do seed 2× → confere XP, moedas, missões e tentativas intactos e a prova aberta |
| Build do conteúdo | `npm run content:build` | Todas as soluções executadas e validadas |
| Tipos e build | `npm run build` | `tsc -b` + Vite |
| Lint | `npm run lint` | ESLint (0 erros) |
| Layout | `PGHOST=... POSTGREST=... ./scripts/ui-check/run.sh` | 19 telas em 360×800 e 1366×768 sem rolagem horizontal nem erro de console; abas e folhas do celular alcançam todos os destinos |

Toda entrega também foi testada no caminho de **atualização** (banco no estado anterior + migration nova + seed novo) e no navegador com Playwright.

---

## 9. Operação: como publicar uma atualização

1. Código: push na `master` publica sozinho na Netlify.
2. Banco: no **SQL Editor** do Supabase, rodar as migrations novas **em ordem** e depois **todas** as partes de `supabase/seed-parts/`, também em ordem. Uma parte sozinha pode depender da anterior; para repetir, repita a sequência inteira.
   - O seed nunca apaga conteúdo: o que saiu de `/content` é arquivado (`archived_at`) e o histórico dos jogadores fica.
3. Conferência:
   ```sql
   select (select count(*) from exercises where archived_at is null) as exercicios,
          (select count(*) from bosses where archived_at is null) as bosses,
          (select count(*) from achievements) as conquistas,
          (select count(*) from missions where is_optional) as missoes_bonus,
          (select value from game_config where key = 'exam_questions_per_attempt') as questoes_por_prova;
   -- esperado hoje: 1278 | 56 | 42 | 22 | 5
   ```
4. No navegador, **Ctrl+Shift+R**.

Regra de ouro: **migration sempre antes do seed**, porque o seed usa as colunas e tabelas que a migration cria.

---

## 10. Convenções

- Commits no formato `feat:` / `fix:` e mensagem em português.
- Conteúdo novo: o problema deve ser **de negócio** e não revelar a técnica. Os dados avaliados não podem ter empates, e os números citados nos textos têm que ser conferidos no dataset.
- Funções RPC: `security definer`, `set search_path = ''`, nomes totalmente qualificados e `grant execute` apenas para `authenticated`.
- Nada de segredo no repositório nem em variáveis `VITE_*` além da anon key.
