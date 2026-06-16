// 类型定义文件

export type PostStatus = 'draft' | 'published';
export type CommentStatus = 'pending' | 'approved' | 'rejected';

// 分类
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  post_count?: number;
}

// 标签
export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  post_count?: number;
}

// 作者资料
export interface Profile {
  id: string;
  nickname: string;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// 文章（列表用）
export interface PostListItem {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  cover_url: string | null;
  status: PostStatus;
  category_id: string;
  author_id: string;
  view_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  categories: Pick<Category, 'id' | 'name' | 'slug'> | null;
  post_tags: Array<{ tags: Pick<Tag, 'id' | 'name' | 'slug'> | null }>;
}

// 文章（详情用）
export interface PostDetail extends PostListItem {
  content: string;
  profiles: Pick<Profile, 'id' | 'nickname' | 'bio' | 'avatar_url'> | null;
}

// 评论
export interface Comment {
  id: string;
  post_id: string;
  author_name: string;
  author_email: string | null;
  content: string;
  status: CommentStatus;
  created_at: string;
  posts?: Pick<PostListItem, 'id' | 'title' | 'slug'> | null;
}

// 站点配置
export interface SiteSetting {
  id: string;
  key: string;
  value: string | null;
}

// 分页
export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: Pagination;
}
