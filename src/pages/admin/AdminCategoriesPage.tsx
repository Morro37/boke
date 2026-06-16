// 分类管理页
import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getCategoryWithCount, createCategory, updateCategory, deleteCategory } from '@/services/api';
import type { Category } from '@/types/types';
import { generateSlug } from '@/lib/utils-blog';

interface CategoryForm { name: string; slug: string; description: string; }

const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);

  const form = useForm<CategoryForm>({ defaultValues: { name: '', slug: '', description: '' } });
  const nameVal = form.watch('name');

  useEffect(() => {
    if (!editing) form.setValue('slug', generateSlug(nameVal));
  }, [nameVal, editing]);

  const fetchCategories = () => {
    setLoading(true);
    getCategoryWithCount().then(setCategories).finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', slug: '', description: '' });
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    form.reset({ name: cat.name, slug: cat.slug, description: cat.description ?? '' });
    setDialogOpen(true);
  };

  const handleSubmit = async (values: CategoryForm) => {
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, values.name, values.slug, values.description);
        toast.success('分类已更新');
      } else {
        await createCategory(values.name, values.slug, values.description);
        toast.success('分类已创建');
      }
      setDialogOpen(false);
      fetchCategories();
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err.message ?? '操作失败');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if ((cat.post_count ?? 0) > 0) {
      toast.error('该分类下有文章，无法删除');
      return;
    }
    try {
      await deleteCategory(cat.id);
      toast.success('分类已删除');
      fetchCategories();
    } catch {
      toast.error('删除失败');
    }
  };

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-balance">分类管理</h1>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={openCreate} className="gap-2">
                <Plus className="h-4 w-4" />
                新建分类
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
              <DialogHeader>
                <DialogTitle>{editing ? '编辑分类' : '新建分类'}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <FormField control={form.control} name="name" rules={{ required: '请输入分类名称' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>名称 *</FormLabel>
                        <FormControl><Input {...field} placeholder="分类名称" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="slug" rules={{ required: '请输入 slug' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Slug *</FormLabel>
                        <FormControl><Input {...field} placeholder="category-slug" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>描述</FormLabel>
                        <FormControl><Textarea {...field} placeholder="分类描述（可选）" rows={2} /></FormControl>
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
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 bg-muted" />)}
          </div>
        ) : (
          <div className="border border-border rounded overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">名称</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">Slug</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">文章数</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">描述</th>
                  <th className="text-left px-4 py-3 font-medium whitespace-nowrap">操作</th>
                </tr>
              </thead>
              <tbody>
                {categories.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-10 text-muted-foreground">暂无分类</td></tr>
                ) : (
                  categories.map((cat) => (
                    <tr key={cat.id} className="border-t border-border hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium whitespace-nowrap">{cat.name}</td>
                      <td className="px-4 py-3 text-muted-foreground font-mono text-xs whitespace-nowrap">{cat.slug}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{cat.post_count ?? 0} 篇</td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs">
                        <span className="line-clamp-1">{cat.description || '—'}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat)}>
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
                                <AlertDialogTitle>确认删除分类「{cat.name}」？</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {(cat.post_count ?? 0) > 0
                                    ? `该分类下有 ${cat.post_count} 篇文章，请先处理文章后再删除。`
                                    : '分类删除后无法恢复。'}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>取消</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(cat)}
                                  className="bg-destructive text-destructive-foreground"
                                  disabled={(cat.post_count ?? 0) > 0}
                                >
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

export default AdminCategoriesPage;
