// 站点设置 + 个人资料页
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import AdminLayout from '@/components/layouts/AdminLayout';
import { getSiteSettings, updateSiteSetting, getProfile, upsertProfile } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';

interface SiteForm {
  blog_name: string;
  blog_description: string;
  about_content: string;
}

interface ProfileForm {
  nickname: string;
  bio: string;
}

interface PasswordForm {
  newPassword: string;
  confirmPassword: string;
}

const AdminSettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [savingSite, setSavingSite] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  const siteForm = useForm<SiteForm>({ defaultValues: { blog_name: '', blog_description: '', about_content: '' } });
  const profileForm = useForm<ProfileForm>({ defaultValues: { nickname: '', bio: '' } });
  const passwordForm = useForm<PasswordForm>({ defaultValues: { newPassword: '', confirmPassword: '' } });

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getSiteSettings(),
      getProfile(user.id),
    ]).then(([settings, profile]) => {
      siteForm.reset({
        blog_name: settings.blog_name ?? '',
        blog_description: settings.blog_description ?? '',
        about_content: settings.about_content ?? '',
      });
      profileForm.reset({
        nickname: profile?.nickname ?? '',
        bio: profile?.bio ?? '',
      });
    }).finally(() => setLoading(false));
  }, [user]);

  const handleSaveSite = async (values: SiteForm) => {
    setSavingSite(true);
    try {
      await Promise.all([
        updateSiteSetting('blog_name', values.blog_name),
        updateSiteSetting('blog_description', values.blog_description),
        updateSiteSetting('about_content', values.about_content),
      ]);
      toast.success('站点设置已保存');
    } catch {
      toast.error('保存失败');
    } finally {
      setSavingSite(false);
    }
  };

  const handleSaveProfile = async (values: ProfileForm) => {
    if (!user) return;
    setSavingProfile(true);
    try {
      await upsertProfile(user.id, values.nickname, values.bio);
      toast.success('个人资料已保存');
    } catch {
      toast.error('保存失败');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (values: PasswordForm) => {
    if (values.newPassword !== values.confirmPassword) {
      toast.error('两次输入的密码不一致');
      return;
    }
    if (values.newPassword.length < 6) {
      toast.error('密码长度不能少于6位');
      return;
    }
    setSavingPwd(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.newPassword });
      if (error) throw error;
      toast.success('密码已更新');
      passwordForm.reset();
    } catch {
      toast.error('密码更新失败');
    } finally {
      setSavingPwd(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-4 md:p-6 space-y-6">
          <Skeleton className="h-8 w-40 bg-muted" />
          <Skeleton className="h-48 w-full bg-muted" />
          <Skeleton className="h-32 w-full bg-muted" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-4 md:p-6 space-y-6 max-w-2xl">
        <h1 className="text-2xl font-bold text-balance">站点设置</h1>

        {/* 站点信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">基本信息</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...siteForm}>
              <form onSubmit={siteForm.handleSubmit(handleSaveSite)} className="space-y-4">
                <FormField control={siteForm.control} name="blog_name" rules={{ required: '请输入博客名称' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>博客名称 *</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={siteForm.control} name="blog_description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>博客描述</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={siteForm.control} name="about_content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>关于我（Markdown）</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={8} className="font-mono text-sm" placeholder="使用 Markdown 格式编写个人介绍…" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={savingSite} className="gap-2">
                  <Save className="h-4 w-4" />
                  {savingSite ? '保存中…' : '保存设置'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* 个人资料 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">个人资料</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...profileForm}>
              <form onSubmit={profileForm.handleSubmit(handleSaveProfile)} className="space-y-4">
                <FormField control={profileForm.control} name="nickname" rules={{ required: '请输入昵称' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>昵称 *</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={profileForm.control} name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>个人简介</FormLabel>
                      <FormControl><Textarea {...field} rows={3} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="text-sm text-muted-foreground">
                  当前账号：{user?.email}
                </div>
                <Button type="submit" disabled={savingProfile} className="gap-2">
                  <Save className="h-4 w-4" />
                  {savingProfile ? '保存中…' : '保存资料'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* 修改密码 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">修改密码</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...passwordForm}>
              <form onSubmit={passwordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                <FormField control={passwordForm.control} name="newPassword" rules={{ required: '请输入新密码', minLength: { value: 6, message: '密码不少于6位' } }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>新密码 *</FormLabel>
                      <FormControl><Input {...field} type="password" placeholder="至少6位" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={passwordForm.control} name="confirmPassword" rules={{ required: '请确认密码' }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>确认密码 *</FormLabel>
                      <FormControl><Input {...field} type="password" placeholder="再次输入新密码" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={savingPwd} variant="secondary" className="gap-2">
                  {savingPwd ? '更新中…' : '更新密码'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminSettingsPage;
