# Publicar tudo de uma vez (Etapas 1 a 8)

Se você ainda **não publicou nada**, este é o único guia de que precisa. Quem já publicou partes: veja o guia de cada etapa (`etapa-5.md` a `etapa-8.md`).

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`)

Ordem: **banco primeiro, site depois**. Todos os scripts podem ser repetidos sem estragar nada.

## 1. Backup e controle

Supabase → **Database → Backups**: confira um backup de hoje. No **SQL Editor**:

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total,
       (select sum(coins) from profiles)       as moedas;
```
Anote os 4 números.

## 2. Migrations (uma por vez, nesta ordem)

Pasta `supabase/migrations/`. Para cada uma: **New query** → cole o arquivo inteiro (botão **Raw** no GitHub) → **Run** → espere o "Success".

Descubra de onde você parte:
```sql
select exists (select 1 from pg_proc where proname = 'lock_player') as m0007,
       to_regclass('public.exam_draws') is not null                  as m0008,
       to_regclass('public.study_minutes') is not null               as m0009,
       to_regclass('public.hint_uses') is not null                   as m0010,
       to_regprocedure('private.open_inserted_stages()') is not null as m0011,
       to_regclass('public.memory_battles') is not null              as m0012,
       to_regclass('public.user_loot') is not null                   as m0013,
       to_regclass('public.dungeons') is not null                    as m0014;
```
Rode só as que deram `false`, na ordem:

| # | Arquivo |
|---|---|
| 0007 | `20261009000700_hardening.sql` |
| 0008 | `20261009000800_content_lifecycle.sql` |
| 0009 | `20261012000900_streak_time.sql` |
| 0010 | `20261013001000_learning_aids.sql` |
| 0011 | `20261013001100_expansion.sql` |
| 0012 | `20261013001200_mastery_memory.sql` |
| 0013 | `20261013001300_equipment.sql` |
| 0014 | `20261013001400_dungeons.sql` |

## 3. Seed (30 partes, em ordem)

`supabase/seed-parts/parte-01-de-30.sql` até `parte-30-de-30.sql`, uma por vez. Se uma falhar, recomece da 01. **Não use** partes `...-de-16.sql` nem `...-de-11.sql` (antigas).

## 4. Conferência

```sql
select (select count(*) from exercises where archived_at is null)           as exercicios,
       (select count(*) from bosses where archived_at is null)              as bosses,
       (select count(*) from missions where is_optional and archived_at is null) as missoes_bonus,
       (select count(*) from exercises where cardinality(skill_tags) > 0)   as com_habilidades,
       (select count(*) from campaign_stages where tier is not null and is_published) as fases_com_nivel,
       (select count(*) from inventory_items where slot is not null)        as pecas,
       (select count(*) from dungeons)                                      as masmorras;
```
Esperado: **2249 | 80 | 22 | 1726 | 54 | 48 | 2**.

Repita o passo 1: os 4 números têm de ser **iguais** aos de antes.

## 5. Site

Faça o **merge do PR #1** na `master`. A Netlify publica sozinha em 1 a 2 minutos. Ctrl+Shift+R (no celular, feche e abra a aba).

## 6. Testes rápidos (15 minutos)

Cada guia (`ate-etapa-4.md`, `etapa-5.md`, `etapa-6.md`, `etapa-7.md`, `etapa-8.md`) tem o seu roteiro de teste. O mínimo:
- Início: card **Central de Aventuras**; Campanha com SQL de 22 fases, Python de 19 e Power BI de 13.
- Abrir uma missão: botão **Dica**, errar e ver o erro comum, resolver e ver a solução comentada.
- Personagem: 6 espaços de equipamento; Loja com peças; Menu → **Masmorras**.
- Celular: 5 abas embaixo, nada rola para o lado.

## 7. Se algo der errado

Erro numa migration ou parte do seed: copie a mensagem e me mande, sem rodar as seguintes. Contagens ou números de controle diferentes: me mande, não apague nada.
