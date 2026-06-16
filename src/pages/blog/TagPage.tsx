// 标签列表 + 标签文章页
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import BlogLayout from '@/components/layouts/BlogLayout';
import PostCard from '@/components/blog/PostCard';
import PaginationControl from '@/components/blog/PaginationControl';
import { getTagsWithCount, getTagBySlug, getPostsByTag } from '@/services/api';
import type { Tag, PostListItem, Pagination } from '@/types/types';

// 标签云页
export const TagsPage: React.FC = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTagsWithCount().then(setTags).finally(() => setLoading(false));
  }, []);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        <h1 className="text-3xl font-bold mb-8 text-balance">标签云</h1>
        {loading ? (
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-20 bg-muted rounded-full" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <Link
                key={tag.id}
                to={`/tag/${tag.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-sm hover:border-accent hover:text-accent transition-colors"
              >
                <span className="text-accent">#</span>
                {tag.name}
                {(tag.post_count ?? 0) > 0 && (
                  <span className="text-xs text-muted-foreground ml-1">({tag.post_count})</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </BlogLayout>
  );
};

// 标签文章页
const TagPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [tag, setTag] = useState<Tag | null>(null);
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (page: number) => {
    if (!slug) return;
    setLoading(true);
    try {
      const result = await getPostsByTag(slug, page, 10);
      setPosts(result.data);
      setPagination(result.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!slug) return;
    getTagBySlug(slug).then(setTag);
    fetchPosts(1);
  }, [slug]);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        <Link to="/tags" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" />
          所有标签
        </Link>
        <div className="flex items-center gap-2 mb-8">
          <span className="text-2xl text-accent font-bold">#</span>
          <div>
            <h1 className="text-2xl font-bold text-balance">{tag?.name ?? slug}</h1>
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
          <p className="text-muted-foreground py-12 text-center">该标签下暂无文章</p>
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

export default TagPage;
