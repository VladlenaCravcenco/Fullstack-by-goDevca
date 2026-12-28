import { component$, useContext, useSignal, useStore, useVisibleTask$ } from '@builder.io/qwik';
import { AdminContext } from '~/components/admin/context';
import { db, errorText } from '~/lib/admin/client';
import type { I18n, Status } from '~/lib/admin/content';
import { blogCategoryCopy, formatBlogDate, type BlogCategory } from '~/lib/blog';

type Row = { id: string; slug: string; status: Status; category: BlogCategory; title: Partial<I18n>; published_at: string | null };

export default component$(() => {
  const admin = useContext(AdminContext);
  const data = useStore<{ posts: Row[]; loaded: boolean }>({ posts: [], loaded: false });
  const message = useSignal('');

  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    if (track(() => admin.access) !== 'ready') return;
    const { data: posts, error } = await db().from('posts').select('*').order('published_at', { ascending: false });
    if (error) { message.value = errorText(error); return; }
    data.posts = posts;
    data.loaded = true;
  }, { strategy: 'document-ready' });

  return (
    <main class="adm-page">
      <div class="adm-title">
        <h1>Блог</h1>
        <a class="adm-btn adm-btn--main" href="/admin/posts/new/">Написать статью</a>
      </div>
      <p class="adm-status" role="status">{message.value || (data.loaded ? '' : 'Загрузка…')}</p>
      {data.loaded && !data.posts.length && <p class="adm-empty">Статей пока нет.</p>}
      <ul class="adm-list">
        {data.posts.map((p) => (
          <li key={p.id}>
            <a href={`/admin/posts/${p.id}/`}>
              <span>
                <strong>{p.title.ru}</strong>
                <small>{blogCategoryCopy.ru[p.category].label}{p.published_at && `, ${formatBlogDate('ru', p.published_at)}`}</small>
              </span>
            </a>
            {p.status === 'draft' && <span class="adm-badge">Черновик</span>}
          </li>
        ))}
      </ul>
    </main>
  );
});
