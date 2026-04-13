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
        and tablename = 'wall_items'
    ) then
      execute 'alter publication supabase_realtime add table public.wall_items';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'note_items'
    ) then
      execute 'alter publication supabase_realtime add table public.note_items';
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'photo_items'
    ) then
      execute 'alter publication supabase_realtime add table public.photo_items';
    end if;
  end if;
end
$$;
