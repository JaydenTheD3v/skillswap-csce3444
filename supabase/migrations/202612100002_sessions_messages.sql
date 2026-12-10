begin;

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  skill text not null check (char_length(btrim(skill)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 1500),
  mode text not null check (mode in ('virtual', 'in_person')),
  location text not null check (char_length(btrim(location)) between 1 and 500),
  starts_at timestamptz not null check (isfinite(starts_at)),
  cancelled_at timestamptz,
  check (mode <> 'virtual' or location ~* '^https://[^[:space:]/?#]+')
);

create index study_sessions_upcoming on public.study_sessions (starts_at) where cancelled_at is null;
create table public.study_session_members (
  session_id uuid not null references public.study_sessions(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  primary key (session_id, student_id)
);
create index study_session_members_student on public.study_session_members (student_id);

alter table public.study_sessions enable row level security;
alter table public.study_session_members enable row level security;
revoke all on public.study_sessions, public.study_session_members from public, anon, authenticated;
grant select on public.study_sessions, public.study_session_members to authenticated;
grant insert (title, skill, description, mode, location, starts_at) on public.study_sessions to authenticated;

create policy study_sessions_read on public.study_sessions for select to authenticated
  using (cancelled_at is null or owner_id = (select auth.uid()));
create policy study_sessions_create on public.study_sessions for insert to authenticated
  with check (owner_id = (select auth.uid()) and cancelled_at is null and starts_at > now());
create policy study_session_members_read on public.study_session_members for select to authenticated
  using (student_id = (select auth.uid()));

-- Write under a row lock so joins and cancellations serialize on the same session.
create function public.change_study_session(target_id uuid, action text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  target public.study_sessions%rowtype;
begin
  if actor is null then raise exception 'Sign in to change a session.' using errcode = '42501'; end if;

  select * into target from public.study_sessions where id = target_id for update;
  if not found then raise exception 'Session not found.'; end if;

  if action = 'cancel' then
    if target.owner_id <> actor then
      raise exception 'Only the host can cancel a session.' using errcode = '42501';
    end if;
    update public.study_sessions set cancelled_at = clock_timestamp()
    where id = target_id and cancelled_at is null;
  elsif action = 'leave' then
    delete from public.study_session_members where session_id = target_id and student_id = actor;
  elsif action = 'join' then
    if target.owner_id = actor or target.cancelled_at is not null or target.starts_at <= clock_timestamp() then
      raise exception 'This session is unavailable to join.';
    end if;
    insert into public.study_session_members (session_id, student_id) values (target_id, actor) on conflict do nothing;
  else
    raise exception 'Unknown session action.';
  end if;
end;
$$;

revoke all on function public.change_study_session(uuid, text) from public, anon, authenticated;
grant execute on function public.change_study_session(uuid, text) to authenticated;

create table public.skill_conversations (
  id uuid primary key default gen_random_uuid(),
  member_a uuid not null references auth.users(id) on delete cascade,
  member_b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (member_a < member_b),
  unique (member_a, member_b)
);
create index skill_conversations_member_b on public.skill_conversations (member_b);

create table public.skill_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.skill_conversations(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index skill_messages_history on public.skill_messages (conversation_id, id desc);

alter table public.skill_conversations enable row level security;
alter table public.skill_messages enable row level security;
revoke all on public.skill_conversations, public.skill_messages from public, anon, authenticated;
grant select on public.skill_conversations, public.skill_messages to authenticated;
grant insert (conversation_id, body) on public.skill_messages to authenticated;

create policy skill_conversations_read on public.skill_conversations for select to authenticated
  using ((select auth.uid()) in (member_a, member_b));
create policy skill_messages_read on public.skill_messages for select to authenticated
  using (exists (
    select 1 from public.skill_conversations c
    where c.id = conversation_id and (select auth.uid()) in (c.member_a, c.member_b)
  ));
create policy skill_messages_send on public.skill_messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and exists (
    select 1 from public.skill_conversations c
    where c.id = conversation_id and (select auth.uid()) in (c.member_a, c.member_b)
  ));

create function public.open_skill_conversation(peer_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  thread_id uuid;
begin
  if actor is null or peer_id is null or actor = peer_id then
    raise exception 'Choose another student to message.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = peer_id) then
    raise exception 'Student not found.';
  end if;

  insert into public.skill_conversations (member_a, member_b)
  values (least(actor, peer_id), greatest(actor, peer_id))
  on conflict (member_a, member_b) do nothing
  returning id into thread_id;

  if thread_id is null then
    select id into thread_id from public.skill_conversations
    where member_a = least(actor, peer_id) and member_b = greatest(actor, peer_id);
  end if;
  return thread_id;
end;
$$;

revoke all on function public.open_skill_conversation(uuid) from public, anon, authenticated;
grant execute on function public.open_skill_conversation(uuid) to authenticated;

commit;
