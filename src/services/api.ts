// Supabase 客户端 API 封装

import { supabase } from '@/db/supabase';
import type {
  PostListItem,
  PostDetail,
  Category,
  Tag,
  Comment,
  SiteSetting,
  PaginatedResult,
} from '@/types/types';

const POST_LIST_SELECT = `
  id, title, slug, summary, cover_url, status, category_id, author_id,
  view_count, published_at, created_at, updated_at,
  categories!posts_category_id_fkey(id, name, slug),
  post_tags(tags!post_tags_tag_id_fkey(id, name, slug))
`;

const POST_DETAIL_SELECT = `
  id, title, slug, summary, content, cover_url, status, category_id, author_id,
  view_count, published_at, created_at, updated_at,
  categories!posts_category_id_fkey(id, name, slug),
  post_tags(tags!post_tags_tag_id_fkey(id, name, slug)),
  profiles!posts_author_id_fkey(id, nickname, bio, avatar_url)
`;

// ======== 文章 API ========

/** 获取已发布文章列表（前台，分页） */
export async function getPublishedPosts(
  page = 1,
  pageSize = 10
): Promise<PaginatedResult<PostListItem>> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('posts')
    .select(POST_LIST_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as unknown as PostListItem[],
    pagination: {
      page,
      pageSize,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / pageSize),
    },
  };
}

/** 按分类获取文章列表 */
export async function getPostsByCategory(
  categorySlug: string,
  page = 1,
  pageSize = 10
): Promise<PaginatedResult<PostListItem>> {
  const { data: cat } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', categorySlug)
    .maybeSingle();
  if (!cat) return { data: [], pagination: { page, pageSize, total: 0, totalPages: 0 } };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('posts')
    .select(POST_LIST_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .eq('category_id', cat.id)
    .order('published_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as unknown as PostListItem[],
    pagination: { page, pageSize, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / pageSize) },
  };
}

/** 按标签获取文章列表 */
export async function getPostsByTag(
  tagSlug: string,
  page = 1,
  pageSize = 10
): Promise<PaginatedResult<PostListItem>> {
  const { data: tag } = await supabase
    .from('tags')
    .select('id')
    .eq('slug', tagSlug)
    .maybeSingle();
  if (!tag) return { data: [], pagination: { page, pageSize, total: 0, totalPages: 0 } };

  const { data: postTagRows, error: ptErr } = await supabase
    .from('post_tags')
    .select('post_id')
    .eq('tag_id', tag.id);
  if (ptErr) throw ptErr;

  const postIds = (postTagRows ?? []).map((r) => r.post_id);
  if (postIds.length === 0) return { data: [], pagination: { page, pageSize, total: 0, totalPages: 0 } };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('posts')
    .select(POST_LIST_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .in('id', postIds)
    .order('published_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as unknown as PostListItem[],
    pagination: { page, pageSize, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / pageSize) },
  };
}

/** 搜索文章（按标题/摘要） */
export async function searchPosts(
  keyword: string,
  page = 1,
  pageSize = 10
): Promise<PaginatedResult<PostListItem>> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const q = `%${keyword}%`;

  const { data, error, count } = await supabase
    .from('posts')
    .select(POST_LIST_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .or(`title.ilike.${q},summary.ilike.${q}`)
    .order('published_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as unknown as PostListItem[],
    pagination: { page, pageSize, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / pageSize) },
  };
}

/** 获取文章详情（按 slug） */
export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_DETAIL_SELECT)
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data as PostDetail | null;
}

/** 增加阅读量 */
export async function incrementViewCount(postId: string): Promise<void> {
  await supabase.rpc('increment_view_count', { post_id: postId });
}

// ======== 后台文章管理 ========

/** 获取所有文章（后台，分页） */
export async function getAdminPosts(
  page = 1,
  pageSize = 15
): Promise<PaginatedResult<PostListItem>> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('posts')
    .select(POST_LIST_SELECT, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as unknown as PostListItem[],
    pagination: { page, pageSize, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / pageSize) },
  };
}

/** 获取文章详情（后台，含草稿） */
export async function getAdminPostById(id: string): Promise<PostDetail | null> {
  const { data, error } = await supabase
    .from('posts')
    .select(POST_DETAIL_SELECT)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as PostDetail | null;
}

export interface CreatePostInput {
  title: string;
  slug: string;
  summary?: string;
  content: string;
  cover_url?: string;
  status: 'draft' | 'published';
  category_id: string;
  author_id: string;
  tag_ids?: string[];
}

/** 创建文章 */
export async function createPost(input: CreatePostInput): Promise<string> {
  const { tag_ids, ...postData } = input;
  const { data, error } = await supabase
    .from('posts')
    .insert({
      ...postData,
      published_at: input.status === 'published' ? new Date().toISOString() : null,
    })
    .select('id')
    .single();
  if (error) throw error;
  const postId = data.id as string;

  if (tag_ids && tag_ids.length > 0) {
    const tagRows = tag_ids.map((tid) => ({ post_id: postId, tag_id: tid }));
    const { error: tErr } = await supabase.from('post_tags').insert(tagRows);
    if (tErr) throw tErr;
  }
  return postId;
}

export interface UpdatePostInput extends Partial<CreatePostInput> {
  id: string;
}

