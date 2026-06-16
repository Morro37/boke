// 分类列表 + 分类文章页
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Folder, ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import BlogLayout from '@/components/layouts/BlogLayout';
import PostCard from '@/components/blog/PostCard';
import PaginationControl from '@/components/blog/PaginationControl';
import { getCategoryWithCount, getCategoryBySlug, getPostsByCategory } from '@/services/api';
import type { Category, PostListItem, Pagination } from '@/types/types';

// 分类列表页
export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategoryWithCount().then(setCategories).finally(() => setLoading(false));
  }, []);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        <h1 className="text-3xl font-bold mb-8 text-balance">文章分类</h1>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-20 bg-muted rounded" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="flex flex-col items-center justify-center gap-2 border border-border rounded p-6 hover:border-accent hover:bg-accent/5 transition-colors text-center"
              >
                <Folder className="h-6 w-6 text-accent" />
                <span className="font-medium text-sm">{cat.name}</span>
                <span className="text-xs text-muted-foreground">{cat.post_count ?? 0} 篇文章</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </BlogLayout>
  );
};

// 分类文章页
const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (page: number) => {
    if (!slug) return;
    setLoading(true);
    try {
      const result = await getPostsByCategory(slug, page, 10);
      setPosts(result.data);
      setPagination(result.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!slug) return;
    getCategoryBySlug(slug).then(setCategory);
    fetchPosts(1);
  }, [slug]);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        <Link to="/categories" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          所有分类
        </Link>
        <div className="flex items-center gap-3 mb-8">
          <Folder className="h-6 w-6 text-accent" />
          <div>
            <h1 className="text-2xl font-bold text-balance">{category?.name ?? slug}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">共 {pagination.total} 篇文章</p>
          </div>
        </div>
        {loading ? (
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 bg-muted" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center">该分类暂无文章</p>
        ) : (
          <>
            {posts.map((post) => <PostCard key={post.id} post={post} />)}
            <PaginationControl pagination={pagination} onPageChange={fetchPosts} />
          </>
        )}
      </div>
    </BlogLayout>
  );
};

export default CategoryPage;
