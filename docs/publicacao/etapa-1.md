# Etapa 1 · Passo a passo para publicar

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1

Ordem importa: **banco primeiro, site depois**. O seed usa as colunas que a migration cria.

## 0. Backup (2 minutos)
Supabase → **Database → Backups**: confira que existe um backup de hoje (no plano gratuito há o diário automático). Se quiser um extra, rode no SQL Editor e guarde o resultado:
```sql
select count(*) from user_missions;      -- anote
select count(*) from mission_attempts;   -- anote
select sum(xp_total) from profiles;      -- anote
```

## 1. Conferir se a 0007 já rodou
```sql
select exists (select 1 from pg_proc where proname = 'lock_player') as tem_0007;
```
Se der `false`, rode antes `supabase/migrations/20261009000700_hardening.sql` (está no PR/branch).

## 2. Migration 0008
SQL Editor → **New query** → cole todo o conteúdo de
`supabase/migrations/20261009000800_content_lifecycle.sql` → **Run**.
Pode rodar de novo sem problema se der erro de rede no meio.

## 3. Seed (12 partes, em ordem)
Rode, uma de cada vez, de `parte-01-de-12.sql` até `parte-12-de-12.sql` (pasta `supabase/seed-parts/`).
Se alguma falhar, recomece da **01**: repetir não duplica nada.
As partes antigas `...-de-11.sql` não existem mais; não use.

## 4. Conferência
```sql
select (select count(*) from exercises where archived_at is null) as exercicios,
       (select count(*) from bosses where archived_at is null) as bosses,
       (select count(*) from achievements) as conquistas,
       (select count(*) from missions where is_optional) as missoes_bonus,
       (select value from game_config where key = 'exam_questions_per_attempt') as questoes_por_prova;
-- esperado: 1278 | 56 | 42 | 22 | 5
```
E repita as contagens do passo 0: `user_missions`, `mission_attempts` e `sum(xp_total)` têm de dar **exatamente** os mesmos números.

## 5. Site
No GitHub, faça o **merge do PR #1** na `master`. A Netlify publica sozinha em ~1–2 minutos.
Depois abra o site e aperte **Ctrl+Shift+R**.

## 6. O que testar no site (3 minutos)
- Uma fase inicial (ex.: SELECT): missões 4 e 5 com selo **Bônus**; contador "Missões obrigatórias X/3".
- Se você já tinha as 3 primeiras feitas, a prova já aparece liberada.
- Modo Prova: "5 desafios sorteados de 10", aprovação 4 de 5. Recarregue a página: as perguntas não mudam. Reprove de propósito: "Tentar novamente" sorteia outras na hora.
