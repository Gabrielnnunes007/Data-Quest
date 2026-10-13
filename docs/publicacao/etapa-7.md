# Etapa 7 · Passo a passo para publicar

PR: https://github.com/Gabrielnnunes007/Data-Quest/pull/1 (branch `claude/project-thread-q3alcu`, commit `9ae3f7f`)

A Etapa 7 entra no mesmo PR. Ela precisa que a **0012** (Etapa 6) já tenha rodado. Se você ainda não publicou nada, siga `ate-etapa-4.md`, depois `etapa-6.md`, e então este guia.

Ordem: **banco primeiro, site depois**. O site funciona sem a migration (mostra só os consumíveis), mas Personagem e espólios só funcionam com ela.

## 0. Controle (1 minuto)

```sql
select (select count(*) from user_missions)    as missoes_feitas,
       (select count(*) from mission_attempts) as tentativas,
       (select sum(xp_total) from profiles)    as xp_total,
       (select coalesce(sum(quantity),0) from user_inventory) as itens;
```
Anote os 4 números.

## 1. Conferir a base

```sql
select to_regclass('public.memory_battles') is not null as tem_0012;
```
Se der `false`, rode antes a 0012 (guia da Etapa 6).

## 2. Migration 0013

SQL Editor → **New query** → cole `supabase/migrations/20261013001300_equipment.sql` → **Run**.

## 3. Seed (só as partes 01 e 16 mudaram)

Rode `parte-01-de-16.sql` e `parte-16-de-16.sql`. Para ficar tranquilo, pode rodar as 16 em ordem; repetir não duplica nada.

## 4. Conferência

```sql
select (select count(*) from inventory_items where slot is not null)                   as pecas,
       (select count(*) from inventory_items where slot is not null and obtain='shop') as na_loja,
       (select count(*) from inventory_items where slot is not null and obtain='loot') as so_espolio,
       (select count(*) from private.loot_sources)                                      as fontes;
```
Esperado: **48 | 24 | 24 | 6**.

Rode o passo 0 de novo: os 4 números têm de ser **exatamente** os mesmos.

## 5. Site

Faça o **merge do PR #1**. A Netlify publica sozinha. Ctrl+Shift+R (no celular, feche e abra a aba).

## 6. O que testar (5 minutos)

- **Personagem** (`/perfil`): 6 espaços (Arma, Armadura, Botas, Anel, Amuleto, Relíquia) como "Vazio". Tocar abre a lista das peças que você tem.
- **Loja → Itens:** os 3 consumíveis de sempre e, abaixo, **Equipamentos** com filtro por espaço. Peças raras/épicas/lendárias aparecem travadas ("Abre no nível 10/15/26"). Compre uma comum (150 moedas): vira "Já possui".
- **Equipar:** no Personagem ou no Inventário → aba Equipamentos → **Equipar**. Trocar de peça no mesmo espaço substitui a anterior; **Tirar** esvazia. A moldura do avatar muda de cor com a melhor raridade usada.
- **Inventário → Coleção:** mostra X/48. Peças de espólio que você não achou aparecem como "Ainda não encontrado".
- **Espólio:** ao vencer um chefe, um Chefe da Memória ou desbloquear uma conquista épica/lendária, pode aparecer o aviso "Espólio encontrado" (ou "Espólio repetido: +N moedas"). Nem todo evento dropa, e o resultado de cada evento é fixo: recarregar a página não sorteia de novo.
- Os consumíveis (XP Boost, Streak Shield, dica extra) continuam funcionando como antes. Equipamento é só visual.

## 7. O que ficou de fora

As **rubricas de projeto** da especificação foram adiadas: a trilha Projeto continua como estava (decisão D5) e a tabela `projects` ainda não tem tela.

## 8. Se algo der errado

- Erro na migration: copie a mensagem e me mande. Não rode nada depois.
- Loja sem a seção Equipamentos: a 0013 ou o seed (partes 01 e 16) não rodou.
- Números do passo 0 diferentes: me mande. Não apague nada.

---

## Próximo passo

Se estiver tudo certo, me avise. A **Etapa 8** traz 2 dungeons e os cenários de cada território.
