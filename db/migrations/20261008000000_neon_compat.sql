-- Data Quest · compatibilidade Neon (roda antes de todas as migrations).
-- No Neon, auth.uid() (pg_session_jwt) fica no schema "auth", que não dá USAGE para os papéis
-- da Data API, e devolve NULL dentro de funções SECURITY DEFINER. Então app.uid() lê o "sub"
-- do JWT que a Data API (PostgREST) JÁ VALIDOU: o header Authorization da própria requisição.
-- Requisições com token inválido nem chegam ao banco (a Data API responde 401 antes).
-- Todas as policies e funções usam app.uid() no lugar de auth.uid().
create schema if not exists app;

create or replace function app.uid() returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare v_auth text; v_part text; v_sub text;
begin
  if coalesce(current_setting('role', true), '') <> 'authenticated' then return null; end if;
  v_auth := nullif(current_setting('request.headers', true), '')::jsonb ->> 'authorization';
  if v_auth is null or v_auth !~* '^bearer ' then return null; end if;
  v_part := split_part(substr(v_auth, 8), '.', 2);
  v_part := translate(v_part, '-_', '+/');
  v_part := v_part || repeat('=', (4 - length(v_part) % 4) % 4);
  v_sub := convert_from(decode(v_part, 'base64'), 'UTF8')::jsonb ->> 'sub';
  if v_sub ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return v_sub::uuid; end if;
  return null;
exception when others then
  return null;
end $$;

revoke all on function app.uid() from public;
grant usage on schema app to authenticated, anonymous;
grant execute on function app.uid() to authenticated, anonymous;