/** 更新文章 */
export async function updatePost(input: UpdatePostInput): Promise<void> {
  const { id, tag_ids, ...postData } = input;
  const { error } = await supabase
    .from('posts')
    .update({ ...postData, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;

  if (tag_ids !== undefined) {
    await supabase.from('post_tags').delete().eq('post_id', id);
    if (tag_ids.length > 0) {
      const tagRows = tag_ids.map((tid) => ({ post_id: id, tag_id: tid }));
      const { error: tErr } = await supabase.from('post_tags').insert(tagRows);
      if (tErr) throw tErr;
    }
  }
}

/** 删除文章 */
export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) throw error;
}

/** 切换文章状态 */
export async function togglePostStatus(id: string, status: 'draft' | 'published'): Promise<void> {
  const update: Record<string, unknown> = { status };
  if (status === 'published') update.published_at = new Date().toISOString();
  const { error } = await supabase.from('posts').update(update).eq('id', id);
  if (error) throw error;
}

// ======== 分类 API ========

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })
    .limit(100);
  if (error) throw error;
  return Array.isArray(data) ? (data as Category[]) : [];
}

export async function getCategoryWithCount(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*, posts(count)')
    .order('name', { ascending: true })
    .limit(100);
  if (error) throw error;
  return (Array.isArray(data) ? data : []).map((c) => ({
    ...c,
    post_count: (c.posts as unknown as Array<{ count: number }>)?.[0]?.count ?? 0,
  })) as Category[];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data as Category | null;
}

export async function createCategory(name: string, slug: string, description?: string): Promise<void> {
  const { error } = await supabase.from('categories').insert({ name, slug, description: description || null });
  if (error) throw error;
}

export async function updateCategory(id: string, name: string, slug: string, description?: string): Promise<void> {
  const { error } = await supabase.from('categories').update({ name, slug, description: description || null }).eq('id', id);
  if (error) throw error;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ======== 标签 API ========

export async function getTags(): Promise<Tag[]> {
  const { data, error } = await supabase
    .from('tags')
    .select('*')
    .order('name', { ascending: true })
    .limit(200);
  if (error) throw error;
  return Array.isArray(data) ? (data as Tag[]) : [];
}

export async function getTagsWithCount(): Promise<Tag[]> {
  const { data, error } = await supabase
    .from('tags')
    .select('*, post_tags(count)')
    .order('name', { ascending: true })
    .limit(200);
  if (error) throw error;
  return (Array.isArray(data) ? data : []).map((t) => ({
    ...t,
    post_count: (t.post_tags as unknown as Array<{ count: number }>)?.[0]?.count ?? 0,
  })) as Tag[];
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  const { data, error } = await supabase
    .from('tags')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data as Tag | null;
}

export async function createTag(name: string, slug: string): Promise<void> {
  const { error } = await supabase.from('tags').insert({ name, slug });
  if (error) throw error;
}

export async function updateTag(id: string, name: string, slug: string): Promise<void> {
  const { error } = await supabase.from('tags').update({ name, slug }).eq('id', id);
  if (error) throw error;
}

export async function deleteTag(id: string): Promise<void> {
  const { error } = await supabase.from('tags').delete().eq('id', id);
  if (error) throw error;
}

// ======== 评论 API ========

export async function getApprovedComments(postId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('post_id', postId)
    .eq('status', 'approved')
    .order('created_at', { ascending: true })
    .limit(200);
  if (error) throw error;
  return Array.isArray(data) ? (data as Comment[]) : [];
}

export async function getAdminComments(page = 1, pageSize = 20): Promise<PaginatedResult<Comment>> {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error, count } = await supabase
    .from('comments')
    .select('*, posts!comments_post_id_fkey(id, title, slug)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error) throw error;
  return {
    data: (Array.isArray(data) ? data : []) as Comment[],
    pagination: { page, pageSize, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / pageSize) },
  };
}

export async function submitComment(
  postId: string,
  authorName: string,
  content: string,
  authorEmail?: string
): Promise<void> {
  const { error } = await supabase.from('comments').insert({
    post_id: postId,
    author_name: authorName,
    content,
    author_email: authorEmail || null,
  });
  if (error) throw error;
}

export async function updateCommentStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
  const { error } = await supabase.from('comments').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteComment(id: string): Promise<void> {
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw error;
}

// ======== 站点配置 API ========

export async function getSiteSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
    .limit(50);
  if (error) throw error;
  const result: Record<string, string> = {};
  (Array.isArray(data) ? data : []).forEach((item: { key: string; value: string | null }) => {
    result[item.key] = item.value ?? '';
  });
  return result;
}

export async function updateSiteSetting(key: string, value: string): Promise<void> {
  const { error } = await supabase
    .from('site_settings')
    .update({ value })
    .eq('key', key);
  if (error) throw error;
}

// ======== 统计 API ========

export async function getBlogStats(): Promise<{
  postCount: number;
  publishedCount: number;
  commentCount: number;
  totalViews: number;
}> {
  const [postsRes, commentsRes] = await Promise.all([
    supabase.from('posts').select('status, view_count').limit(9999),
    supabase.from('comments').select('id', { count: 'exact', head: true }),
  ]);

  const posts = Array.isArray(postsRes.data) ? postsRes.data : [];
  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const totalViews = posts.reduce((sum: number, p) => sum + (p.view_count ?? 0), 0);

  return {
    postCount: posts.length,
    publishedCount,
    commentCount: commentsRes.count ?? 0,
    totalViews,
  };
}

// ======== 用户资料 API ========

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function upsertProfile(
  userId: string,
  nickname: string,
  bio?: string
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, nickname, bio: bio || null });
  if (error) throw error;
}
