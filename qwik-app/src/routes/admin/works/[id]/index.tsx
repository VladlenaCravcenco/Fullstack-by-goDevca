import { $, component$, useContext, useSignal, useStore, useVisibleTask$ } from '@builder.io/qwik';
import { useLocation } from '@builder.io/qwik-city';
import { AdminContext } from '~/components/admin/context';
import { ImageField, MediaPicker, SaveBar, TextField, Thumb, useUnsavedWarning } from '~/components/admin/fields';
import { db, errorText } from '~/lib/admin/client';
import {
  fromDateInput, fromI18n, move, slugify, toDateInput, toI18n, type I18n, type Kind, type Media, type Status, type Tag,
} from '~/lib/admin/content';

const texts = [
  'title', 'excerpt', 'intro', 'task_title', 'task', 'duration', 'plan', 'site_label', 'agency_name', 'agency_note', 'before_after_label',
] as const;
type Form = Record<(typeof texts)[number], I18n> & {
  id: string; kind: Kind; slug: string; site_url: string; published_at: string;
  cover_id: string | null; agency_logo_id: string | null; before_id: string | null; after_id: string | null;
  show_agency: boolean; show_before_after: boolean;
  gallery: Array<{ key: string; media_id: string; alt: I18n }>;
  tags: string[]; related: string[];
  hasImpact: boolean;
  impact: { demo: boolean; author: I18n; quote: I18n; solutions: I18n[]; metrics: Array<{ value: I18n; label: I18n }> };
};
type Other = { id: string; title: Partial<I18n> };

const toForm = (w: any, images: any[], tags: any[], related: any[]): Form => ({
  ...(Object.fromEntries(texts.map((name) => [name, toI18n(w[name])])) as Record<(typeof texts)[number], I18n>),
  id: w.id, kind: w.kind, slug: w.slug ?? '', site_url: w.site_url ?? '', published_at: toDateInput(w.published_at),
  cover_id: w.cover_id ?? null, agency_logo_id: w.agency_logo_id ?? null, before_id: w.before_id ?? null, after_id: w.after_id ?? null,
  show_agency: !!w.show_agency, show_before_after: !!w.show_before_after,
  gallery: images.map((g) => ({ key: g.id, media_id: g.media_id, alt: toI18n(g.alt) })),
  tags: tags.map((t) => t.tag_id), related: related.map((r) => r.related_id),
  hasImpact: !!w.impact,
  impact: {
    demo: !!w.impact?.demo, author: toI18n(w.impact?.author), quote: toI18n(w.impact?.quote),
    solutions: (w.impact?.solutions ?? []).map(toI18n),
    metrics: (w.impact?.metrics ?? []).map((m: any) => ({ value: toI18n(m.value), label: toI18n(m.label) })),
  },
});

