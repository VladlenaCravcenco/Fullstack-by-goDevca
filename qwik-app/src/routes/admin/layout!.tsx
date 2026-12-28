import { $, component$, Slot, useContextProvider, useSignal, useStore, useVisibleTask$ } from '@builder.io/qwik';
import { useLocation, type DocumentHead, type RequestHandler } from '@builder.io/qwik-city';
import { AdminContext, type AdminState } from '~/components/admin/context';
import { db, errorText } from '~/lib/admin/client';
import '~/components/admin/admin.css';

// "layout!" keeps the public header, footer and third-party scripts out of the admin.
export const onRequest: RequestHandler = ({ headers }) => {
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Cache-Control', 'no-store');
};

export const head: DocumentHead = {
  title: 'Админка | godevca',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
};

export default component$(() => {
  const path = useLocation().url.pathname;
  const admin = useStore<AdminState>({ access: 'checking', email: '' });
  const error = useSignal('');
  const busy = useSignal(false);
  useContextProvider(AdminContext, admin);

  const check = $(async () => {
    const { data } = await db().auth.getSession();
    if (!data.session) { admin.access = 'signed-out'; return; }
    admin.email = data.session.user.email ?? '';
    const own = await db().from('admins').select('user_id').eq('user_id', data.session.user.id);
    if (own.error) { error.value = errorText(own.error); admin.access = 'failed'; return; }
    admin.access = own.data.length ? 'ready' : 'forbidden';
  });

  // eslint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(({ cleanup }) => {
    void check();
    const { data } = db().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') admin.access = 'signed-out';
    });
    cleanup(() => data.subscription.unsubscribe());
  }, { strategy: 'document-ready' });

  const signIn = $(async (_: Event, form: HTMLFormElement) => {
    busy.value = true;
    error.value = '';
    const fields = new FormData(form);
    const result = await db().auth.signInWithPassword({
      email: String(fields.get('email')), password: String(fields.get('password')),
    });
    if (result.error) error.value = errorText(result.error);
    else { form.reset(); await check(); }
    busy.value = false;
  });
  const signOut = $(async () => {
    await db().auth.signOut({ scope: 'local' });
    window.location.href = '/admin/';
  });

  return (
    <div class="adm">
      {admin.access === 'ready' && (
        <header class="adm-top">
          <a class="adm-brand" href="/admin/">godevca</a>
          <nav class="adm-nav" aria-label="Разделы">
            <a href="/admin/" aria-current={path.startsWith('/admin/posts') ? undefined : 'page'}>Работы</a>
            <a href="/admin/posts/" aria-current={path.startsWith('/admin/posts') ? 'page' : undefined}>Блог</a>
          </nav>
          <a class="adm-link" href="/" target="_blank" rel="noreferrer">Открыть сайт</a>
          <button type="button" class="adm-link" onClick$={signOut}>Выйти</button>
        </header>
      )}

      {admin.access === 'checking' && <p class="adm-wait" role="status">Загрузка…</p>}

      {admin.access === 'signed-out' && (
        <main class="adm-login">
          <h1>Вход в админку</h1>
          <form method="post" preventdefault:submit onSubmit$={signIn}>
            <label class="adm-field">Почта<input name="email" type="email" autoComplete="username" required /></label>
            <label class="adm-field">Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
            {error.value && <p class="adm-error" role="alert">{error.value}</p>}
            <button class="adm-btn adm-btn--main" disabled={busy.value}>{busy.value ? 'Вхожу…' : 'Войти'}</button>
          </form>
        </main>
      )}

      {(admin.access === 'forbidden' || admin.access === 'failed') && (
        <main class="adm-login">
          <h1>{admin.access === 'failed' ? 'Не получилось проверить доступ' : 'Нет доступа'}</h1>
          <p>{admin.access === 'failed' ? error.value : `Аккаунт ${admin.email} не добавлен в администраторы.`}</p>
          <button type="button" class="adm-btn" onClick$={() => window.location.reload()}>Проверить ещё раз</button>
          <button type="button" class="adm-btn" onClick$={signOut}>Выйти</button>
        </main>
      )}

      <div hidden={admin.access !== 'ready'}><Slot /></div>
    </div>
  );
});
