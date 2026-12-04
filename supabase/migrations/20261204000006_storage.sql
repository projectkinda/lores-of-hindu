-- Storage buckets. Uploads are done by us (dashboard / service role), never by the app.
--   art    public   episode art, season art, area tiles
--   reels  public   short clips and quote cards for the Reels feed
--   audio  private  episode audio and verse chants; served only as signed URLs

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('art',   'art',   true,  10485760,  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('reels', 'reels', true,  52428800,  array['video/mp4', 'image/jpeg', 'image/png', 'image/webp']),
  ('audio', 'audio', false, 52428800,  array['audio/mp4', 'audio/aac', 'audio/mpeg', 'audio/x-m4a'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- No policies on storage.objects for anon/authenticated: public buckets are
-- readable by URL without one, and nobody but the service role can upload.
