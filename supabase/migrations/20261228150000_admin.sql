-- Saving from the admin. Both functions run with the caller's own rights,
-- so the access rules on the tables still decide who may change what.

-- Saves a work together with its images, tags and related works: all of it or nothing.
create function public.save_work(
  p_work jsonb, p_images jsonb, p_tags uuid[], p_related uuid[], p_expected timestamptz default null
) returns public.works
language plpgsql set search_path = '' as $$
declare
  w public.works := jsonb_populate_record(null::public.works, p_work);
  saved public.works;
begin
  if not public.is_admin() then
    raise exception 'not an admin' using errcode = '42501';
  end if;
  if w.status = 'published' and w.published_at is null then w.published_at := now(); end if;

  if p_expected is null then
    insert into public.works (id, kind, slug, title, position)
    values (w.id, w.kind, w.slug, w.title, (select coalesce(min(position), 1) - 1 from public.works));
  elsif not exists (select 1 from public.works where id = w.id and updated_at = p_expected for update) then
    raise exception 'changed elsewhere' using errcode = 'PT409';
  end if;

  update public.works set
    kind = w.kind, slug = w.slug, status = w.status, title = w.title, excerpt = w.excerpt, intro = w.intro,
    task_title = w.task_title, task = w.task, duration = w.duration, plan = w.plan,
    site_url = w.site_url, site_label = w.site_label, cover_id = w.cover_id,
    show_agency = coalesce(w.show_agency, false), agency_name = w.agency_name, agency_note = w.agency_note,
    agency_logo_id = w.agency_logo_id, show_before_after = coalesce(w.show_before_after, false),
    before_after_label = w.before_after_label, before_id = w.before_id, after_id = w.after_id,
    impact = w.impact, published_at = w.published_at
  where id = w.id returning * into saved;

  delete from public.work_images where work_id = w.id;
  insert into public.work_images (work_id, media_id, alt, position)
  select w.id, (i.value ->> 'media_id')::uuid, nullif(i.value -> 'alt', 'null'::jsonb), i.ordinality - 1
  from jsonb_array_elements(p_images) with ordinality i;

  delete from public.work_tags where work_id = w.id;
  insert into public.work_tags (work_id, tag_id, position)
  select w.id, t.id, t.ordinality - 1 from unnest(p_tags) with ordinality t (id, ordinality);

  delete from public.work_related where work_id = w.id;
  insert into public.work_related (work_id, related_id, position)
  select w.id, r.id, r.ordinality - 1 from unnest(p_related) with ordinality r (id, ordinality);

  return saved;
end $$;

create function public.reorder_works(p_ids uuid[]) returns void
language plpgsql set search_path = '' as $$
begin
  if not public.is_admin() then
    raise exception 'not an admin' using errcode = '42501';
  end if;
  update public.works w set position = o.ordinality - 1
  from unnest(p_ids) with ordinality o (id, ordinality) where w.id = o.id;
end $$;

revoke execute on function public.save_work, public.reorder_works from public, anon;
grant execute on function public.save_work, public.reorder_works to authenticated;
