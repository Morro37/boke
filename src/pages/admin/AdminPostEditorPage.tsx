// 文章编辑/新建页
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getAdminPostById, createPost, updatePost, getCategories, getTags } from '@/services/api';
import type { Category, Tag } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { generateSlug } from '@/lib/utils-blog';

interface PostForm {
  title: string;
  slug: string;
  summary: string;
  content: string;
  category_id: string;
  status: 'draft' | 'published';
}

const AdminPostEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);

  const form = useForm<PostForm>({
    defaultValues: { title: '', slug: '', summary: '', content: '', category_id: '', status: 'draft' },
  });
  const titleValue = form.watch('title');

  // 标题自动生成 slug
  useEffect(() => {
    if (!isEdit && titleValue) {
      form.setValue('slug', generateSlug(titleValue));
    }
  }, [titleValue, isEdit]);

  useEffect(() => {
    Promise.all([getCategories(), getTags()]).then(([cats, ts]) => {
      setCategories(cats);
      setTags(ts);
    });

    if (isEdit && id) {
      getAdminPostById(id).then((post) => {
        if (!post) { toast.error('文章不存在'); navigate('/admin/posts'); return; }
        form.reset({
          title: post.title,
          slug: post.slug,
          summary: post.summary ?? '',
          content: post.content,
          category_id: post.category_id,
          status: post.status,
        });
        setSelectedTagIds(post.post_tags?.map((pt) => pt.tags?.id).filter(Boolean) as string[] ?? []);
      }).finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((t) => t !== tagId) : [...prev, tagId]
    );
  };

  const handleSave = async (values: PostForm, saveStatus?: 'draft' | 'published') => {
    if (!user) return;
    setSaving(true);
    const finalStatus = saveStatus ?? values.status;
    try {
      if (isEdit && id) {
        await updatePost({ id, ...values, status: finalStatus, tag_ids: selectedTagIds });
        toast.success('文章已更新');
      } else {
        const newId = await createPost({
          ...values,
          status: finalStatus,
          author_id: user.id,
          tag_ids: selectedTagIds,
        });
        toast.success('文章已创建');
        navigate(`/admin/posts/${newId}/edit`, { replace: true });
      }
    } catch (e: unknown) {
      const err = e as { message?: string };
      toast.error(err.message ?? '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const contentValue = form.watch('content');

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-4 md:p-6 space-y-4">
          <Skeleton className="h-8 w-48 bg-muted" />
          <Skeleton className="h-12 w-full bg-muted" />
          <Skeleton className="h-64 w-full bg-muted" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-4 md:p-6">
        {/* 顶部操作栏 */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8 shrink-0">
            <Link to="/admin/posts"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <h1 className="text-xl font-bold flex-1 min-w-0 truncate text-balance">
            {isEdit ? '编辑文章' : '新建文章'}
          </h1>
          <div className="flex gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => setPreview((v) => !v)}
              className="gap-1.5 h-8"
            >
              <Eye className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{preview ? '编辑' : '预览'}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={form.handleSubmit((v) => handleSave(v, 'draft'))}
              className="h-8"
            >
              存为草稿
            </Button>
            <Button
              size="sm"
              disabled={saving}
              onClick={form.handleSubmit((v) => handleSave(v, 'published'))}
              className="gap-1.5 h-8"
            >
              <Save className="h-3.5 w-3.5" />
              发布
            </Button>
          </div>
        </div>

        <Form {...form}>
          <form className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 左侧主体 */}
            <div className="lg:col-span-2 space-y-4">
              <FormField
                control={form.control}
                name="title"
                rules={{ required: '请输入文章标题' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>标题 *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="文章标题" className="text-base" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>摘要</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="文章摘要（可选）" rows={2} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                rules={{ required: '请输入文章内容' }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>内容（Markdown）*</FormLabel>
                    <FormControl>
                      {preview ? (
                        <div className="min-h-[400px] border border-border rounded p-4 prose-blog">
                          {contentValue || <span className="text-muted-foreground">暂无内容</span>}
                        </div>
                      ) : (
                        <Textarea
                          {...field}
                          placeholder="使用 Markdown 格式编写文章内容…"
                          rows={20}
                          className="font-mono text-sm resize-y min-h-[400px]"
                        />
                      )}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* 右侧设置 */}
            <div className="space-y-4">
              <Card>
                <CardContent className="pt-4 space-y-4">
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>状态</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="draft">草稿</SelectItem>
                            <SelectItem value="published">已发布</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="category_id"
                    rules={{ required: '请选择分类' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>分类 *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="选择分类" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="slug"
                    rules={{ required: '请输入 slug' }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>URL Slug *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="url-slug" className="text-sm" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* 标签 */}
              <Card>
                <CardContent className="pt-4">
                  <p className="text-sm font-medium mb-3">标签</p>
                  {tags.length === 0 ? (
                    <p className="text-xs text-muted-foreground">暂无标签</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <Badge
                          key={tag.id}
                          variant={selectedTagIds.includes(tag.id) ? 'default' : 'outline'}
                          className="cursor-pointer text-xs"
                          onClick={() => toggleTag(tag.id)}
                        >
                          #{tag.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </form>
        </Form>
      </div>
    </AdminLayout>
  );
};

export default AdminPostEditorPage;
