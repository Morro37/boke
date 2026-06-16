// 前台布局
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { getSiteSettings } from '@/services/api';

const BlogLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [blogName, setBlogName] = useState('我的个人博客');
  const [searchValue, setSearchValue] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );
  const navigate = useNavigate();

  useEffect(() => {
    getSiteSettings().then((s) => {
      if (s.blog_name) setBlogName(s.blog_name);
    });
  }, []);

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setDark((d) => !d);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const navLinks = [
    { to: '/', label: '首页' },
    { to: '/categories', label: '分类' },
    { to: '/tags', label: '标签' },
    { to: '/about', label: '关于我' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 md:px-6">
          <Link to="/" className="text-xl font-bold text-foreground">
            {blogName}
          </Link>

          {/* 桌面导航 */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors link-underline"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {/* 搜索 */}
            <form onSubmit={handleSearch} className="hidden md:flex items-center gap-1">
              <Input
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="搜索文章…"
                className="h-8 w-40 text-sm"
              />
              <Button type="submit" variant="ghost" size="icon" className="h-8 w-8">
                <Search className="h-4 w-4" />
              </Button>
            </form>

            {/* 主题切换 */}
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleDark}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* 移动端菜单 */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 md:hidden">
                  {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 bg-sidebar">
                <nav className="mt-8 flex flex-col gap-4">
                  {navLinks.map((l) => (
                    <Link
                      key={l.to}
                      to={l.to}
                      className="text-base text-sidebar-foreground hover:text-sidebar-primary transition-colors"
                      onClick={() => setMobileOpen(false)}
                    >
                      {l.label}
                    </Link>
                  ))}
                  <form onSubmit={(e) => { handleSearch(e); setMobileOpen(false); }} className="flex gap-1 mt-2">
                    <Input
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder="搜索文章…"
                      className="h-9 flex-1 text-sm"
                    />
                    <Button type="submit" variant="ghost" size="icon" className="h-9 w-9">
                      <Search className="h-4 w-4" />
                    </Button>
                  </form>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="flex-1">
        {children}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} {blogName} · Powered by Supabase</p>
      </footer>
    </div>
  );
};

export default BlogLayout;
