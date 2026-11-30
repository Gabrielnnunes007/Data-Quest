# Data Quest no Neon (migrado do Supabase em 30/11/2026)

## O que mudou
| Antes (Supabase) | Agora (Neon) |
|---|---|
| `@supabase/supabase-js` | `@neon/neon-js/supabase` (API compatível: `db.from`, `db.rpc`, `db.auth.*`) |
| Supabase Auth | Neon Auth (Better Auth) |
| PostgREST do Supabase | Neon Data API |
| `supabase/migrations` | `db/migrations` (cópia adaptada; `supabase/` fica como histórico) |
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` | `VITE_NEON_AUTH_URL` / `VITE_NEON_DATA_API_URL` |

Projeto Neon: `data-quest` (org pessoal, região São Paulo).

## Adaptações no SQL
- `auth.users` → `neon_auth."user"`; `anon` → `anonymous`.
- `auth.uid()` → `app.uid()`: no Neon o schema `auth` não dá USAGE para os papéis da
  Data API, então criamos um wrapper `SECURITY DEFINER` (`20261008000000_neon_compat.sql`).
- Não dá para criar trigger em `neon_auth."user"`: o perfil é criado por
  `bootstrap_player()`, que o app já chama em todo login.

## Progresso antigo
O progresso do Supabase está em `legacy.dump`. Senhas não migram: crie a conta de novo com
o **mesmo e-mail** e, no SQL Editor do Neon, rode:

```sql
select private.claim_legacy_by_email('seu@email.com');  -- devolve quantas linhas importou
```
(É automático só se o e-mail estiver verificado, p.ex. login com Google.)

## Testes locais
`scripts/test-db.sh` ainda usa o stub do Supabase + `supabase/migrations`.
