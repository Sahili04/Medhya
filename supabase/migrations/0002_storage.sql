-- Public bucket for faculty-uploaded recordings and herb photographs (Supabase only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media','media', true, 10485760,
  array['audio/mpeg','audio/mp4','audio/x-m4a','audio/wav','audio/ogg','audio/webm','image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy media_faculty_write on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_faculty());
create policy media_faculty_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_faculty());
create policy media_faculty_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_faculty());
