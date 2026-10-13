# Publicar até a Etapa 4

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`, commit `4af120d`)

Este guia cobre as Etapas 1, 2, 3 e 4 juntas. A ordem importa: **banco primeiro, site depois**. Todos os scripts podem ser rodados de novo sem estragar nada: se der erro de rede no meio, é só rodar outra vez.

Os arquivos estão na branch do PR. No GitHub, abra o PR → aba **Files changed**, ou troque a branch para `claude/project-thread-q3alcu` e navegue até a pasta. Em cada arquivo, use o botão **Raw** e copie tudo.

---

## 0. Backup e números de controle

Supabase → **Database → Backups**: confira que existe um backup de hoje.

Depois rode no **SQL Editor** e anote os 3 números:

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total;
```

## 1. Descobrir de onde você parte

```sql
select
  exists (select 1 from pg_proc where proname = 'lock_player')              as tem_0007,
  to_regclass('public.exam_draws')  is not null                             as tem_0008,
  to_regclass('public.study_minutes') is not null                           as tem_0009,
  to_regclass('public.hint_uses')   is not null                             as tem_0010;
```

Rode só as migrations que deram `false`, **nesta ordem** (pasta `supabase/migrations/`):

| Migration | Etapa | Arquivo |
|---|---|---|
| 0007 | revisão anterior | `20261009000700_hardening.sql` |
| 0008 | Etapa 1 | `20261009000800_content_lifecycle.sql` |
| 0009 | Etapa 2 | `20261012000900_streak_time.sql` |
| 0010 | Etapa 4 | `20261013001000_learning_aids.sql` |

A Etapa 3 é só tela: não tem migration.

Para cada uma: SQL Editor → **New query** → cole o arquivo inteiro → **Run**. Espere o "Success" antes de passar para a próxima.

> Não existem migrations 0011 e 0012 nesta versão. Elas voltam nas Etapas 5 e 6.

## 2. Seed (16 partes, em ordem)

Pasta `supabase/seed-parts/`: rode `parte-01-de-16.sql`, depois `parte-02-de-16.sql`, e assim por diante até `parte-16-de-16.sql`, uma por vez.

- Se alguma falhar, recomece da **01**. Repetir não duplica nada.
- Partes antigas (`...-de-11.sql`, `...-de-12.sql`) não existem mais. Não use.

## 3. Conferência

```sql
select (select count(*) from exercises where archived_at is null)          as exercicios,
       (select count(*) from bosses where archived_at is null)             as bosses,
       (select count(*) from missions where is_optional and archived_at is null) as missoes_bonus,
       (select count(*) from exercises where cardinality(skill_tags) > 0)  as com_habilidades,
       (select value from game_config where key = 'exam_questions_per_attempt') as questoes_por_prova;
```

Esperado: **1278 | 56 | 22 | 755 | 5**.

Depois rode de novo a consulta do passo 0. Os 3 números têm de ser **exatamente** os mesmos de antes: nenhum progresso some.

## 4. Site

No GitHub, faça o **merge do PR #1** na `master`. A Netlify publica sozinha em 1 a 2 minutos.
Abra o site e aperte **Ctrl+Shift+R** (no celular, feche a aba e abra de novo).

## 5. O que testar (5 minutos)

**Etapa 1 · prova e missões bônus**
- Fase inicial (ex.: SELECT): missões 4 e 5 com selo **Bônus**; contador "Missões obrigatórias X/3".
- Modo Prova: 5 perguntas sorteadas de 10, passa com 4. Recarregue: as perguntas não mudam.

**Etapa 2 · ofensiva e tempo**
- **Ofensiva** mostra o calendário. Errar um exercício já conta o dia (com 5 minutos medidos).
- Registrar estudo externo: dá para escolher até 7 dias atrás e editar por 24 h.

**Etapa 3 · celular**
- No celular: 5 abas embaixo (Início, Campanha, Estudar, Personagem, Mais), nada rola para o lado.
- Numa missão de SQL: a barra **Executar · Dica · Enviar** fica presa acima das abas.
- Início: card "Continuar de onde parou" depois de abrir uma missão.

**Etapa 4 · dicas e erros comuns**
- Numa missão de SQL, Python ou Power BI: botão **Dica 1/3**. As dicas abrem em ordem e continuam abertas se você recarregar.
- Erre de propósito 3 vezes com as 3 dicas abertas: aparece **Ver solução comentada**.
- Ao resolver, o feedback mostra a solução com a explicação.

## 6. Se algo der errado

- Erro numa migration: copie a mensagem e me mande, sem rodar as seguintes.
- Site sem as dicas, mas sem erro: a 0010 não rodou, ou o seed é antigo. Refaça os passos 1 e 2.
- Contagens diferentes no passo 3: me mande o resultado. Não apague nada.

---

## Depois da Etapa 4

Com tudo testado, seguimos uma etapa por vez: eu faço, você publica e testa, e só então vamos para a próxima.

O trabalho já começado das Etapas 5 e 6 está guardado em `data-quest-docs/wip/etapas-5-6.bundle`, que é um pacote git. Nele estão rascunhos de 15 das 24 fases novas (ainda sem revisão final) e as telas de Memória e de domínio. Ele **não** entra no site agora.
