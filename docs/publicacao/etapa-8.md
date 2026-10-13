# Etapa 8 · Passo a passo para publicar

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`)

Precisa da **0013** (Etapa 7) já aplicada. Ordem: **banco primeiro, site depois**. Sem a migration o site funciona; só a tela Masmorras avisa que ainda não está disponível.

## 0. Controle

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total,
       (select sum(coins) from profiles)       as moedas;
```
Anote os 4 números.

## 1. Conferir a base

```sql
select to_regclass('public.user_loot') is not null as tem_0013;
```
Se der `false`, rode antes a 0013 (guia da Etapa 7).

## 2. Migration 0014

SQL Editor → **New query** → cole `supabase/migrations/20261013001400_dungeons.sql` → **Run**.

## 3. Seed

**Nada novo.** As masmorras vêm dentro da própria migration.

## 4. Conferência

```sql
select (select count(*) from dungeons) as masmorras,
       (select count(*) from private.loot_sources where kind like 'dungeon_%') as fontes_de_espolio,
       (select count(*) from dungeon_runs) as travessias;
```
Esperado: **2 | 2 | 0**. Repita o passo 0: os 4 números têm de ser iguais.

## 5. Site

Merge do PR #1 e Ctrl+Shift+R.

## 6. O que testar

- **Menu → Masmorras:** 2 cards. A segunda abre no nível 20 (cadeado). A primeira abre no nível 5.
- **Entrar na Catacumbas:** 6 salas (monstro, armadilha, baú, monstro, armadilha, chefe). Monstro: errar não custa nada. Armadilha e chefe: cada erro apaga uma das 3 tochas. O baú abre sozinho.
- **Apagar as 3 tochas:** a travessia termina com a mensagem "As tochas se apagaram" e você pode entrar de novo na hora. Confira que XP, moedas e fases não mudaram.
- **Vencer:** na primeira vez paga 150 XP e 75 moedas. Nas outras, nada de moedas; uma vitória por dia pode rolar um espólio (aviso no topo).
- **Fechar a página no meio:** a travessia continua onde parou.
- **Cenários:** a página de cada fase tem o território ao fundo, esmaecido; o texto continua legível. No celular nada rola para o lado.

## 7. Relatório antes e depois (todas as etapas até aqui)

| Área | Antes | Agora |
|---|---|---|
| Progresso | podia ser sobrescrito pelo seed | seed arquiva em vez de apagar; contagens de controle iguais em todas as etapas |
| Prova | sempre as mesmas perguntas | 5 sorteadas de 10, fixas ao recarregar |
| Missões | todas obrigatórias | 3 obrigatórias + bônus |
| Ofensiva | só dias com missão | dia válido por tempo medido, calendário, registro até 7 dias atrás |
| Celular | abas sem nome, rolagem lateral | 5 abas com rótulo, barra fixa de envio, 0 rolagens laterais |
| Exercícios | sem apoio | 3 dicas, solução comentada, erros comuns |
| Revisão | só Grimório | domínio por fase, Chefe e Portão da Memória, Central de Aventuras |
| Itens | 3 consumíveis | + 48 peças (24 loja, 24 espólio), equipar, coleção |
| Exploração | nenhuma | 2 masmorras com tochas, baú e espólio |
| Visual | fundo só no mapa do território | cenário também em cada fase e masmorra |

Regressão rodada: testes de banco (todas as etapas), teste de atualização sobre o banco antigo, tsc, lint (0 erros), build e telas em 360 e 1366 px (0 rolagens laterais, 0 erros de console).

## 8. Se algo der errado

- Erro na migration: copie a mensagem e me mande. Não rode nada depois.
- "Abra mais fases para entrar nesta masmorra": faltam exercícios em fases abertas; avance mais na campanha.
- Números do passo 0 diferentes: me mande. Não apague nada.

---

## Próximo passo

**Etapa 5** (fases novas de SQL, Python e Power BI), que é a maior.
