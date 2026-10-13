# Etapa 6 · Passo a passo para publicar

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`, commit `a8d6608`)

A Etapa 6 entra no mesmo PR da Etapa 4. Depois de ler este guia, escolha seu caso:

- **Você ainda NÃO publicou as Etapas 1 a 4:** siga o guia `ate-etapa-4.md` e, no passo 1, rode **também a 0012** (veja o passo 2 abaixo). O seed é o mesmo: não precisa de partes novas.
- **Você já publicou as Etapas 1 a 4 e fez o merge do PR #1:** vou abrir um PR novo para a Etapa 6 quando você disser que está tudo certo; o guia abaixo vale do mesmo jeito.

Ordem importa: **banco primeiro, site depois**. O site continua funcionando se a migration ainda não rodou (a Central mostra só a próxima missão e o desafio), mas as telas de Memória só funcionam com ela.

## 0. Controle (1 minuto)

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total;
```
Anote os 3 números.

## 1. Conferir a base

```sql
select to_regclass('public.hint_uses') is not null as tem_0010;
```
Se der `false`, rode antes as migrations que faltam (0007 a 0010), como no guia da Etapa 4.

## 2. Migration 0012

SQL Editor → **New query** → cole o conteúdo de
`supabase/migrations/20261013001200_mastery_memory.sql` → **Run**.
Não existe 0011 nesta etapa: ela volta com as fases novas da Etapa 5. O número simplesmente pula.

## 3. Seed

**Nada novo.** O conteúdo é o mesmo da Etapa 4.

## 4. Conferência

```sql
select (select count(*) from game_config where key like 'memory_%' or key like 'expedition_%') as configs,
       (select count(*) from memory_battles) as batalhas,
       to_regprocedure('public.get_adventure_center()') is not null as central;
```
Esperado: **8 | 0 | true**.

Repita a consulta do passo 0: os 3 números têm de ser **exatamente** os mesmos.

## 5. Site

No GitHub, faça o **merge do PR #1**. A Netlify publica sozinha. Aperte **Ctrl+Shift+R** (no celular, feche e abra a aba).

## 6. O que testar (5 minutos)

- **Início:** card **Central de Aventuras** com "Faça agora" e o motivo; abaixo, Expedições de 10, 25 e 45 min que montam uma lista.
- **Grimório:** se houver cards vencidos, aparecem; cards atrasados mais de 2 dias vêm com um aviso. Alguns cards podem vir como uma **variação** (outro exercício da mesma habilidade).
- **Fraquezas:** cada fase mostra o estado (Em andamento, Concluída, Em consolidação…) e há uma lista de habilidades da mais fraca para a mais forte.
- **Chefe da Memória** (`/memoria`): só aparece quando há uma fase em consolidação ou card atrasado há mais de 3 dias. Sem isso, a tela diz que está tudo em dia.
- **Portão da Memória:** na primeira fase **intermediária** de cada trilha, um card pede 4 exercícios do nível anterior. **Quem já estava nessa fase antes da migration não é bloqueado**: o portão aparece como opcional. Quem desbloquear a fase depois da migration precisa vencer o portão antes das missões.

## 7. Se algo der errado

- Erro na migration: copie a mensagem e me mande. Não rode nada depois.
- A Central só mostra a missão e o desafio: a 0012 não rodou.
- Contagens do passo 0 diferentes: me mande. Não apague nada.

---

## Próximo passo

Se estiver tudo certo, me avise. A próxima é a **Etapa 5** (fases novas), que vou dividir em SQL, Python e Power BI, uma de cada vez.
