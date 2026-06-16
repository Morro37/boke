// 文章管理页（列表）
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';
import PaginationControl from '@/components/blog/PaginationControl';
import { getAdminPosts, deletePost, togglePostStatus } from '@/services/api';
import type { PostListItem, Pagination } from '@/types/types';
import { formatDate } from '@/lib/utils-blog';

const AdminPostsPage: React.FC = () => {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 15, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (page: number) => {
    setLoading(true);
    try {
      const result = await getAdminPosts(page, 15);
      setPosts(result.data);
      setPagination(result.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(1); }, []);

  const handleDelete = async (id: string) => {
    try {
      await deletePost(id);
      toast.success('文章已删除');
      fetchPosts(pagination.page);
    } catch {
      toast.error('删除失败');
    }
  };

  const handleToggleStatus = async (post: PostListItem) => {
    const newStatus = post.status === 'published' ? 'draft' : 'published';
    try {
      await togglePostStatus(post.id, newStatus);
      toast.success(newStatus === 'published' ? '文章已发布' : '文章已转为草稿');
      fetchPosts(pagination.page);
    } catch {
      toast.error('操作失败');
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-balance">文章管理</h1>
          <Button asChild size="sm">
            <Link to="/admin/posts/new" className="gap-2">
              <Plus className="h-4 w-4" />
              新建文章
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-12 bg-muted" />
            ))}
          </div>
        ) : (
          <div className="border border-border rounded overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">标题</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">分类</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">状态</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">阅读</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">日期</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody>
                {posts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-muted-foreground">
                      暂无文章，<Link to="/admin/posts/new" className="text-accent hover:underline">立即创作</Link>
                    </td>
                  </tr>
                ) : (
                  posts.map((post) => (
                    <tr key={post.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 max-w-xs">
                        <span className="line-clamp-1 font-medium">{post.title}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {post.categories ? (
                          <Badge variant="secondary" className="text-xs">{post.categories.name}</Badge>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          post.status === 'published'
                            ? 'bg-success/10 text-success'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {post.status === 'published' ? '已发布' : '草稿'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{post.view_count}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                        {formatDate(post.published_at || post.created_at, true)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleToggleStatus(post)}
                            title={post.status === 'published' ? '转为草稿' : '发布'}
                          >
                            {post.status === 'published' ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                            <Link to={`/admin/posts/${post.id}/edit`}>
                              <Edit className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                              <AlertDialogHeader>
                                <AlertDialogTitle>确认删除文章？</AlertDialogTitle>
                                <AlertDialogDescription>
                                  「{post.title}」删除后无法恢复
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>取消</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(post.id)} className="bg-destructive text-destructive-foreground">
                                  确认删除
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <PaginationControl pagination={pagination} onPageChange={fetchPosts} />
      </div>
    </AdminLayout>
  );
};

export default AdminPostsPage;
