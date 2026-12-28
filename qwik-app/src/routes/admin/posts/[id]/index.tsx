import { $, component$, useContext, useStore, useVisibleTask$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { AdminContext } from '~/components/admin/context';
import { ImageField, SaveBar, TextField, useUnsavedWarning } from '~/components/admin/fields';
import { db, errorText } from '~/lib/admin/client';
import {
  blocksToText, fromDateInput, fromI18n, slugify, textToBlocks, toDateInput, toI18n, type I18n, type Media, type Status,
} from '~/lib/admin/content';
import { blogCategories, blogCategoryCopy, type BlogCategory } from '~/lib/blog';
import { locales } from '~/lib/i18n';

const texts = ['title', 'excerpt', 'seo_title', 'seo_description'] as const;
type Form = Record<(typeof texts)[number] | 'content' | 'keywords', I18n> & {
  id: string; slug: string; category: BlogCategory; featured: boolean; cover_id: string | null; reading_time: number; published_at: string;
};
const perLocale = (fn: (l: (typeof locales)[number]) => string) => Object.fromEntries(locales.map((l) => [l, fn(l)])) as I18n;

const toForm = (p: any): Form => ({
  ...(Object.fromEntries(texts.map((name) => [name, toI18n(p[name])])) as Record<(typeof texts)[number], I18n>),
  id: p.id, slug: p.slug ?? '', category: p.category ?? 'design', featured: !!p.featured, cover_id: p.cover_id ?? null,
  reading_time: p.reading_time ?? 0, published_at: toDateInput(p.published_at),
  content: perLocale((l) => blocksToText(p.content?.[l])),
  keywords: perLocale((l) => (p.seo_keywords?.[l] ?? []).join(', ')),
});

export default component$(() => {
  const admin = useContext(AdminContext);
  const loc = useLocation();
  const page = useStore({
    loaded: false, isNew: loc.params.id === 'new', busy: false, error: '', notice: '',
    status: 'draft' as Status, updatedAt: '', publishedAt: null as string | null, savedSlug: '',
  });
  const form = useStore<Form>(toForm({ id: '' }));
  const lists = useStore<{ media: Media[] }>({ media: [] });
  const saved = useStore({ json: '' });
  useUnsavedWarning(form, saved);

  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    if (track(() => admin.access) !== 'ready' || page.loaded) return;
    const [media, post] = await Promise.all([
      db().from('media').select('*').order('created_at', { ascending: false }),
      page.isNew ? null : db().from('posts').select('*').eq('id', loc.params.id),
    ]);
    const error = media.error ?? post?.error;
    if (error) { page.error = errorText(error); return; }
    lists.media = media.data!;
    if (post) {
      const row = post.data![0];
      if (!row) { page.error = 'Такой статьи нет. Возможно, её удалили.'; return; }
      Object.assign(form, toForm(row));
      page.status = row.status;
      page.updatedAt = row.updated_at;
      page.publishedAt = row.published_at;
      page.savedSlug = row.slug;
    } else form.id = crypto.randomUUID();
    saved.json = JSON.stringify(form);
    page.loaded = true;
  }, { strategy: 'document-ready' });

  const save = $(async (status: Status) => {
    page.error = '';
    page.notice = '';
    if (!form.title.ru.trim()) { page.error = 'Заполните название на русском.'; return; }
    if (status === 'published' && !form.content.ru.trim()) { page.error = 'Добавьте текст статьи на русском.'; return; }
    form.slug = slugify(form.slug || form.title.en || form.title.ru);
    page.busy = true;
    const sent = JSON.stringify(form);
    const f: Form = JSON.parse(sent);
    const words = f.content.ru.split(/\s+/).filter(Boolean).length;
    const row = {
      ...Object.fromEntries(texts.map((name) => [name, fromI18n(f[name])])),
      slug: f.slug, status, category: f.category, featured: f.featured, cover_id: f.cover_id,
      reading_time: f.reading_time > 0 ? f.reading_time : Math.max(1, Math.round(words / 180)),
      published_at: fromDateInput(f.published_at, page.publishedAt) ?? (status === 'published' ? new Date().toISOString() : null),
      content: Object.fromEntries(locales.map((l) => [l, textToBlocks(f.content[l])] as const).filter(([, b]) => b.length)),
      seo_keywords: Object.fromEntries(
        locales.map((l) => [l, f.keywords[l].split(',').map((k) => k.trim()).filter(Boolean)] as const).filter(([, k]) => k.length),
      ),
    };
    const { data, error } = page.isNew
      ? await db().from('posts').insert({ id: f.id, ...row }).select()
      : await db().from('posts').update(row).eq('id', f.id).eq('updated_at', page.updatedAt).select();
    page.busy = false;
    // Nothing updated means the stored version is newer than the one opened here.
    if (error || !data.length) { page.error = errorText(error ?? { code: 'PT409' }); return; }
    page.status = data[0].status;
    page.updatedAt = data[0].updated_at;
    page.publishedAt = data[0].published_at;
    page.savedSlug = data[0].slug;
    page.notice = status === 'published' ? 'Сохранено и опубликовано' : 'Черновик сохранён';
    const unchanged = JSON.stringify(form) === sent;
    if (unchanged) {
      form.published_at = toDateInput(data[0].published_at);
      form.reading_time = data[0].reading_time;
    }
    saved.json = unchanged ? JSON.stringify(form) : sent;
    if (page.isNew) {
      page.isNew = false;
      history.replaceState(history.state, '', `/admin/posts/${f.id}/`);
    }
  });

  const remove = $(async () => {
    if (!window.confirm(`Удалить статью «${form.title.ru}» навсегда?`)) return;
    page.busy = true;
    const { error } = await db().from('posts').delete().eq('id', form.id);
    if (error) { page.error = errorText(error); page.busy = false; return; }
    saved.json = '';
    window.location.href = '/admin/posts/';
  });

  if (!page.loaded) return <main class="adm-page"><p role="status">{page.error || 'Загрузка…'}</p></main>;

  return (
    <main class="adm-page">
      <a class="adm-link" href="/admin/posts/">← Все статьи</a>
      <h1>{form.title.ru || 'Новая статья'}</h1>

      <section class="adm-card">
        <TextField label="Название" value={form.title} required />
        <TextField label="Короткое описание" value={form.excerpt} rows={3} />
        <TextField
          label="Текст статьи" value={form.content} rows={22}
          hint="Пустая строка начинает новый абзац. В начале строки: «## » заголовок, «### » подзаголовок, «- » пункт списка, «1. » нумерация, «> » цитата."
        />
      </section>

      <section class="adm-card">
        <h2>Настройки</h2>
        <div class="adm-cols">
          <label class="adm-field">Тема
            <select onChange$={(_, el) => { form.category = el.value as BlogCategory; }}>
              {blogCategories.map((c) => <option key={c} value={c} selected={c === form.category}>{blogCategoryCopy.ru[c].label}</option>)}
            </select>
          </label>
          <label class="adm-field">Адрес: godevca.com/blog/…
            <input
              value={form.slug} placeholder="Заполнится из названия" autoComplete="off"
              onInput$={(_, el) => { form.slug = el.value; }} onBlur$={() => { form.slug = slugify(form.slug); }}
            />
          </label>
          <label class="adm-field">Дата публикации
            <input type="datetime-local" value={form.published_at} onInput$={(_, el) => { form.published_at = el.value; }} />
          </label>
          <label class="adm-field">Минут чтения
            <input
              type="number" min={1} value={form.reading_time || ''} placeholder="Посчитается само"
              onInput$={(_, el) => { form.reading_time = Math.max(0, Math.round(Number(el.value) || 0)); }}
            />
          </label>
        </div>
        {page.savedSlug && page.status === 'published' && form.slug !== page.savedSlug && (
          <p class="adm-warn">Вы меняете адрес опубликованной страницы. Старые ссылки и позиция в Google перестанут работать.</p>
        )}
        <label class="adm-check">
          <input type="checkbox" checked={form.featured} onChange$={(_, el) => { form.featured = el.checked; }} />Рекомендованная статья
        </label>
        <ImageField label="Обложка" form={form} name="cover_id" media={lists.media} />
      </section>

      <section class="adm-card">
        <h2>Для Google</h2>
        <TextField label="Заголовок в поиске" value={form.seo_title} hint="Лучше до 60 знаков." />
        <TextField label="Описание в поиске" value={form.seo_description} rows={3} hint="Лучше до 160 знаков." />
        <TextField label="Ключевые слова" value={form.keywords} hint="Через запятую." />
      </section>

      <SaveBar status={page.status} isNew={page.isNew} busy={page.busy} error={page.error} notice={page.notice} onSave$={save} onDelete$={remove} />
    </main>
  );
});
