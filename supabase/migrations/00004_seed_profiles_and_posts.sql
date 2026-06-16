
DO $$
DECLARE
  v_admin_id uuid := '11111111-1111-1111-1111-111111111111';
  v_tech_id uuid;
  v_life_id uuid;
  v_js_tag_id uuid;
  v_ts_tag_id uuid;
  v_react_tag_id uuid;
  v_thinking_tag_id uuid;
  v_tools_tag_id uuid;
  v_post1_id uuid := gen_random_uuid();
  v_post2_id uuid := gen_random_uuid();
  v_post3_id uuid := gen_random_uuid();
BEGIN
  -- 创建 profile
  INSERT INTO profiles (id, nickname, bio)
  VALUES (v_admin_id, '博主', '热爱技术与写作，记录生活点滴与技术心得。');

  -- 获取分类 ID
  SELECT id INTO v_tech_id FROM categories WHERE slug = 'tech' LIMIT 1;
  SELECT id INTO v_life_id FROM categories WHERE slug = 'life' LIMIT 1;

  -- 获取标签 ID
  SELECT id INTO v_js_tag_id FROM tags WHERE slug = 'javascript' LIMIT 1;
  SELECT id INTO v_ts_tag_id FROM tags WHERE slug = 'typescript' LIMIT 1;
  SELECT id INTO v_react_tag_id FROM tags WHERE slug = 'react' LIMIT 1;
  SELECT id INTO v_thinking_tag_id FROM tags WHERE slug = 'thinking' LIMIT 1;
  SELECT id INTO v_tools_tag_id FROM tags WHERE slug = 'tools' LIMIT 1;

  -- 文章 1
  INSERT INTO posts (id, title, slug, summary, content, status, category_id, author_id, view_count, published_at)
  VALUES (
    v_post1_id,
    'TypeScript 实战：从入门到精通',
    'typescript-from-beginner-to-expert',
    '本文系统介绍 TypeScript 的核心概念，包括类型系统、泛型、装饰器等，帮助你快速掌握 TypeScript 开发技能。',
    E'# TypeScript 实战：从入门到精通\n\nTypeScript 是 JavaScript 的超集，它为 JavaScript 添加了静态类型检查能力。\n\n## 为什么选择 TypeScript？\n\n- **类型安全**：在编译阶段捕获错误\n- **代码提示**：更好的 IDE 智能提示体验\n- **可维护性**：类型注解让代码意图更清晰\n\n## 基础类型\n\n```typescript\nlet name: string = "TypeScript";\nlet version: number = 5.0;\nlet isAwesome: boolean = true;\n\ninterface User {\n  id: number;\n  name: string;\n  email?: string;\n}\n```\n\n## 泛型\n\n```typescript\nfunction identity<T>(arg: T): T {\n  return arg;\n}\n\nconst result = identity<string>("Hello TypeScript");\n```\n\n## 总结\n\n从今天开始逐步将你的项目迁移到 TypeScript，代码质量和开发效率都会显著提升。',
    'published', v_tech_id, v_admin_id, 128, now() - interval '7 days'
  );
  INSERT INTO post_tags (post_id, tag_id) VALUES (v_post1_id, v_ts_tag_id), (v_post1_id, v_js_tag_id);

  -- 文章 2
  INSERT INTO posts (id, title, slug, summary, content, status, category_id, author_id, view_count, published_at)
  VALUES (
    v_post2_id,
    'React Hooks 深度解析',
    'react-hooks-deep-dive',
    '深入理解 React Hooks 的工作原理，包括 useState、useEffect、useCallback、useMemo 等常用 Hook 的最佳实践。',
    E'# React Hooks 深度解析\n\nReact Hooks 于 React 16.8 引入，让函数组件拥有了状态管理和副作用处理的能力。\n\n## useState\n\n```tsx\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <div>\n      <p>当前计数：{count}</p>\n      <button onClick={() => setCount(count + 1)}>+1</button>\n    </div>\n  );\n}\n```\n\n## useEffect\n\n```tsx\nuseEffect(() => {\n  fetchUser(userId).then(setUser);\n  return () => { /* 清理 */ };\n}, [userId]);\n```\n\n## 自定义 Hook\n\n将逻辑提取为可复用的自定义 Hook，让代码更加整洁。\n\n## 总结\n\nHooks 让 React 组件的逻辑更加清晰和可复用。',
    'published', v_tech_id, v_admin_id, 256, now() - interval '3 days'
  );
  INSERT INTO post_tags (post_id, tag_id) VALUES (v_post2_id, v_react_tag_id), (v_post2_id, v_ts_tag_id);

  -- 文章 3
  INSERT INTO posts (id, title, slug, summary, content, status, category_id, author_id, view_count, published_at)
  VALUES (
    v_post3_id,
    '我的 2025 年度总结：关于成长与改变',
    '2025-annual-review',
    '回顾这一年的学习、工作与生活，记录那些让我成长的时刻，以及对未来的期许。',
    E'# 我的 2025 年度总结\n\n时光飞逝，又到了年末总结的时候。\n\n## 技术成长\n\n- 深入学习了 TypeScript，重构了几个核心项目\n- 掌握了 Supabase 的使用，构建了多个全栈应用\n- 开始认真学习系统设计\n\n## 写作的意义\n\n> 在输出的过程中，发现自己对知识理解的盲点\n\n很多以为自己懂的东西，真正试图用文字解释清楚时，才发现并没有那么理解。\n\n## 2026 年的期许\n\n- 继续保持写作的习惯\n- 开源一个有实际用途的项目\n- 多出去走走，见见不同的世界\n\n感谢这一年遇到的每一位读者！',
    'published', v_life_id, v_admin_id, 89, now() - interval '1 day'
  );
  INSERT INTO post_tags (post_id, tag_id) VALUES (v_post3_id, v_thinking_tag_id), (v_post3_id, v_tools_tag_id);

  -- 示例评论
  INSERT INTO comments (post_id, author_name, author_email, content, status)
  VALUES (v_post2_id, '小明同学', 'xiaoming@example.com', '写得非常详细！useCallback 和 useMemo 那部分让我豁然开朗，感谢分享！', 'approved');

  INSERT INTO comments (post_id, author_name, content, status)
  VALUES (v_post1_id, '前端新人', 'TypeScript 泛型一直没搞明白，这篇文章讲得很清楚。请问有推荐的进阶学习资料吗？', 'pending');

END $$;
