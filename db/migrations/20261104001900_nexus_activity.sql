-- Data Quest · integração com o Nexus, parte 2: estudos para o grupo de Carreira.
-- Com o mesmo token pessoal (só leitura), o Nexus lê o que foi estudado a partir de uma data:
--   * estudos registrados (study_sessions): um item por sessão, com matéria, tópico, minutos e anotação;
--   * tempo medido no app (study_minutes): um item por dia e matéria, com os tipos de atividade.
-- Nada é alterado aqui; XP, moedas, respostas e o resto do jogo não saem.

create or replace function public.nexus_activity(p_token text, p_since date)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid; since date;
begin
  select user_id into uid from private.nexus_tokens
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex');
  if uid is null then raise exception 'Token inválido ou revogado.' using errcode = 'P0001'; end if;
  since := greatest(coalesce(p_since, private.today(uid) - 7), private.today(uid) - 30);
  return jsonb_build_object(
    'since', since,
    'today', private.today(uid),
    'items', coalesce((
      select jsonb_agg(x order by x->>'date', x->>'external_id') from (
        select jsonb_build_object('external_id', 's:' || s.id, 'kind', 'manual', 'date', s.session_date,
          'subject', s.subject_id, 'topic', s.topic, 'minutes', s.minutes, 'notes', s.notes, 'mode', s.mode) as x
        from public.study_sessions s
        where s.user_id = uid and s.session_date between since and private.today(uid) and s.minutes > 0
        union all
        select jsonb_build_object('external_id', 'm:' || m.day || ':' || coalesce(m.subject_id, 'geral'), 'kind', 'measured',
          'date', m.day, 'subject', m.subject_id, 'minutes', count(*), 'activities', jsonb_agg(distinct m.activity))
        from public.study_minutes m
        where m.user_id = uid and m.day between since and private.today(uid)
        group by m.day, m.subject_id
      ) t), '[]'::jsonb));
end $$;

revoke execute on function public.nexus_activity from public;
grant execute on function public.nexus_activity to anonymous, authenticated;
