import { $, component$, useContext, useSignal, useStore, useVisibleTask$ } from '@builder.io/qwik';
import { AdminContext } from '~/components/admin/context';
import { Thumb } from '~/components/admin/fields';
import { db, errorText } from '~/lib/admin/client';
import { move, type I18n, type Kind, type Media, type Status } from '~/lib/admin/content';

type Row = { id: string; kind: Kind; slug: string; status: Status; title: Partial<I18n>; cover_id: string | null };
const kinds: Array<{ value: Kind; label: string }> = [
  { value: 'web', label: 'Веб-разработка' }, { value: 'graphic', label: 'Графдизайн' },
];

export default component$(() => {
  const admin = useContext(AdminContext);
  const data = useStore<{ works: Row[]; media: Record<string, Media>; loaded: boolean }>({ works: [], media: {}, loaded: false });
  const kind = useSignal<Kind>('web');
  const dragged = useSignal(-1);
  const message = useSignal('');

  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(async ({ track }) => {
    if (track(() => admin.access) !== 'ready') return;
    if (new URLSearchParams(location.search).get('kind') === 'graphic') kind.value = 'graphic';
    const [works, media] = await Promise.all([
      db().from('works').select('*').order('position'), db().from('media').select('*'),
    ]);
    const error = works.error ?? media.error;
    if (error) { message.value = errorText(error); return; }
    data.media = Object.fromEntries(media.data!.map((m) => [m.id, m]));
    data.works = works.data!;
    data.loaded = true;
  }, { strategy: 'document-ready' });

  const reorder = $(async (from: number, to: number) => {
    const before = [...data.works];
    const shown = before.filter((w) => w.kind === kind.value);
    move(shown, from, to);
    let next = 0;
    // The other kind keeps its places in the common order.
    data.works = before.map((w) => (w.kind === kind.value ? shown[next++] : w));
    message.value = '';
    const { error } = await db().rpc('reorder_works', { p_ids: data.works.map((w) => w.id) });
    if (error) { data.works = before; message.value = errorText(error); } else message.value = 'Порядок сохранён';
  });

  const shown = data.works.filter((w) => w.kind === kind.value);
  return (
    <main class="adm-page">
      <div class="adm-title">
        <h1>Работы</h1>
        <a class="adm-btn adm-btn--main" href={`/admin/works/new/?kind=${kind.value}`}>Добавить работу</a>
      </div>
      <div class="adm-tabs" role="group" aria-label="Вид работ">
        {kinds.map((k) => (
          <button type="button" key={k.value} aria-pressed={kind.value === k.value} onClick$={() => { kind.value = k.value; }}>
            {k.label} <span>{data.works.filter((w) => w.kind === k.value).length}</span>
          </button>
        ))}
      </div>
      <p class="adm-status" role="status">{message.value || (data.loaded ? '' : 'Загрузка…')}</p>
      {data.loaded && !shown.length && <p class="adm-empty">Здесь пока пусто. Добавьте первую работу.</p>}
      <ol class="adm-list">
        {shown.map((w, i) => (
          <li
            key={w.id} draggable preventdefault:dragover preventdefault:drop
            onDragStart$={() => { dragged.value = i; }}
            onDrop$={async () => { if (dragged.value >= 0 && dragged.value !== i) await reorder(dragged.value, i); dragged.value = -1; }}
          >
            <a href={`/admin/works/${w.id}/`}>
              <Thumb media={w.cover_id ? data.media[w.cover_id] : undefined} />
              <span><strong>{w.title.ru}</strong><small>/projects/{w.slug}</small></span>
            </a>
            {w.status === 'draft' && <span class="adm-badge">Черновик</span>}
            <button type="button" class="adm-icon" aria-label={`Выше: ${w.title.ru}`} disabled={i === 0} onClick$={() => reorder(i, i - 1)}>↑</button>
            <button type="button" class="adm-icon" aria-label={`Ниже: ${w.title.ru}`} disabled={i === shown.length - 1} onClick$={() => reorder(i, i + 1)}>↓</button>
          </li>
        ))}
      </ol>
    </main>
  );
});
