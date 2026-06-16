import React from 'react';
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import RouteGuard from '@/components/common/RouteGuard';

// 前台页面
import HomePage from '@/pages/blog/HomePage';
import PostDetailPage from '@/pages/blog/PostDetailPage';
import CategoryPage, { CategoriesPage } from '@/pages/blog/CategoryPage';
import TagPage, { TagsPage } from '@/pages/blog/TagPage';
import AboutPage from '@/pages/blog/AboutPage';
import SearchPage from '@/pages/blog/SearchPage';

// 后台页面
import AdminLoginPage from '@/pages/admin/AdminLoginPage';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminPostsPage from '@/pages/admin/AdminPostsPage';
import AdminPostEditorPage from '@/pages/admin/AdminPostEditorPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminTagsPage from '@/pages/admin/AdminTagsPage';
import AdminCommentsPage from '@/pages/admin/AdminCommentsPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  public?: boolean;
}

// 后台守卫包裹
const guard = (el: ReactNode) => <RouteGuard>{el}</RouteGuard>;

export const routes: RouteConfig[] = [
  // ---- 前台 ----
  { name: '首页', path: '/', element: <HomePage />, public: true },
  { name: '文章详情', path: '/post/:slug', element: <PostDetailPage />, public: true },
  { name: '分类列表', path: '/categories', element: <CategoriesPage />, public: true },
  { name: '分类文章', path: '/category/:slug', element: <CategoryPage />, public: true },
  { name: '标签列表', path: '/tags', element: <TagsPage />, public: true },
  { name: '标签文章', path: '/tag/:slug', element: <TagPage />, public: true },
  { name: '关于我', path: '/about', element: <AboutPage />, public: true },
  { name: '搜索', path: '/search', element: <SearchPage />, public: true },

  // ---- 后台 ----
  { name: '管理员登录', path: '/admin/login', element: <AdminLoginPage />, public: true },
  { name: '仪表板', path: '/admin', element: guard(<AdminDashboardPage />) },
  { name: '文章管理', path: '/admin/posts', element: guard(<AdminPostsPage />) },
  { name: '新建文章', path: '/admin/posts/new', element: guard(<AdminPostEditorPage />) },
  { name: '编辑文章', path: '/admin/posts/:id/edit', element: guard(<AdminPostEditorPage />) },
  { name: '分类管理', path: '/admin/categories', element: guard(<AdminCategoriesPage />) },
  { name: '标签管理', path: '/admin/tags', element: guard(<AdminTagsPage />) },
  { name: '评论管理', path: '/admin/comments', element: guard(<AdminCommentsPage />) },
  { name: '站点设置', path: '/admin/settings', element: guard(<AdminSettingsPage />) },

  // 兜底重定向
  { name: '重定向', path: '/admin/*', element: <Navigate to="/admin" replace /> },
];
