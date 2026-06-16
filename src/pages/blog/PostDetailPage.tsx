// 文章详情页
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Eye, Folder, Clock, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import BlogLayout from '@/components/layouts/BlogLayout';
import MarkdownViewer from '@/components/blog/MarkdownViewer';
import { getPostBySlug, incrementViewCount, getApprovedComments, submitComment } from '@/services/api';
import type { PostDetail, Comment } from '@/types/types';
import { formatDate, estimateReadTime } from '@/lib/utils-blog';

interface CommentForm {
  author_name: string;
  author_email: string;
  content: string;
}

const PostDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CommentForm>({
    defaultValues: { author_name: '', author_email: '', content: '' },
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    getPostBySlug(slug)
      .then(async (p) => {
        if (!p) { setNotFound(true); return; }
        setPost(p);
        // 增加阅读量
        incrementViewCount(p.id).catch(() => {});
        // 获取评论
        const coms = await getApprovedComments(p.id);
        setComments(coms);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSubmitComment = async (values: CommentForm) => {
    if (!post) return;
    setSubmitting(true);
    try {
      await submitComment(post.id, values.author_name, values.content, values.author_email || undefined);
      form.reset();
      toast.success('评论已提交，审核通过后将显示');
    } catch {
      toast.error('评论提交失败，请稍后再试');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <BlogLayout>
        <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
          <Skeleton className="h-8 w-3/4 mb-4 bg-muted" />
          <Skeleton className="h-4 w-48 mb-8 bg-muted" />
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full bg-muted" />
            ))}
          </div>
        </div>
      </BlogLayout>
    );
  }

  if (notFound || !post) {
    return (
      <BlogLayout>
        <div className="mx-auto max-w-3xl px-4 md:px-6 py-20 text-center">
          <h1 className="text-2xl font-bold mb-3">文章不存在</h1>
          <p className="text-muted-foreground mb-6">您访问的文章可能已被删除或不存在</p>
          <Button asChild>
            <Link to="/">返回首页</Link>
          </Button>
        </div>
      </BlogLayout>
    );
  }

  const tags = post.post_tags?.map((pt) => pt.tags).filter(Boolean) ?? [];

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10 animate-fade-in">
        {/* 返回 */}
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>

        {/* 文章头部 */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {post.categories && (
              <Link to={`/category/${post.categories.slug}`}>
                <Badge variant="secondary" className="gap-1">
                  <Folder className="h-3 w-3" />
                  {post.categories.name}
                </Badge>
              </Link>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 text-balance leading-tight">
            {post.title}
          </h1>

          {post.summary && (
            <p className="text-lg text-muted-foreground mb-4 text-pretty">
              {post.summary}
            </p>
          )}

          {/* 元信息 */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-t border-b border-border py-3">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.published_at || post.created_at)}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {post.view_count} 次阅读
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              约 {estimateReadTime(post.content)} 分钟阅读
            </span>
            {post.profiles && (
              <span>by {post.profiles.nickname}</span>
            )}
          </div>
        </header>

        {/* 文章内容 */}
        <MarkdownViewer content={post.content} className="mb-12" />

        {/* 标签 */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-12 pt-6 border-t border-border">
            <span className="text-sm text-muted-foreground mr-1">标签：</span>
            {tags.map((tag) =>
              tag ? (
                <Link key={tag.id} to={`/tag/${tag.slug}`}>
                  <Badge variant="outline" className="text-xs hover:bg-accent hover:text-accent-foreground transition-colors">
                    #{tag.name}
                  </Badge>
                </Link>
              ) : null
            )}
          </div>
        )}

        {/* 评论区 */}
        <section className="border-t border-border pt-8">
          <h2 className="text-xl font-semibold mb-6">评论 ({comments.length})</h2>

          {/* 已有评论 */}
          {comments.length > 0 && (
            <div className="space-y-6 mb-10">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium shrink-0">
                    {comment.author_name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{comment.author_name}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(comment.created_at)}</span>
                    </div>
                    <p className="text-sm text-foreground whitespace-pre-wrap">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 发表评论 */}
          <div>
            <h3 className="text-base font-medium mb-4">发表评论</h3>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmitComment)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="author_name"
                    rules={{ required: '请填写昵称' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>昵称 *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="您的昵称" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="author_email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>邮箱（选填）</FormLabel>
                        <FormControl>
                          <Input {...field} type="email" placeholder="您的邮箱" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="content"
                  rules={{ required: '请填写评论内容' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>评论内容 *</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="写下您的想法…" rows={4} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={submitting}>
                  {submitting ? '提交中…' : '提交评论'}
                </Button>
              </form>
            </Form>
          </div>
        </section>
      </div>
    </BlogLayout>
  );
};

export default PostDetailPage;
