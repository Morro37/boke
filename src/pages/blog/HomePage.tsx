// 博客首页
import React, { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import BlogLayout from '@/components/layouts/BlogLayout';
import PostCard from '@/components/blog/PostCard';
import PaginationControl from '@/components/blog/PaginationControl';
import { getPublishedPosts } from '@/services/api';
import type { PostListItem, Pagination } from '@/types/types';

const HomePage: React.FC = () => {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (page: number) => {
    setLoading(true);
    try {
      const result = await getPublishedPosts(page, 10);
      setPosts(result.data);
      setPagination(result.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1);
  }, []);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        {/* 页面标题 */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-foreground mb-2 text-balance">最新文章</h1>
          <p className="text-muted-foreground text-sm">
            共 {pagination.total} 篇文章
          </p>
        </div>

        {/* 文章列表 */}
        {loading ? (
          <div className="space-y-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="border-b border-border py-8">
                <Skeleton className="h-4 w-24 mb-3 bg-muted" />
                <Skeleton className="h-6 w-3/4 mb-2 bg-muted" />
                <Skeleton className="h-4 w-full mb-1 bg-muted" />
                <Skeleton className="h-4 w-2/3 mb-4 bg-muted" />
                <Skeleton className="h-3 w-40 bg-muted" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <p className="text-lg">暂无文章</p>
            <p className="text-sm mt-1">博主还没有发布任何文章</p>
          </div>
        ) : (
          <div>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            <PaginationControl
              pagination={pagination}
              onPageChange={fetchPosts}
            />
          </div>
        )}
      </div>
    </BlogLayout>
  );
};

export default HomePage;
