// 后台管理布局
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FileText, FolderOpen, Tag, MessageSquare,
  Settings, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const navItems = [
  { to: '/admin', label: '仪表板', icon: LayoutDashboard, exact: true },
  { to: '/admin/posts', label: '文章管理', icon: FileText },
  { to: '/admin/categories', label: '分类管理', icon: FolderOpen },
  { to: '/admin/tags', label: '标签管理', icon: Tag },
  { to: '/admin/comments', label: '评论管理', icon: MessageSquare },
  { to: '/admin/settings', label: '站点设置', icon: Settings },
];

const SidebarContent: React.FC<{ onNavClick?: () => void }> = ({ onNavClick }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const isActive = (to: string, exact?: boolean) =>
    exact ? location.pathname === to : location.pathname.startsWith(to);

  const handleSignOut = async () => {
    await signOut();
    toast.success('已退出登录');
    navigate('/admin/login');
  };

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-14 items-center px-4 border-b border-sidebar-border shrink-0">
        <Link to="/" className="text-base font-bold text-sidebar-foreground" target="_blank">
          博客后台
        </Link>
      </div>

      {/* 导航 */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {navItems.map((item) => {
          const active = isActive(item.to, item.exact);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavClick}
              className={cn(
                'flex items-center gap-3 rounded px-3 py-2.5 text-sm transition-colors min-h-10 mb-0.5',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 min-w-0 truncate">{item.label}</span>
              {active && <ChevronRight className="h-3 w-3 shrink-0 opacity-60" />}
            </Link>
          );
        })}
      </nav>

      {/* 底部：查看前台 + 退出 */}
      <div className="shrink-0 border-t border-sidebar-border p-3 space-y-1">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded px-3 py-2 text-sm text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
        >
          <span>查看博客前台</span>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground px-3 h-9"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          退出登录
        </Button>
      </div>
    </div>
  );
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* 桌面侧边栏 */}
      <aside className="hidden lg:flex w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        <SidebarContent />
      </aside>

      {/* 移动端侧边栏 */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-56 p-0 bg-sidebar">
          <SidebarContent onNavClick={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* 主内容区 */}
      <div className="flex-1 min-w-0 flex flex-col overflow-x-hidden">
        {/* 移动端顶栏 */}
        <header className="lg:hidden flex h-14 items-center gap-3 border-b border-border px-4 bg-background shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMobileOpen(true)}>
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
          <span className="font-semibold text-sm">博客后台管理</span>
        </header>

        {/* 页面内容 */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
