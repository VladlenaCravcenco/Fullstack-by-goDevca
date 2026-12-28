import { locales, type Locale } from '../i18n';

export type I18n = Record<Locale, string>;
export type Status = 'draft' | 'published';
export type Kind = 'web' | 'graphic';
export type Media = { id: string; path: string; width: number | null; height: number | null };
export type Tag = { id: string; title: Partial<I18n> };
export type Block = { type: 'p' | 'h2' | 'h3' | 'quote' | 'bullet' | 'number'; text: string };

export const localeNames: Record<Locale, string> = { ru: 'Русский', ro: 'Română', en: 'English' };

export const toI18n = (value?: Partial<I18n> | null): I18n => ({ ru: '', ro: '', en: '', ...value });

/** Empty languages are left out; a field with no text at all becomes null. */
export function fromI18n(value: I18n): Partial<I18n> | null {
  const filled = locales.filter((l) => value[l].trim()).map((l) => [l, value[l].trim()]);
  return filled.length ? Object.fromEntries(filled) : null;
}

const letters: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};
export const slugify = (text: string) =>
  text.toLowerCase().replace(/[а-яё]/g, (c) => letters[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');

const marks: Record<Exclude<Block['type'], 'p'>, string> = {
  h3: '### ', h2: '## ', quote: '> ', bullet: '- ', number: '1. ',
};

/** Article text as it is typed: a blank line separates blocks, a mark at the start sets the type. */
export const blocksToText = (blocks: Block[] = []) =>
  blocks.map((b, i) => {
    const isList = b.type === 'bullet' || b.type === 'number';
    const gap = i === 0 ? '' : isList && blocks[i - 1].type === b.type ? '\n' : '\n\n';
    return gap + (b.type === 'p' ? '' : marks[b.type]) + b.text;
  }).join('');

export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = false;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) { open = false; continue; }
    const match = /^(###|##|>|[-•]|\d+[.)])\s+(.*)$/.exec(line);
    if (match) {
      const mark = match[1];
      const type = mark === '###' ? 'h3' : mark === '##' ? 'h2' : mark === '>' ? 'quote' : /\d/.test(mark) ? 'number' : 'bullet';
      blocks.push({ type, text: match[2] });
      open = type !== 'h2' && type !== 'h3';
    } else if (open) blocks[blocks.length - 1].text += `\n${line}`;
    else { blocks.push({ type: 'p', text: line }); open = true; }
  }
  return blocks;
}

export const move = <T>(list: T[], from: number, to: number) => {
  if (to < 0 || to >= list.length || from === to) return;
  list.splice(to, 0, ...list.splice(from, 1));
};

/** Dates are edited in the admin's own time zone. */
export const toDateInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
/** `stored` is returned as is when the field was not touched, so its seconds are kept. */
export const fromDateInput = (value: string, stored: string | null) =>
  value === toDateInput(stored) ? stored : value ? new Date(value).toISOString() : null;
