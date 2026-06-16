// 搜索结果页
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import BlogLayout from '@/components/layouts/BlogLayout';
import PostCard from '@/components/blog/PostCard';
import PaginationControl from '@/components/blog/PaginationControl';
import { searchPosts } from '@/services/api';
import type { PostListItem, Pagination } from '@/types/types';

const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(q);
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const doSearch = async (keyword: string, page: number) => {
    if (!keyword.trim()) return;
    setLoading(true);
    try {
      const result = await searchPosts(keyword.trim(), page, 10);
      setPosts(result.data);
      setPagination(result.pagination);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (q) {
      setQuery(q);
      doSearch(q, 1);
    }
  }, [q]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const kw = query.trim();
    if (!kw) return;
    setSearchParams({ q: kw });
  };

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        <h1 className="text-3xl font-bold mb-6 text-balance">搜索文章</h1>

        {/* 搜索框 */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-10">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入关键词搜索文章…"
            className="flex-1"
          />
          <Button type="submit" className="gap-2 shrink-0">
            <Search className="h-4 w-4" />
            搜索
          </Button>
        </form>

        {/* 搜索结果 */}
        {loading ? (
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 bg-muted" />
            ))}
          </div>
        ) : searched ? (
          posts.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <Search className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>未找到与「{q}」相关的文章</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                找到 {pagination.total} 篇相关文章
              </p>
              {posts.map((post) => <PostCard key={post.id} post={post} />)}
              <PaginationControl
                pagination={pagination}
                onPageChange={(page) => doSearch(q, page)}
              />
            </>
          )
        ) : (
          <p className="text-muted-foreground text-center py-12">请输入关键词开始搜索</p>
        )}
      </div>
    </BlogLayout>
  );
};

export default SearchPage;
