// 关于我页面
import React, { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import BlogLayout from '@/components/layouts/BlogLayout';
import MarkdownViewer from '@/components/blog/MarkdownViewer';
import { getSiteSettings } from '@/services/api';

const AboutPage: React.FC = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSiteSettings().then((s) => {
      setContent(s.about_content ?? '');
    }).finally(() => setLoading(false));
  }, []);

  return (
    <BlogLayout>
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-10">
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-32 bg-muted" />
            <Skeleton className="h-4 w-full bg-muted" />
            <Skeleton className="h-4 w-full bg-muted" />
            <Skeleton className="h-4 w-3/4 bg-muted" />
          </div>
        ) : (
          <MarkdownViewer content={content} />
        )}
      </div>
    </BlogLayout>
  );
};

export default AboutPage;
