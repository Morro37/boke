
-- 博客系统数据库结构

-- 1. 站点配置表（关于我、博客名称等）
CREATE TABLE site_settings (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key         text UNIQUE NOT NULL,
  value       text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 2. 管理员资料扩展表
CREATE TABLE profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname    text NOT NULL DEFAULT '博主',
  bio         text,
  avatar_url  text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 3. 分类表
CREATE TABLE categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text UNIQUE NOT NULL,
  slug        text UNIQUE NOT NULL,
  description text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- 4. 标签表
CREATE TABLE tags (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text UNIQUE NOT NULL,
  slug        text UNIQUE NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 5. 文章表
CREATE TABLE posts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title        text NOT NULL,
  slug         text UNIQUE NOT NULL,
  summary      text,
  content      text NOT NULL DEFAULT '',
  cover_url    text,
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  category_id  uuid NOT NULL REFERENCES categories(id),
  author_id    uuid NOT NULL REFERENCES auth.users(id),
  view_count   integer NOT NULL DEFAULT 0,
  published_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX posts_slug_idx ON posts(slug);
CREATE INDEX posts_status_idx ON posts(status);
CREATE INDEX posts_category_idx ON posts(category_id);
CREATE INDEX posts_published_at_idx ON posts(published_at DESC);

-- 6. 文章标签关联表
CREATE TABLE post_tags (
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  tag_id  uuid NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 7. 评论表
CREATE TABLE comments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  author_email text,
  content     text NOT NULL,
  status      text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX comments_post_idx ON comments(post_id);
CREATE INDEX comments_status_idx ON comments(status);

-- ====== 触发器：更新 updated_at ======
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ====== 触发器：发布时自动设置 published_at ======
CREATE OR REPLACE FUNCTION set_published_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'published' AND OLD.status != 'published' THEN
    NEW.published_at = now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_posts_published_at
  BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION set_published_at();

-- ====== RLS 策略 ======
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- site_settings
CREATE POLICY "公开读取站点配置" ON site_settings FOR SELECT USING (true);
CREATE POLICY "管理员可修改站点配置" ON site_settings FOR ALL USING (auth.role() = 'authenticated');

-- profiles
CREATE POLICY "公开读取作者资料" ON profiles FOR SELECT USING (true);
CREATE POLICY "管理员可修改自己资料" ON profiles FOR ALL USING (auth.uid() = id);

-- categories
CREATE POLICY "公开读取分类" ON categories FOR SELECT USING (true);
CREATE POLICY "管理员管理分类" ON categories FOR ALL USING (auth.role() = 'authenticated');

-- tags
CREATE POLICY "公开读取标签" ON tags FOR SELECT USING (true);
CREATE POLICY "管理员管理标签" ON tags FOR ALL USING (auth.role() = 'authenticated');

-- posts：公开只能读取已发布文章，管理员可以读取所有
CREATE POLICY "公开读取已发布文章" ON posts FOR SELECT
  USING (status = 'published' OR auth.role() = 'authenticated');
CREATE POLICY "管理员管理文章" ON posts FOR ALL
  USING (auth.role() = 'authenticated');

-- post_tags
CREATE POLICY "公开读取文章标签" ON post_tags FOR SELECT USING (true);
CREATE POLICY "管理员管理文章标签" ON post_tags FOR ALL USING (auth.role() = 'authenticated');

-- comments：公开可读取已审核评论，公开可提交新评论
CREATE POLICY "公开读取已审核评论" ON comments FOR SELECT
  USING (status = 'approved' OR auth.role() = 'authenticated');
CREATE POLICY "任何人可提交评论" ON comments FOR INSERT
  WITH CHECK (true);
CREATE POLICY "管理员管理评论" ON comments FOR ALL
  USING (auth.role() = 'authenticated');

-- ====== 初始化站点配置 ======
INSERT INTO site_settings (key, value) VALUES
  ('blog_name', '我的个人博客'),
  ('blog_description', '记录技术与生活的点滴'),
  ('about_content', '## 关于我\n\n你好！我是这个博客的作者。\n\n这里是我记录技术心得、生活感悟和读书笔记的地方。欢迎来到我的小天地！\n\n### 技术栈\n\n- 前端：React、Vue、TypeScript\n- 后端：Node.js、Python\n- 数据库：PostgreSQL、Redis\n\n### 联系方式\n\n如有任何问题或建议，欢迎通过文章评论与我交流。'),
  ('author_name', '博主'),
  ('author_bio', '热爱技术，热爱生活');

-- ====== 初始分类 ======
INSERT INTO categories (name, slug, description) VALUES
  ('技术', 'tech', '编程技术相关文章'),
  ('生活', 'life', '生活感悟与日常记录'),
  ('读书', 'reading', '读书笔记与书评'),
  ('随笔', 'essay', '随想随笔');

-- ====== 初始标签 ======
INSERT INTO tags (name, slug) VALUES
  ('JavaScript', 'javascript'),
  ('TypeScript', 'typescript'),
  ('React', 'react'),
  ('Vue', 'vue'),
  ('Node.js', 'nodejs'),
  ('Python', 'python'),
  ('数据库', 'database'),
  ('工具', 'tools'),
  ('效率', 'productivity'),
  ('思考', 'thinking');
