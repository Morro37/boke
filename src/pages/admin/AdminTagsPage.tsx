// 标签管理页
import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getTagsWithCount, createTag, updateTag, deleteTag } from '@/services/api';
import type { Tag } from '@/types/types';
import { generateSlug } from '@/lib/utils-blog';

interface TagForm { name: string; slug: string; }

const AdminTagsPage: React.FC = () => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Tag | null>(null);
  const [saving, setSaving] = useState(false);

  const form = useForm<TagForm>({ defaultValues: { name: '', slug: '' } });
  const nameVal = form.watch('name');

  useEffect(() => {
    if (!editing) form.setValue('slug', generateSlug(nameVal));
  }, [nameVal, editing]);

  const fetchTags = () => {
    setLoading(true);
    getTagsWithCount().then(setTags).finally(() => setLoading(false));
  };

  useEffect(() => { fetchTags(); }, []);

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', slug: '' });
    setDialogOpen(true);
  };

  const openEdit = (tag: Tag) => {
    setEditing(tag);
    form.reset({ name: tag.name, slug: tag.slug });
    setDialogOpen(true);
  };

  const handleSubmit = async (values: TagForm) => {
    setSaving(true);
    try {
      if (editing) {
        await updateTag(editing.id, values.name, values.slug);
        toast.success('标签已更新');
      } else {
        await createTag(values.name, values.slug);
        toast.success('标签已创建');
      }
      setDialogOpen(false);
      fetchTags();
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err.message ?? '操作失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tag: Tag) => {
    try {
      await deleteTag(tag.id);
      toast.success('标签已删除');
      fetchTags();
    } catch {
      toast.error('删除失败');
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-balance">标签管理</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                新建标签
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? '编辑标签' : '新建标签'}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField control={form.control} name="name" rules={{ required: '请输入标签名称' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>名称 *</FormLabel>
                        <FormControl><Input {...field} placeholder="标签名称" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="slug" rules={{ required: '请输入 slug' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Slug *</FormLabel>
                        <FormControl><Input {...field} placeholder="tag-slug" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
                    <Button type="submit" disabled={saving}>{saving ? '保存中…' : '保存'}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 10 }).map((_, i) => <Skeleton key={i} className="h-8 w-24 bg-muted rounded" />)}
          </div>
        ) : (
          <div className="border border-border rounded overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">名称</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">Slug</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">文章数</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody>
                {tags.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-muted-foreground">暂无标签</td></tr>
                ) : (
                  tags.map((tag) => (
                    <tr key={tag.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium whitespace-nowrap">
                        <span className="text-accent mr-1">#</span>{tag.name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs whitespace-nowrap">{tag.slug}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{tag.post_count ?? 0} 篇</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(tag)}>
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                              <AlertDialogHeader>
                                <AlertDialogTitle>确认删除标签「{tag.name}」？</AlertDialogTitle>
                                <AlertDialogDescription>
                                  删除后将自动解除与所有文章的关联，不可恢复。
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>取消</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(tag)} className="bg-destructive text-destructive-foreground">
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
      </div>
    </AdminLayout>
  );
};

export default AdminTagsPage;
