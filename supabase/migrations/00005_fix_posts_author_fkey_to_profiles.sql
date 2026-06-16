
-- 删除现有指向 auth.users 的 FK，重建指向 profiles.id
ALTER TABLE posts DROP CONSTRAINT posts_author_id_fkey;
ALTER TABLE posts
  ADD CONSTRAINT posts_author_id_fkey
  FOREIGN KEY (author_id) REFERENCES profiles(id) ON DELETE SET NULL;