export default component$(() => {
  const admin = useContext(AdminContext);
  const loc = useLocation();
  const page = useStore({
    loaded: false, isNew: loc.params.id === 'new', busy: false, error: '', notice: '',
    status: 'draft' as Status, updatedAt: '', publishedAt: null as string | null, savedSlug: '', newTag: '',
  });
  const form = useStore<Form>(toForm({ id: '', kind: 'web' }, [], [], []));
  const lists = useStore<{ media: Media[]; tags: Tag[]; works: Other[] }>({ media: [], tags: [], works: [] });
  const saved = useStore({ json: '' });
  const dragged = useSignal(-1);
  useUnsavedWarning(form, saved);

  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    if (track(() => admin.access) !== 'ready' || page.loaded) return;
    const id = loc.params.id;
    const own = (table: string) => db().from(table).select('*').eq('work_id', id).order('position');
    const results = await Promise.all([
      db().from('media').select('*').order('created_at', { ascending: false }),
      db().from('tags').select('*').order('position'),
      db().from('works').select('*').order('position'),
      ...(page.isNew ? [] : [own('work_images'), own('work_tags'), own('work_related')]),
    ]);
    const failed = results.find((r) => r.error);
    if (failed) { page.error = errorText(failed.error); return; }
    const [media, tags, works, images, workTags, related] = results.map((r) => r.data as any[]);
    lists.media = media;
    lists.tags = tags;
    lists.works = works.filter((w) => w.id !== id).map((w) => ({ id: w.id, title: w.title }));
    if (page.isNew) {
      const kind = new URLSearchParams(location.search).get('kind') === 'graphic' ? 'graphic' : 'web';
      Object.assign(form, toForm({ id: crypto.randomUUID(), kind }, [], [], []));
    } else {
      const work = works.find((w) => w.id === id);
      if (!work) { page.error = 'Такой работы нет. Возможно, её удалили.'; return; }
      Object.assign(form, toForm(work, images, workTags, related));
      page.status = work.status;
      page.updatedAt = work.updated_at;
      page.publishedAt = work.published_at;
      page.savedSlug = work.slug;
    }
    saved.json = JSON.stringify(form);
    page.loaded = true;
  }, { strategy: 'document-ready' });

  const save = $(async (status: Status) => {
    page.error = '';
    page.notice = '';
    if (!form.title.ru.trim()) { page.error = 'Заполните название на русском.'; return; }
    form.slug = slugify(form.slug || form.title.en || form.title.ru);
    form.site_url = form.site_url.trim();
    if (form.site_url && !/^https?:\/\//.test(form.site_url)) form.site_url = `https://${form.site_url}`;
    page.busy = true;
    const sent = JSON.stringify(form);
    const f: Form = JSON.parse(sent);
    const keep = (list: I18n[]) => list.map(fromI18n).filter(Boolean);
    const { data, error } = await db().rpc('save_work', {
      p_work: {
        ...Object.fromEntries(texts.map((name) => [name, fromI18n(f[name])])),
        id: f.id, kind: f.kind, slug: f.slug, status, site_url: f.site_url || null, published_at: fromDateInput(f.published_at, page.publishedAt),
        cover_id: f.cover_id, agency_logo_id: f.agency_logo_id, before_id: f.before_id, after_id: f.after_id,
        show_agency: f.show_agency, show_before_after: f.show_before_after,
        impact: f.hasImpact ? {
          demo: f.impact.demo, author: fromI18n(f.impact.author), quote: fromI18n(f.impact.quote), solutions: keep(f.impact.solutions),
          metrics: f.impact.metrics.map((m) => ({ value: fromI18n(m.value), label: fromI18n(m.label) })).filter((m) => m.value || m.label),
        } : null,
      },
      p_images: f.gallery.map((g) => ({ media_id: g.media_id, alt: fromI18n(g.alt) })),
      p_tags: f.tags, p_related: f.related, p_expected: page.isNew ? null : page.updatedAt,
    });
    page.busy = false;
    if (error) { page.error = errorText(error); return; }
    page.status = data.status;
    page.updatedAt = data.updated_at;
    page.publishedAt = data.published_at;
    page.savedSlug = data.slug;
    page.notice = status === 'published' ? 'Сохранено и опубликовано' : 'Черновик сохранён';
    const unchanged = JSON.stringify(form) === sent;
    if (unchanged) form.published_at = toDateInput(data.published_at);
    saved.json = unchanged ? JSON.stringify(form) : sent;
    if (page.isNew) {
      page.isNew = false;
      history.replaceState(history.state, '', `/admin/works/${f.id}/`);
    }
  });

  const remove = $(async () => {
    if (!window.confirm(`Удалить «${form.title.ru}» навсегда? Картинки останутся в библиотеке.`)) return;
    page.busy = true;
    const { error } = await db().from('works').delete().eq('id', form.id);
    if (error) { page.error = errorText(error); page.busy = false; return; }
    saved.json = '';
    window.location.href = `/admin/?kind=${form.kind}`;
  });

  const addTag = $(async () => {
    const title = page.newTag.trim();
    if (!title) return;
    let tag = lists.tags.find((t) => t.title.ru?.toLowerCase() === title.toLowerCase());
    if (!tag) {
      const { data, error } = await db().from('tags')
        .insert({ title: { ru: title, ro: title, en: title }, position: lists.tags.length }).select();
      if (error) { page.error = errorText(error); return; }
      tag = data[0] as Tag;
      lists.tags.push(tag);
    }
    if (!form.tags.includes(tag.id)) form.tags.push(tag.id);
    page.newTag = '';
  });

  if (!page.loaded) return <main class="adm-page"><p role="status">{page.error || 'Загрузка…'}</p></main>;

  const toggle = (list: 'tags' | 'related', id: string, title: string) => (
    <label key={id} class="adm-check">
      <input
        type="checkbox" checked={form[list].includes(id)}
        onChange$={(_, el) => { form[list] = el.checked ? [...form[list], id] : form[list].filter((x) => x !== id); }}
      />
      {title}
    </label>
  );

  return (
    <main class="adm-page">
      <a class="adm-link" href={`/admin/?kind=${form.kind}`}>← Все работы</a>
      <h1>{form.title.ru || 'Новая работа'}</h1>

      <section class="adm-card">
        <h2>Главное</h2>
        <TextField label="Название" value={form.title} required />
        <div class="adm-cols">
          <label class="adm-field">Вид работы
            <select value={form.kind} onChange$={(_, el) => { form.kind = el.value as Kind; }}>
              <option value="web" selected={form.kind === 'web'}>Веб-разработка</option>
              <option value="graphic" selected={form.kind === 'graphic'}>Графдизайн</option>
            </select>
          </label>
          <label class="adm-field">Адрес: godevca.com/projects/…
            <input
              value={form.slug} placeholder="Заполнится из названия" autoComplete="off"
              onInput$={(_, el) => { form.slug = el.value; }} onBlur$={() => { form.slug = slugify(form.slug); }}
            />
          </label>
          <label class="adm-field">Дата публикации
            <input type="datetime-local" value={form.published_at} onInput$={(_, el) => { form.published_at = el.value; }} />
          </label>
        </div>
        {page.savedSlug && page.status === 'published' && form.slug !== page.savedSlug && (
          <p class="adm-warn">Вы меняете адрес опубликованной страницы. Старые ссылки и позиция в Google перестанут работать.</p>
        )}
        <TextField label="Короткое описание для карточки" value={form.excerpt} rows={2} />
        <TextField label="Вступление на странице" value={form.intro} rows={3} hint="Его же Google показывает под ссылкой на страницу." />
      </section>

      <section class="adm-card">
        <h2>Картинки</h2>
        <ImageField label="Обложка" form={form} name="cover_id" media={lists.media} />
        <h3>Галерея</h3>
        <p class="adm-hint">Порядок можно менять перетаскиванием или стрелками.</p>
        <ol class="adm-gallery">
          {form.gallery.map((g, i) => (
            <li
              key={g.key} preventdefault:dragover preventdefault:drop
              onDrop$={() => { if (dragged.value >= 0) move(form.gallery, dragged.value, i); dragged.value = -1; }}
            >
              <div draggable onDragStart$={() => { dragged.value = i; }}><Thumb media={lists.media.find((m) => m.id === g.media_id)} /></div>
              <TextField label={`Что на картинке ${i + 1}`} value={g.alt} />
              <div class="adm-row">
                <button type="button" class="adm-icon" aria-label={`Картинку ${i + 1} выше`} disabled={i === 0} onClick$={() => move(form.gallery, i, i - 1)}>↑</button>
                <button type="button" class="adm-icon" aria-label={`Картинку ${i + 1} ниже`} disabled={i === form.gallery.length - 1} onClick$={() => move(form.gallery, i, i + 1)}>↓</button>
                <button type="button" class="adm-btn" onClick$={() => { form.gallery.splice(i, 1); }}>Убрать</button>
              </div>
            </li>
          ))}
        </ol>
        <MediaPicker
          media={lists.media} multiple label="Добавить картинки"
          onPick$={(items) => { form.gallery.push(...items.map((m) => ({ key: crypto.randomUUID(), media_id: m.id, alt: toI18n() }))); }}
        />
      </section>

      <section class="adm-card">
        <h2>О проекте</h2>
        <TextField label="Задача" value={form.task} rows={6} />
        <TextField label="Заголовок задачи" value={form.task_title} hint="Сейчас на сайте не показывается." />
        <TextField label="Сроки" value={form.duration} />
        <TextField label="План или тариф" value={form.plan} />
        <label class="adm-field">Ссылка на готовый сайт
          <input type="url" value={form.site_url} placeholder="https://" onInput$={(_, el) => { form.site_url = el.value; }} />
        </label>
        <TextField label="Текст кнопки со ссылкой" value={form.site_label} hint="Если пусто, будет «перейти на сайт»." />
      </section>

      <section class="adm-card">
        <h2>Направления</h2>
        <div class="adm-checks">{lists.tags.map((t) => toggle('tags', t.id, t.title.ru ?? ''))}</div>
        <div class="adm-row">
          <input
            aria-label="Новое направление" placeholder="Новое направление" value={page.newTag}
            onInput$={(_, el) => { page.newTag = el.value; }} onKeyDown$={async (e) => { if (e.key === 'Enter') await addTag(); }}
          />
          <button type="button" class="adm-btn" onClick$={addTag}>Добавить</button>
        </div>
        <h2>Похожие работы</h2>
        <div class="adm-checks">{lists.works.map((w) => toggle('related', w.id, w.title.ru ?? ''))}</div>
      </section>

      <section class="adm-card">
        <h2>Отзыв и результаты</h2>
        <label class="adm-check">
          <input type="checkbox" checked={form.hasImpact} onChange$={(_, el) => { form.hasImpact = el.checked; }} />Показывать этот блок
        </label>
        {form.hasImpact && (
          <>
            {form.impact.demo && <p class="adm-warn">Сейчас здесь придуманный пример. Впишите настоящий отзыв и снимите отметку ниже.</p>}
            <label class="adm-check">
              <input type="checkbox" checked={form.impact.demo} onChange$={(_, el) => { form.impact.demo = el.checked; }} />Это пример, а не реальные данные
            </label>
            <TextField label="Отзыв" value={form.impact.quote} rows={3} />
            <TextField label="Имя автора" value={form.impact.author} />
            {form.impact.solutions.map((s, i) => (
              <div class="adm-item" key={`s${i}`}>
                <TextField label={`Что решает ${i + 1}`} value={s} />
                <button type="button" class="adm-btn" onClick$={() => { form.impact.solutions.splice(i, 1); }}>Убрать</button>
              </div>
            ))}
            <button type="button" class="adm-btn" onClick$={() => { form.impact.solutions.push(toI18n()); }}>Добавить пункт</button>
            {form.impact.metrics.map((m, i) => (
              <div class="adm-item" key={`m${i}`}>
                <TextField label={`Показатель ${i + 1}: число`} value={m.value} />
                <TextField label={`Показатель ${i + 1}: подпись`} value={m.label} />
                <button type="button" class="adm-btn" onClick$={() => { form.impact.metrics.splice(i, 1); }}>Убрать</button>
              </div>
            ))}
            <button type="button" class="adm-btn" onClick$={() => { form.impact.metrics.push({ value: toI18n(), label: toI18n() }); }}>Добавить показатель</button>
          </>
        )}
      </section>

      <section class="adm-card">
        <h2>Агентство</h2>
        <label class="adm-check">
          <input type="checkbox" checked={form.show_agency} onChange$={(_, el) => { form.show_agency = el.checked; }} />Работа сделана для агентства
        </label>
        {form.show_agency && (
          <>
            <TextField label="Название агентства" value={form.agency_name} />
            <TextField label="Примечание" value={form.agency_note} rows={2} />
            <ImageField label="Логотип" form={form} name="agency_logo_id" media={lists.media} />
          </>
        )}
        <h2>До и после</h2>
        <label class="adm-check">
          <input type="checkbox" checked={form.show_before_after} onChange$={(_, el) => { form.show_before_after = el.checked; }} />Добавить сравнение
        </label>
        {form.show_before_after && (
          <>
            <p class="adm-hint">Пока только хранится: на сайте такого блока ещё нет.</p>
            <TextField label="Подпись" value={form.before_after_label} />
            <div class="adm-cols">
              <ImageField label="До" form={form} name="before_id" media={lists.media} />
              <ImageField label="После" form={form} name="after_id" media={lists.media} />
            </div>
          </>
        )}
      </section>

      <SaveBar status={page.status} isNew={page.isNew} busy={page.busy} error={page.error} notice={page.notice} onSave$={save} onDelete$={remove} />
    </main>
  );
});
