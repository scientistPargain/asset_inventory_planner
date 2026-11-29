alter table public.damage_markers add column if not exists photo_urls text[] not null default '{}';
update public.damage_markers set photo_urls = array[photo_url] where photo_url is not null and photo_url <> '' and (photo_urls is null or cardinality(photo_urls) = 0);
