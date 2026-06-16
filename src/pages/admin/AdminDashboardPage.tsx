// 后台仪表板
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, MessageSquare, Eye, PenLine, FolderOpen, Tag, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getBlogStats, getAdminPosts } from '@/services/api';
import type { PostListItem } from '@/types/types';
import { formatDate, formatViewCount } from '@/lib/utils-blog';

const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState({ postCount: 0, publishedCount: 0, commentCount: 0, totalViews: 0 });
  const [recentPosts, setRecentPosts] = useState<PostListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getBlogStats(),
      getAdminPosts(1, 5),
    ]).then(([s, p]) => {
      setStats(s);
      setRecentPosts(p.data);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: '文章总数', value: stats.postCount, icon: FileText, desc: `已发布 ${stats.publishedCount} 篇` },
    { label: '总阅读量', value: formatViewCount(stats.totalViews), icon: Eye, desc: '累计阅读次数' },
    { label: '评论总数', value: stats.commentCount, icon: MessageSquare, desc: '包含待审核评论' },
    { label: '草稿数量', value: stats.postCount - stats.publishedCount, icon: PenLine, desc: '未发布文章' },
  ];

  const quickLinks = [
    { to: '/admin/posts/new', label: '写新文章', icon: PenLine, primary: true },
    { to: '/admin/categories', label: '管理分类', icon: FolderOpen, primary: false },
    { to: '/admin/tags', label: '管理标签', icon: Tag, primary: false },
    { to: '/admin/comments', label: '审核评论', icon: MessageSquare, primary: false },
  ];

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-balance">仪表板</h1>
          <Button asChild size="sm">
            <Link to="/admin/posts/new" className="gap-2">
              <PenLine className="h-4 w-4" />
              写文章
            </Link>
          </Button>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statCards.map((item) => (
            <Card key={item.label} className="h-full">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{item.label}</CardTitle>
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-16 bg-muted" />
                ) : (
                  <>
                    <div className="text-2xl font-bold">{item.value}</div>
                    <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 最近文章 */}
          <Card className="md:col-span-2 h-full flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                最近文章
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/admin/posts" className="text-xs">查看全部</Link>
              </Button>
            </CardHeader>
            <CardContent className="flex-1">
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 bg-muted" />
                  ))}
                </div>
              ) : recentPosts.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">暂无文章</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 pr-3 font-medium text-muted-foreground whitespace-nowrap">标题</th>
                        <th className="text-left py-2 pr-3 font-medium text-muted-foreground whitespace-nowrap">状态</th>
                        <th className="text-left py-2 font-medium text-muted-foreground whitespace-nowrap">日期</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentPosts.map((post) => (
                        <tr key={post.id} className="border-b border-border last:border-0">
                          <td className="py-2 pr-3">
                            <Link to={`/admin/posts/${post.id}/edit`} className="hover:text-accent transition-colors line-clamp-1">
                              {post.title}
                            </Link>
                          </td>
                          <td className="py-2 pr-3 whitespace-nowrap">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              post.status === 'published'
                                ? 'bg-success/10 text-success'
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {post.status === 'published' ? '已发布' : '草稿'}
                            </span>
                          </td>
                          <td className="py-2 text-muted-foreground text-xs whitespace-nowrap">
                            {formatDate(post.published_at || post.created_at, true)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 快捷入口 */}
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">快捷操作</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-2">
              {quickLinks.map((link) => (
                <Button
                  key={link.to}
                  variant={link.primary ? 'default' : 'outline'}
                  asChild
                  className="justify-start gap-2 h-9"
                >
                  <Link to={link.to}>
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
