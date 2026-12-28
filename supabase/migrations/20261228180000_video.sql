-- The media bucket also takes MP4 video. A video's still frame is stored like any image's light copies.
update storage.buckets
set file_size_limit = 52428800, allowed_mime_types = array_append(allowed_mime_types, 'video/mp4')
where id = 'media' and not 'video/mp4' = any (allowed_mime_types);
