-- Data Quest · compatibilidade Neon (roda antes de todas as migrations).
-- No Neon, as funções de JWT (auth.uid(), do pg_session_jwt) ficam no schema "auth",
-- que pertence ao Neon e não dá USAGE para os papéis da Data API (authenticated/anonymous).
-- Este wrapper SECURITY DEFINER roda como dono do banco e lê o "sub" do JWT da requisição.
-- Todas as policies e funções usam app.uid() no lugar de auth.uid().
create schema if not exists app;
create or replace function app.uid() returns uuid
language sql stable security definer set search_path = '' as $$ select auth.uid() $$;
revoke all on function app.uid() from public;
grant usage on schema app to authenticated, anonymous;
grant execute on function app.uid() to authenticated, anonymous;
