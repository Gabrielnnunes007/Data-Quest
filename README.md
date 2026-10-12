# DATA QUEST

RPG de evolução profissional em Dados. Você começa como **Data Apprentice** e atravessa o **Data Realm** (SQL Kingdom, Python Forest, Power BI City, Project Realm, English World, Career Realm) até o destino final: o **First Data Job**.

Não é um checklist com tema de jogo. Missões são **resolvidas e verificadas** (o SQL roda de verdade), bosses têm HP e só tomam dano com respostas certas, e toda a economia (XP, Data Coins, streak, itens) é calculada no servidor.

> 📘 Especificação completa em [docs/SPECS.md](docs/SPECS.md) · histórico e decisões em [docs/LOG.md](docs/LOG.md).

**Stack:** React 19 + TypeScript + Vite + Tailwind 4 · Supabase (Postgres, Auth, RLS) · PGlite (Postgres em WebAssembly, no navegador) · deploy na Netlify.

---

## Sumário

1. [O que já está jogável](#o-que-já-está-jogável)
2. [Arquitetura e decisões técnicas](#arquitetura-e-decisões-técnicas)
3. [Configurar o Supabase](#configurar-o-supabase)
4. [Deploy na Netlify](#deploy-na-netlify)
5. [Desenvolvimento local](#desenvolvimento-local)
6. [Editar conteúdo (fases, missões, bosses, recompensas)](#editar-conteúdo)
7. [Regras do jogo](#regras-do-jogo)
8. [Estrutura de pastas](#estrutura-de-pastas)
9. [Roadmap V2](#roadmap-v2)

---

## O que já está jogável

| Área | Estado |
|---|---|
| **SQL Kingdom** | 12 fases (SELECT → SQL FINAL BOSS), 305 exercícios SQL verificados no navegador |
| **Python Forest** | 10 fases de pandas, 250 exercícios Python executados no navegador (Pyodide) |
| **Power BI City** | 8 fases (modelagem, Power Query, DAX, CALCULATE, inteligência de tempo, visuais, storytelling) |
| **Project Realm** | 6 fases: planejamento, dados, análise (com SQL), dashboard, portfólio e projeto final |
| **English World** | 7 fases de inglês para dados, da leitura técnica à entrevista em inglês |
| **Career Realm** | 6 fases: GitHub, currículo, LinkedIn, entrevista técnica, comportamental e processo seletivo |
| **Total** | 49 fases, 1230 exercícios de missão (5 missões por fase, incluindo um caso aplicado e uma missão de armadilhas; 5 exercícios por missão), 490 questões de prova (10 por fase) e **49 bosses (um por fase)**, mais **7 bosses do Modo Pesadelo** nas fases finais |
| **First Data Job** | Abre quando os 7 guardiões finais caem (SQL, Python, Power BI, Portfolio, Project, Interview e Career) |
| **Desbloqueio** | Dentro de cada território, a fase seguinte só abre depois do boss da anterior. Os territórios correm em paralelo |
| Personagem, níveis, títulos, XP, Data Coins | ✅ |
| Streak não punitiva + Daily Minimum + Streak Shield | ✅ |
| Reward Shop (recompensas reais, editáveis) + histórico de resgates | ✅ |
| Inventário (Streak Shield, Hint Token, XP Boost) | ✅ |
| Prática: 8 Code Reviews de SQL, 6 Casos do Stakeholder e Desafio Diário | ✅ |
| Grimório de Revisão, Simulado de Teste Técnico e Mapa de Fraquezas | ✅ |
| 42 conquistas, histórico filtrável, estatísticas com gráficos | ✅ |
| Level Up, Boss derrotado, toasts de recompensa | ✅ |
| Mobile-first (bottom nav) e desktop (sidebar) | ✅ |

---

## Arquitetura e decisões técnicas

### 1. Servidor autoritativo (o cliente não "se dá" XP)

Toda mutação de estado do jogador passa por **funções RPC no Postgres** (`security definer`, `search_path = ''`). As tabelas do jogador são **somente leitura** para o usuário via RLS; não existe `insert/update` direto em `profiles.xp`, `user_missions`, `user_bosses` etc.

```
Browser ──supabase.rpc('submit_exercise')──▶ Postgres
                                              ├─ valida pré-requisitos (fase/missão desbloqueada)
                                              ├─ compara a resposta com a chave privada
                                              ├─ concede XP/coins, streak, conquistas, desbloqueios
                                              └─ devolve uma lista de eventos ──▶ UI anima (toasts, Level Up…)
```

**Por quê:** num app de gamificação, se o cliente calcula recompensas, qualquer pessoa abre o DevTools e vira Data Master. Com regras no banco, o frontend é só apresentação. Em ambiente corporativo é o mesmo padrão de "regra de negócio no backend, nunca confiar no cliente".

O retorno em **eventos** (`xp`, `level_up`, `achievement`, `boss_damage`, `boss_defeated`, `stage_unlocked`…) desacopla o motor da UI: o motor diz *o que aconteceu*, a UI decide *como celebrar*.

### 2. Verificação de SQL sem enviar o gabarito ao navegador

O desafio: o aluno precisa executar SQL de verdade, mas o gabarito não pode ir para o cliente.

1. Cada exercício tem um **dataset** (tabelas fictícias do reino). O navegador carrega o dataset no **PGlite**, um PostgreSQL real compilado para WebAssembly. A consulta roda dentro de uma transação que **sempre faz rollback**, então o aluno não consegue "estragar" os dados.
2. O cliente calcula uma **impressão digital (SHA-256)** do resultado: valores normalizados (números arredondados em 2 casas, datas `YYYY-MM-DD`), ignorando nomes e ordem das colunas. A ordem das linhas só conta quando o exercício exige (`ordered`).
3. O servidor compara essa impressão com o hash guardado no schema **`private`**, que não é exposto pela API.

Nos **bosses**, a impressão é **por coluna, indexada por chave** (`store_id`, `customer_id`…). Assim, uma única consulta com várias colunas pode acertar vários objetivos de uma vez, e o boss perde HP por objetivo resolvido. O dano persiste entre tentativas.

**Trade-off assumido:** um aluno determinado poderia gerar hashes por força bruta, mas para isso precisaria acertar o resultado, que é justamente o exercício. Para um app de estudo pessoal o modelo é sólido, e o gabarito nunca trafega.

### 3. RLS e privilégios mínimos

- **Conteúdo** (fases, missões, bosses, conquistas): leitura para `authenticated`.
- **Dados do jogador**: `select` somente onde `user_id = auth.uid()`.
- **Recompensas, projetos e tarefas de carreira**: CRUD do próprio dono (é conteúdo do usuário, não do jogo).
- **`profiles`**: grant de `update` apenas nas colunas `display_name`, `avatar` e `timezone`.
- **`anon`**: sem acesso a nada.
- Funções RPC: `execute` apenas para `authenticated`.
- Schema **`private`**: gabaritos, chaves de prova e textos de dicas pagas.

A migration começa com `revoke all` e concede permissões por categoria. É mais fácil auditar "o que foi liberado" do que "o que esqueceram de bloquear".

### 4. Conteúdo como código

Fases, missões, provas e bosses são escritos em **TypeScript** (`/content`). O script `npm run content:build`:

1. executa **cada solução de referência**: SQL no PGlite e Python no Pyodide com pandas (se a solução estiver errada, o build falha);
2. valida colunas, resultados não vazios, dano dos bosses somando o HP (100, ou o `maxHp` do boss), ids únicos e referências entre fases;
3. gera `supabase/seed.sql` **idempotente** (upserts), que pode ser reaplicado sem duplicar nada, e a mesma coisa dividida em `supabase/seed-parts/` (até ~200 KB por parte, porque o SQL Editor do Supabase recusa consultas grandes).

Tipos de exercício: `sql`, `python` (verificados pelo resultado), `choice` e `answer` (múltipla escolha e resposta curta, com a chave guardada só no servidor) e `deliverable` (tarefa real com checklist e evidência: link ou texto). Bosses podem ser `sql`, `python` ou `quiz` (um caso de negócio com perguntas).

Para validar só um território sem gerar o seed: `DQ_ONLY=python-forest npm run content:build`.

O build do Python baixa o Pyodide da CDN (precisa de internet). Sem internet, aponte `PYODIDE_INDEX_URL` para uma cópia local do Pyodide 0.26.4.

**Por quê:** conteúdo versionado no Git, revisável em PR, tipado e testado. Editar uma missão é editar um arquivo, não fazer `UPDATE` na mão em produção.

### 5. Frontend

- Lazy loading por rota. O PGlite (~3 MB gzip) só é baixado nas telas com editor SQL; o bundle inicial fica em ~95 KB gzip.
- Arte em **SVG próprio** (territórios, bosses, emblemas, avatares): sem assets pesados e nítida em qualquer tela.
- Design tokens no `@theme` do Tailwind 4 (`abyss`, `arcane`, `gold`, `blood`, `life`…).
- `prefers-reduced-motion` respeitado.

---

## Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Aplique **as migrations em ordem** e depois o seed. Escolha uma das opções:

   **Opção A: SQL Editor (mais simples).** No painel do projeto, abra *SQL Editor*, cole e execute, nesta ordem:
   1. `supabase/migrations/20261008000100_schema.sql`
   2. `supabase/migrations/20261008000200_game_engine.sql`
   3. `supabase/migrations/20261008000300_all_territories.sql`
   4. `supabase/migrations/20261009000400_nightmare.sql`
   5. `supabase/migrations/20261009000500_study_tools.sql`
   6. `supabase/migrations/20261009000600_practice.sql`
   7. `supabase/migrations/20261009000700_hardening.sql`
   7. `supabase/seed-parts/parte-*.sql`, em ordem (ou `supabase/seed.sql` inteiro pelo psql)

   Já tinha a versão anterior instalada? Rode as migrations que faltam (`..._all_territories.sql`, `..._nightmare.sql`, `..._study_tools.sql`, `..._practice.sql` e `..._hardening.sql`) e depois as partes do seed novo. O progresso é mantido, e as fases novas abrem no próximo login.

   **Opção B: Supabase CLI.**
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-do-projeto>
   npx supabase db push                        # aplica supabase/migrations
   psql "<connection string>" -f supabase/seed.sql
   ```

3. **Auth:** em *Authentication → Providers → Email*, deixe o provedor Email ativo. Para uso pessoal, você pode desativar *Confirm email* e entrar logo após o cadastro. Se mantiver a confirmação, configure em *Authentication → URL Configuration* o **Site URL** com a URL da Netlify.
4. Pegue a **Project URL** e a **anon public key** em *Project Settings → API*.

> A anon key é pública por design: ela vai para o navegador. Quem protege os dados é o RLS. **Nunca** coloque a `service_role` key no frontend nem em variáveis `VITE_*`.

Um trigger em `auth.users` cria automaticamente o perfil, a streak, o inventário inicial (1 Streak Shield, 1 Hint Token) e as recompensas padrão de cada novo usuário.

---

## Deploy na Netlify

O `netlify.toml` já define o build, o redirect de SPA e os headers.

1. *Add new site → Import an existing project* e selecione o repositório.
2. Build command: `npm run build` · Publish directory: `dist` (já vêm do `netlify.toml`).
3. Em *Site configuration → Environment variables*, crie:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Faça o deploy. Rotas como `/boss/the-merchant` funcionam graças ao redirect `/* → /index.html 200`.

Sem as variáveis, o app abre uma tela de configuração explicando o que falta, em vez de quebrar.

---

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local      # preencha com a URL e a anon key do seu projeto
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (Vite) |
| `npm run build` | Typecheck + build de produção |
| `npm run lint` | ESLint |
| `npm run content:build` | Valida o conteúdo e regenera `supabase/seed.sql` |
| `./scripts/test-db.sh` | Testa o motor do jogo num Postgres local |

### Testes do motor (banco)

```bash
PGHOST=localhost PGPORT=5432 PGUSER=postgres ./scripts/test-db.sh
```

O script cria um banco descartável, aplica um *stub* do Supabase (roles `anon`/`authenticated`, `auth.users`, `auth.uid()`), as migrations e o seed **duas vezes** (para provar a idempotência), e roda `supabase/tests/10_engine_test.sql`:

```
✓ signup bootstrap            ✓ exam mode
✓ RLS and privileges          ✓ boss battle
✓ anon locked out             ✓ full campaign: level 10, 4710 XP
✓ study session + daily min   ✓ shop, items and projects
✓ non-punitive streak         ✓ players are isolated
✓ nightmare mode              ✓ grimório, simulado, mapa
✓ sequential verified missions
All database tests passed.
```

---

## Editar conteúdo

| O que | Onde |
|---|---|
| Fases, missões, exercícios e provas de cada território | `content/sql-kingdom.ts`, `python-forest.ts`, `powerbi-city.ts`, `project-realm.ts`, `english-world.ts`, `career-realm.ts` |
| Exercícios e perguntas extras (somados ao fim de cada missão/prova, ids gerados) | `content/extra/*.ts`, aplicados por `content/extra/apply.ts` |
| Bosses (problema, objetivos, dicas, recompensas) | `content/bosses*.ts` (um arquivo por território) |
| Lista de campanhas em jogo | `content/campaigns.ts` |
| Datasets fictícios | `content/datasets/*.ts` |
| XP, coins, regras de streak, títulos, conquistas, itens, recompensas padrão | `content/catalog.ts` |

Depois de editar:

```bash
npm run content:build                       # valida e gera supabase/seed.sql
psql "<connection string>" -f supabase/seed.sql
```

As **recompensas da Reward Shop** de cada usuário são editáveis direto no app (criar, editar, arquivar).

Boas práticas para novos bosses:
- O problema deve ser **de negócio** e **não revelar a técnica** (diga "quanto cada loja faturou", não "use GROUP BY").
- Use 5 objetivos de 20 de dano e 4 dicas progressivas.
- Garanta dados **sem empates** nas colunas avaliadas, para que exista uma única resposta correta.

---

## Regras do jogo

- **Nível:** XP acumulado para chegar ao nível L = `50 · L · (L − 1)`. Títulos nos níveis 1, 4, 8, 13, 19 e 26.
- **Daily Minimum:** 15 minutos de estudo **ou** 1 exercício resolvido. Rende pouco XP, mas mantém a sequência.
- **Streak não punitiva:** perdeu um dia? Um *dia de graça* a cada 7 dias ou um **Streak Shield** salva a sequência. Sem nenhum dos dois, ela recomeça em 1, mas a **melhor sequência** fica registrada para sempre.
- **Fases:** missões em sequência → **Modo Prova** (10 perguntas, 80% para passar; se reprovar, o app mostra as habilidades a revisar) → **Boss** → próxima fase.
- **Boss:** HP 100, objetivos dão dano, tentativas ilimitadas, dicas pagas com coins ou Hint Token. Após 2 tentativas seguidas sem dano, abre uma **Recovery Quest** (refazer 2 exercícios da fase indicada, com +30 XP e 1 Hint Token).
- **Modo Pesadelo:** depois de derrotar o boss final de um território, abre uma revanche opcional com 150 HP, sem dicas e com recompensa maior (+800 XP, +300 coins). Ela não muda a conclusão da fase. Vencer os 7 Pesadelos dá a conquista lendária e o título **Lenda dos Dados**.
- **Grimório de Revisão:** todo exercício resolvido vira um card de repetição espaçada (sistema de Leitner, 5 caixas: 1, 3, 7, 14 e 30 dias). Acertou, o card sobe de caixa; errou, volta para a caixa 1. +5 XP por acerto, até 30 por dia.
- **Simulado de Teste Técnico:** 5 a 20 questões sorteadas das missões já concluídas de um território, com cronômetro e sem feedback até entregar (as respostas ficam no schema `private`). Passa com 70%. Rende XP nos 3 primeiros do dia.
- **Mapa de Fraquezas:** nota de domínio de 0 a 100 por fase, uma média ponderada das taxas de acerto em missões, revisões, provas, simulados e ataques ao boss, mais as habilidades que mais derrubaram você no Modo Prova.
- **Code Review de SQL** (8 treinos): a query de um colega roda sem erro, mas entrega o número errado (INNER no lugar de LEFT JOIN, filtro no WHERE em vez do HAVING, NULL, duplicação no JOIN, divisão inteira, intervalo de datas, RANK sem PARTITION BY, média das médias). Em etapas: achar o defeito, corrigir e medir o estrago. Abre com a fase que ensina o assunto.
- **Caso do Stakeholder** (6 casos, SQL e pandas): um pedido vago de negócio. Primeiro escolher a pergunta certa, depois responder com dados e por fim decidir como comunicar o resultado. Cada treino concluído rende +120 (review) ou +180 XP (caso), uma vez só.
- **Desafio Diário:** um exercício médio ou difícil por dia, o mesmo para todo mundo (sorteio determinístico por `md5(dia || id)` no banco). +40 XP, +5 XP por dia de sequência (até +50), e a sequência é calculada com *gaps and islands*.
- **Sessões de estudo** (até 10 h): +20 XP a cada 30 min, por área e assunto.

---

## Estrutura de pastas

```
content/              Conteúdo do jogo em TypeScript (fonte da verdade)
scripts/              build-content.mts (gera o seed) e test-db.sh
supabase/
  migrations/         Schema + RLS, motor do jogo (RPCs)
  seed.sql            Gerado; não edite à mão
  seed-parts/         O mesmo seed em partes para o SQL Editor; gerado
  tests/              Stub do Supabase + testes do motor
src/
  components/         UI genérica, arte SVG, gráficos
  features/           Módulos com estado: auth, game, events, study, sql
  layouts/            AppLayout (sidebar / bottom nav)
  lib/                Regras puras (níveis, progresso), sandbox SQL, fingerprint
  pages/              Uma página por rota
  services/           Acesso ao Supabase (consultas e RPCs)
  types/              Tipos do banco e dos eventos
```

---

## Próximos passos

O backlog de ideias e as melhorias técnicas anotadas ficam em [docs/LOG.md](docs/LOG.md#5-ideias-e-backlog).
