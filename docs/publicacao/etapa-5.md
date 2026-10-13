# Etapa 5 · Passo a passo para publicar (SQL, Python e Power BI)

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`)

Esta etapa traz **24 fases novas** e amplia as fases intermediárias e avançadas já existentes. É o maior seed até agora: **30 partes** (as 16 partes antigas `...-de-16.sql` deixam de existir; **não use**).

Ordem: **banco primeiro, site depois**. Pode ser feito junto com as Etapas 6, 7 e 8: este guia diz onde entra cada migration.

## 0. Backup e controle

Supabase → **Database → Backups**: confira que existe um backup de hoje. Depois:

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total,
       (select count(*) from user_stage_progress) as fases_com_progresso;
```
Anote os 4 números.

## 1. Migration 0011

SQL Editor → **New query** → cole `supabase/migrations/20261013001100_expansion.sql` → **Run**.
Ela só cria uma função (`open_inserted_stages`). Pode rodar antes ou depois da 0012, 0013 e 0014; o importante é rodar **antes do seed**.

Se você ainda não rodou as migrations 0007 a 0010, 0012, 0013 e 0014, rode também, na ordem dos números (guias `ate-etapa-4.md`, `etapa-6.md`, `etapa-7.md`, `etapa-8.md`).

## 2. Seed (30 partes, em ordem)

Pasta `supabase/seed-parts/`: rode `parte-01-de-30.sql`, depois `parte-02-de-30.sql`, e assim até `parte-30-de-30.sql`, uma por vez.

- Se alguma falhar, recomece da **01**. Repetir não duplica nada.
- A última parte abre as fases novas para quem já tinha progresso (veja o passo 5).

## 3. Conferência

```sql
select (select count(*) from exercises where archived_at is null)           as exercicios,
       (select count(*) from bosses where archived_at is null)              as bosses,
       (select count(*) from missions where is_optional and archived_at is null) as missoes_bonus,
       (select count(*) from exercises where cardinality(skill_tags) > 0)   as com_habilidades,
       (select count(*) from campaign_stages where tier is not null and is_published) as fases_com_nivel,
       (select count(*) from missions where archived_at is null)            as missoes;
```
Esperado: **2249 | 80 | 22 | 1726 | 54 | 393**.

Repita o passo 0. Os 3 primeiros números têm de ser **exatamente** os mesmos. O quarto (`fases_com_progresso`) pode **subir**: são as fases novas abertas como reforço.

## 4. Site

Merge do PR #1 e Ctrl+Shift+R. O site já vem pronto para as fases novas: nenhuma tela mudou nesta etapa.

## 5. O que testar (10 minutos)

- **Campanha → SQL Kingdom:** 22 fases (eram 12). Ex.: depois de **ORDER BY** aparece **Texto e Conversão**; depois de **JOIN**, **Vários JOINs**; depois de **CTE**, **Validação de Resultados**; mais adiante, **Coortes e Retenção** e **Investigação de Divergências**.
- **Python Forest:** 19 fases (eram 10). Ex.: **Laços e Coleções**, **Funções**, **Leitura e Escrita**, **Exceções**, **Exploração**, **Depuração**, **Pipelines**.
- **Power BI City:** 13 fases (eram 8). Ex.: **Relacionamentos**, **Contexto**, **Power Query Avançado**, **Números Inesperados**, **Requisitos e KPIs**.
- **Quem já estava adiantado:** uma fase nova **antes** do ponto em que você está aparece liberada como **reforço**; você não é bloqueado nem volta atrás. Uma fase nova **à frente** continua trancada até a ordem normal.
- **Fases já concluídas:** o progresso gravado não é recalculado: continuam concluídas, com o mesmo XP. As fases antigas ganharam um 6º exercício em cada missão intermediária/avançada e, em algumas, missões novas (para chegar a 5 ou 7). Esse conteúdo novo aparece para você fazer, mas não tira nada do que já foi pago.
- **Atenção, fase em andamento:** se você ainda não passou na prova de uma fase intermediária ou avançada antiga, as missões novas dela também contam para liberar o Modo Prova.
- **Estrutura:** fase inicial = 3 missões; intermediária = 5; avançada = 7, cada uma com 6 ou mais exercícios, prova de 10+ perguntas (5 sorteadas) e um chefe.
- **Qualquer fase nova:** abra uma missão, use uma dica, erre de propósito e veja o erro comum, resolva e veja a solução comentada.

## 6. Pendências conhecidas (não impedem de publicar)

- Dois exercícios de Python (`py-reshape-m3-e2`, `py-final-m3-e2`) mostram percentuais sem arredondar; o resultado é correto.
- O chefe de `py-pipeline` mostra variações muito grandes (657%): válidas, mas estranhas. Dá para ajustar depois.
- Cinco pares de enunciados parecidos que **já existiam** em Power BI (mesma pergunta para outro mês ou medida) ficaram como aviso, não como erro.
- As fases de SQL e Python novas foram escritas e conferidas por validação automática (todas as soluções rodam, todos os erros comuns realmente erram); vale você resolver algumas à mão e me dizer se algum enunciado ficou confuso.

## 7. Se algo der errado

- Erro numa migration ou parte do seed: copie a mensagem e me mande. Não rode as seguintes.
- Contagens do passo 3 diferentes: me mande o resultado. Não apague nada.
- Números do passo 0 (os 3 primeiros) diferentes: me mande. Não apague nada.
