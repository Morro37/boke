// 评论管理页
import React, { useEffect, useState } from 'react';
import { Check, X, Trash2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';
import PaginationControl from '@/components/blog/PaginationControl';
import { getAdminComments, updateCommentStatus, deleteComment } from '@/services/api';
import type { Comment, Pagination } from '@/types/types';
import { formatDate } from '@/lib/utils-blog';
import { Link } from 'react-router-dom';

const statusLabel: Record<string, { label: string; className: string }> = {
  pending: { label: '待审核', className: 'bg-warning/10 text-warning' },
  approved: { label: '已通过', className: 'bg-success/10 text-success' },
  rejected: { label: '已拒绝', className: 'bg-destructive/10 text-destructive' },
};

const AdminCommentsPage: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, pageSize: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const fetchComments = async (page: number) => {
    setLoading(true);
    try {
      const result = await getAdminComments(page, 20);
      setComments(result.data);
      setPagination(result.pagination);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComments(1); }, []);

  const handleApprove = async (id: string) => {
    try {
      await updateCommentStatus(id, 'approved');
      toast.success('评论已审核通过');
      fetchComments(pagination.page);
    } catch { toast.error('操作失败'); }
  };

  const handleReject = async (id: string) => {
    try {
      await updateCommentStatus(id, 'rejected');
      toast.success('评论已拒绝');
      fetchComments(pagination.page);
    } catch { toast.error('操作失败'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteComment(id);
      toast.success('评论已删除');
      fetchComments(pagination.page);
    } catch { toast.error('删除失败'); }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-balance">评论管理</h1>
          <span className="text-sm text-muted-foreground">共 {pagination.total} 条评论</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 bg-muted" />)}
          </div>
        ) : comments.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>暂无评论</p>
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="border border-border rounded p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* 评论者信息 */}
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-medium text-sm">{comment.author_name}</span>
                      {comment.author_email && (
                        <span className="text-xs text-muted-foreground">{comment.author_email}</span>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusLabel[comment.status]?.className}`}>
                        {statusLabel[comment.status]?.label}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatDate(comment.created_at)}</span>
                    </div>

                    {/* 所属文章 */}
                    {comment.posts && (
                      <div className="text-xs text-muted-foreground mb-2">
                        文章：
                        <Link
                          to={`/post/${comment.posts.slug}`}
                          target="_blank"
                          className="text-accent hover:underline"
                        >
                          {comment.posts.title}
                        </Link>
                      </div>
                    )}

                    {/* 评论内容 */}
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex gap-1 shrink-0">
                    {comment.status === 'pending' && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-success hover:text-success"
                          onClick={() => handleApprove(comment.id)}
                          title="通过"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleReject(comment.id)}
                          title="拒绝"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </>
                    )}
                    {comment.status === 'rejected' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-success hover:text-success"
                        onClick={() => handleApprove(comment.id)}
                        title="通过"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </Button>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                        <AlertDialogHeader>
                          <AlertDialogTitle>确认删除该评论？</AlertDialogTitle>
                          <AlertDialogDescription>评论删除后无法恢复。</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(comment.id)} className="bg-destructive text-destructive-foreground">
                            确认删除
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
            <PaginationControl pagination={pagination} onPageChange={fetchComments} />
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCommentsPage;
