import { $, component$, useSignal, useVisibleTask$, type QRL } from '@builder.io/qwik';
import { locales } from '~/lib/i18n';
import { errorText } from '~/lib/admin/client';
import { imageUrl } from '~/lib/supabase';
import { localeNames, type I18n, type Media } from '~/lib/admin/content';
import { uploadMedia } from '~/lib/admin/upload';

/** One text in three languages, side by side. `value` is part of the form store and is edited in place. */
export const TextField = component$<{ label: string; value: I18n; rows?: number; hint?: string; required?: boolean }>(
  ({ label, value, rows, hint, required }) => (
    <fieldset class="adm-i18n">
      <legend>{label}{required && ' *'}</legend>
      {hint && <p class="adm-hint">{hint}</p>}
      <div class="adm-langs">
        {locales.map((l) => (
          <label key={l}>
            <span>{localeNames[l]}</span>
            {rows ? (
              <textarea rows={rows} lang={l} value={value[l]} onInput$={(_, el) => (value[l] = el.value)} />
            ) : (
              <input lang={l} value={value[l]} onInput$={(_, el) => (value[l] = el.value)} />
            )}
          </label>
        ))}
      </div>
    </fieldset>
  ),
);

export const Thumb = component$<{ media?: Media }>(({ media }) =>
  media ? (
    <img src={imageUrl(media.path, 800)} width={media.width ?? 400} height={media.height ?? 300} alt="" loading="lazy" decoding="async" />
  ) : (
    <span class="adm-noimage">Нет картинки</span>
  ),
);

/** Upload new images or take ones that are already in the library. */
export const MediaPicker = component$<{ media: Media[]; multiple?: boolean; label: string; onPick$: QRL<(items: Media[]) => void> }>(
  ({ media, multiple, label, onPick$ }) => {
    const dialog = useSignal<HTMLDialogElement>();
    const opened = useSignal(false);
    const busy = useSignal('');
    const error = useSignal('');

    const upload = $(async (_: Event, input: HTMLInputElement) => {
      const files = Array.from(input.files ?? []);
      input.value = '';
      error.value = '';
      const done: Media[] = [];
      try {
        for (const [i, file] of files.entries()) {
          busy.value = `Загружаю ${i + 1} из ${files.length}…`;
          const item = await uploadMedia(file);
          if (!media.some((m) => m.id === item.id)) media.unshift(item);
          done.push(item);
        }
      } catch (e: any) {
        error.value = e?.code || !(e instanceof Error) || /fetch/i.test(e.message) ? errorText(e) : e.message;
      }
      busy.value = '';
      if (done.length) await onPick$(done);
      if (!error.value) dialog.value?.close();
    });

    return (
      <>
        <button type="button" class="adm-btn" onClick$={() => { opened.value = true; error.value = ''; dialog.value?.showModal(); }}>
          {label}
        </button>
        <dialog ref={dialog} class="adm-dialog" aria-label="Выбор картинки">
          <div class="adm-dialog__head">
            <h2>Картинки</h2>
            <label class={['adm-btn', 'adm-btn--main', busy.value && 'is-busy']}>
              {busy.value || 'Загрузить с компьютера'}
              <input class="adm-file" type="file" accept="image/*,video/mp4" multiple={multiple} disabled={!!busy.value} onChange$={upload} />
            </label>
            <button type="button" class="adm-btn" onClick$={() => dialog.value?.close()}>Закрыть</button>
          </div>
          {error.value && <p class="adm-error" role="alert">{error.value}</p>}
          <p class="adm-hint">Или выберите из уже загруженных:</p>
          <div class="adm-library">
            {opened.value && media.map((m, i) => (
              <button
                type="button" key={m.id} aria-label={`Картинка ${i + 1}`}
                onClick$={async () => { await onPick$([m]); dialog.value?.close(); }}
              >
                <Thumb media={m} />
              </button>
            ))}
          </div>
        </dialog>
      </>
    );
  },
);

/** A single image stored as an id in the form. */
export const ImageField = component$<{ label: string; form: any; name: string; media: Media[] }>(({ label, form, name, media }) => (
  <div class="adm-image">
    <strong>{label}</strong>
    <Thumb media={media.find((m) => m.id === form[name])} />
    <div class="adm-row">
      <MediaPicker media={media} label={form[name] ? 'Заменить' : 'Выбрать'} onPick$={(items) => { form[name] = items[0].id; }} />
      {form[name] && <button type="button" class="adm-btn" onClick$={() => { form[name] = null; }}>Убрать</button>}
    </div>
  </div>
));

/** Sticky bar with the state of the record and the save buttons. */
export const SaveBar = component$<{
  status: 'draft' | 'published'; isNew: boolean; busy: boolean; error: string; notice: string;
  onSave$: QRL<(status: 'draft' | 'published') => void>; onDelete$: QRL<() => void>;
}>(({ status, isNew, busy, error, notice, onSave$, onDelete$ }) => (
  <div class="adm-save">
    <div aria-live="polite">
      {error ? <p class="adm-error">{error}</p> : <p>{notice || (isNew ? 'Новая запись' : status === 'published' ? 'Опубликовано' : 'Черновик')}</p>}
    </div>
    {!isNew && <button type="button" class="adm-btn adm-btn--danger" disabled={busy} onClick$={onDelete$}>Удалить</button>}
    <button type="button" class="adm-btn" disabled={busy} onClick$={() => onSave$('draft')}>
      {status === 'published' ? 'Снять с публикации' : 'Сохранить черновик'}
    </button>
    <button type="button" class="adm-btn adm-btn--main" disabled={busy} onClick$={() => onSave$('published')}>
      {busy ? 'Сохраняю…' : status === 'published' ? 'Сохранить' : 'Опубликовать'}
    </button>
  </div>
));

/** Asks before leaving when the form differs from what was last saved. */
export function useUnsavedWarning(form: object, saved: { json: string }) {
  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(({ cleanup }) => {
    const warn = (event: BeforeUnloadEvent) => {
      if (saved.json && JSON.stringify(form) !== saved.json) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    cleanup(() => window.removeEventListener('beforeunload', warn));
  }, { strategy: 'document-ready' });
}
