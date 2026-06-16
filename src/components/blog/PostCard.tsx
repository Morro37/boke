// 文章卡片组件（前台）
import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, Folder } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { PostListItem } from '@/types/types';
import { formatDate, formatViewCount } from '@/lib/utils-blog';

interface PostCardProps {
  post: PostListItem;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const tags = post.post_tags?.map((pt) => pt.tags).filter(Boolean) ?? [];

  return (
    <article className="border-b border-border py-8 last:border-0">
      {/* 分类 + 标签 */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {post.categories && (
          <Link to={`/category/${post.categories.slug}`}>
            <Badge variant="secondary" className="text-xs gap-1">
              <Folder className="h-3 w-3" />
              {post.categories.name}
            </Badge>
          </Link>
        )}
        {tags.slice(0, 3).map((tag) =>
          tag ? (
            <Link key={tag.id} to={`/tag/${tag.slug}`}>
              <span className="text-xs text-muted-foreground hover:text-accent transition-colors">
                #{tag.name}
              </span>
            </Link>
          ) : null
        )}
      </div>

      {/* 标题 */}
      <h2 className="mb-2">
        <Link
          to={`/post/${post.slug}`}
          className="text-xl font-semibold text-foreground hover:text-accent transition-colors link-underline"
        >
          {post.title}
        </Link>
      </h2>

      {/* 摘要 */}
      {post.summary && (
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 text-pretty line-clamp-2">
          {post.summary}
        </p>
      )}

      {/* 元信息 */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {formatDate(post.published_at || post.created_at)}
        </span>
        <span className="flex items-center gap-1">
          <Eye className="h-3 w-3" />
          {formatViewCount(post.view_count)} 次阅读
        </span>
      </div>
    </article>
  );
};

export default PostCard;
