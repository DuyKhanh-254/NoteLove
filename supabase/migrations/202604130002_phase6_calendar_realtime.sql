do $$
begin
  if exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'calendar_events'
    ) then
      execute 'alter publication supabase_realtime add table public.calendar_events';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'couple_members'
    ) then
      execute 'alter publication supabase_realtime add table public.couple_members';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'relationship_settings'
    ) then
      execute 'alter publication supabase_realtime add table public.relationship_settings';
    end if;
  end if;
end
$$;
