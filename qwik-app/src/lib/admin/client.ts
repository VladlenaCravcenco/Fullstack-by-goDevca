import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseKey, supabaseUrl } from '../supabase';

let client: SupabaseClient | undefined;
/** Browser only: the session of the signed-in admin lives in this browser. */
export const db = () => (client ??= createClient(supabaseUrl, supabaseKey));

export function errorText(error: any): string {
  const code = String(error?.code ?? error?.status ?? '');
  if (code === '23505') return 'Такой адрес страницы уже занят. Измените поле «Адрес».';
  if (code === '23514') return 'Одно из полей заполнено неверно. Проверьте адрес страницы и ссылку на сайт.';
  if (code === 'PT409') return 'Запись изменили в другой вкладке. Скопируйте свои правки и обновите страницу.';
  if (code === '42501') return 'Нет прав на изменение. Войдите заново.';
  if (code === 'invalid_credentials') return 'Неверная почта или пароль.';
  if (/fetch/i.test(error?.message ?? '')) return 'Нет связи с базой. Проверьте интернет и попробуйте ещё раз.';
  return `Не получилось: ${error?.message ?? 'неизвестная ошибка'}`;
}
