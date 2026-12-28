// Adds the graphic design works from the former portfolio site (Sanity project 4yokwa9c) as drafts.
// Existing rows and files are never overwritten, so it is safe to run again.
// node --env-file=supabase/.env supabase/import/design.mjs <backup folder with documents.json and files/> <folder with converted videos>
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const sharp = createRequire(new URL('../../qwik-app/', import.meta.url))('sharp');
const [backup, videos] = process.argv.slice(2);
const url = process.env.SUPABASE_URL.trim().replace(/\/(rest\/v1\/?)?$/, '');
const key = process.env.SUPABASE_SECRET_KEY.trim();
const call = async (path, options = {}) => {
  const res = await fetch(url + path, { ...options, headers: { apikey: key, authorization: `Bearer ${key}`, ...options.headers } });
  if (!res.ok) throw new Error(`${options.method ?? 'GET'} ${path.split('?')[0]}: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res;
};
const json = (path, method, body, prefer) => call(path, { method, headers: { 'content-type': 'application/json', ...(prefer && { prefer }) }, body: JSON.stringify(body) });
const uuid = (name) => {
  const h = createHash('sha1').update(`godevca-design:${name}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const t = (ru, ro, en) => ({ ru, ro, en });

const documents = JSON.parse(readFileSync(join(backup, 'documents.json'), 'utf8')).result;
const asset = (start) => documents.find((d) => /Asset$/.test(d._type) && d.assetId.startsWith(start));

const GRAPHIC = { id: uuid('tag:graphic'), title: t('графический дизайн', 'design grafic', 'graphic design') };
const ADS = { id: uuid('tag:ads'), title: t('реклама', 'publicitate', 'ads') };
const MOTION = { id: uuid('tag:3d'), title: t('3D и анимация', '3D și animație', '3D & motion') };

const short = t(
  'Проект выполнен для агентства в рамках краткосрочного сотрудничества.',
  'Proiect realizat pentru agenție în cadrul unei colaborări pe termen scurt.',
  'Made for the agency as part of a short-term collaboration.',
);
const long = t(
  'Проект выполнен для агентства в рамках долгосрочного сотрудничества.',
  'Proiect realizat pentru agenție în cadrul unei colaborări pe termen lung.',
  'Made for the agency as part of a long-term collaboration.',
);
const mornin = { name: 'Mornin’ Digital', logo: '203ef73b', note: short };
const growup = { name: 'GrowUp Agency', logo: 'd2d57d27', note: long };

// media: [image] or [video, its poster]; the texts are the owner's, with typos fixed and translations added.
const works = [
  {
    slug: 'dream-valley-golf-club-3d-teaser', year: 2025, agency: mornin, tags: [MOTION], cover: '0f0281f8',
    title: t('Dream Valley Golf Club — 3D Opening Teaser', 'Dream Valley Golf Club — 3D Opening Teaser', 'Dream Valley Golf Club — 3D Opening Teaser'),
    excerpt: t('Кинематографичная 3D-сцена для анонса открытия гольф-клуба.', 'Scenă 3D cinematografică pentru anunțul deschiderii unui club de golf.', 'A cinematic 3D scene announcing the opening of a golf club.'),
    intro: t(
      'Кинематографичная 3D-сцена для анонса открытия гольф-клуба. Реалистичная трава, физика движения мяча и зацикленная композиция создают ощущение живого пространства и премиального бренда.',
      'Scenă 3D cinematografică pentru anunțul deschiderii unui club de golf. Iarba realistă, fizica mișcării mingii și compoziția în buclă creează senzația unui spațiu viu și a unui brand premium.',
      'A cinematic 3D scene announcing the opening of a golf club. Realistic grass, ball physics and a looping composition create the feel of a living space and a premium brand.',
    ),
    media: [
      [['8f3a1eef', '0f0281f8'], t('3D-анимация: мяч на траве и надпись Season 2025 Open', 'Animație 3D: minge pe iarbă și textul Season 2025 Open', '3D animation: a golf ball on grass and the words Season 2025 Open')],
      [['ca1fc73f'], t('Каркас 3D-сцены в Blender', 'Structura wireframe a scenei 3D în Blender', 'Wireframe of the 3D scene in Blender')],
    ],
  },
  {
    slug: 'icenter-retail-visual-system', year: 2025, agency: growup, tags: [GRAPHIC, ADS], cover: '1fc02314',
    title: t('iCenter — Retail Visual System', 'iCenter — Retail Visual System', 'iCenter — Retail Visual System'),
    excerpt: t('Рекламные материалы для магазина электроники: баннеры, вывеска и промо-флаер.', 'Materiale publicitare pentru un magazin de electronice: bannere, panou și flyer promoțional.', 'Advertising for an electronics store: banners, a sign and a promo flyer.'),
    intro: t(
      'Проект по разработке рекламных материалов для магазина электроники: баннеры для онлайн-коммуникации, печатная вывеска и промо-флаер. Фокус — на контрастной типографике, акцентных предложениях и визуальной динамике для ритейл-среды.',
      'Materiale publicitare pentru un magazin de electronice: bannere pentru comunicarea online, panou tipărit și flyer promoțional. Accentul este pe tipografie contrastantă, oferte evidențiate și dinamică vizuală pentru retail.',
      'Advertising materials for an electronics store: banners for online communication, a printed sign and a promo flyer. The focus is on high-contrast typography, highlighted offers and visual energy for retail.',
    ),
    media: [
      [['d53032d8'], t('Баннер iCenter с PS5 Slim', 'Banner iCenter cu PS5 Slim', 'iCenter banner with PS5 Slim')],
      [['1fc02314'], t('Баннер iCenter с iPhone 16 Pro', 'Banner iCenter cu iPhone 16 Pro', 'iCenter banner with iPhone 16 Pro')],
      [['2d9f29d1'], t('Подарочный флаер iCenter на 25 лей', 'Flyer cadou iCenter de 25 lei', 'iCenter 25 lei gift flyer')],
      [['2ce53095'], t('Баннер к открытию магазина iCenter', 'Banner pentru deschiderea magazinului iCenter', 'Banner for the iCenter store opening')],
      [['17080950'], t('Баннер iCenter с Samsung Galaxy Z Flip4', 'Banner iCenter cu Samsung Galaxy Z Flip4', 'iCenter banner with Samsung Galaxy Z Flip4')],
      [['d8dc7c25'], t('Реклама iCenter на уличном стенде', 'Reclamă iCenter pe un panou stradal', 'iCenter advert on a street display')],
    ],
  },
  {
    slug: 'yoga-studio-flyers', year: 2025, agency: mornin, tags: [GRAPHIC, MOTION], cover: '0eb53c99',
    title: t('Yoga Studio — Flyer Design & 3D Presentation', 'Yoga Studio — Flyer Design & 3D Presentation', 'Yoga Studio — Flyer Design & 3D Presentation'),
    excerpt: t('Серия флаеров для студии йоги и их презентация в 3D-анимации.', 'Serie de flyere pentru un studio de yoga și prezentarea lor în animație 3D.', 'A flyer series for a yoga studio, presented as a 3D animation.'),
    intro: t(
      'Разработка серии флаеров для студии йоги с несколькими дизайн-концепциями. Финальная подача выполнена в формате 3D-анимации в Blender — презентация макетов в динамике с акцентом на атмосферу, типографику и мягкую визуальную эстетику бренда.',
      'O serie de flyere pentru un studio de yoga, cu mai multe concepte de design. Prezentarea finală este o animație 3D în Blender, care arată machetele în mișcare și pune accent pe atmosferă, tipografie și estetica delicată a brandului.',
      'A series of flyers for a yoga studio with several design concepts. The final presentation is a 3D animation made in Blender that shows the layouts in motion, with a focus on atmosphere, typography and the soft look of the brand.',
    ),
    media: [
      [['0eb53c99'], t('Серия флаеров и ваучеров студии йоги', 'Serie de flyere și vouchere ale studioului de yoga', 'Yoga studio flyers and vouchers')],
      [['2accd1ac', '0c79275a'], t('3D-анимация с макетами флаеров', 'Animație 3D cu machetele flyerelor', '3D animation of the flyer layouts')],
      [['3d781e65'], t('Флаер студии йоги с рисунком руки', 'Flyer al studioului de yoga cu desenul unei mâini', 'Yoga studio flyer with a drawn hand')],
      [['75e78cd5'], t('Подарочные ваучеры студии йоги', 'Vouchere cadou ale studioului de yoga', 'Yoga studio gift vouchers')],
    ],
  },
  {
    slug: 'gamarjoba-event-banners', year: 2025, agency: growup, tags: [ADS], cover: '574f0b07',
    title: t('Gamarjoba — Event Advertising & App Banners', 'Gamarjoba — Event Advertising & App Banners', 'Gamarjoba — Event Advertising & App Banners'),
    excerpt: t('Баннеры для мероприятий грузинского ресторана и мобильного приложения Straus MD.', 'Bannere pentru evenimentele unui restaurant georgian și pentru aplicația Straus MD.', 'Banners for a Georgian restaurant’s events and the Straus MD app.'),
    intro: t(
      'Создание серии баннеров для продвижения мероприятий ресторана: живая грузинская атмосфера, акцент на гастрономии и событиях. Отдельная адаптация визуалов для мобильного приложения Straus MD с учетом форматов и пользовательского интерфейса.',
      'O serie de bannere pentru promovarea evenimentelor restaurantului: atmosferă georgiană vie, accent pe gastronomie și evenimente. Vizualurile au fost adaptate separat pentru aplicația mobilă Straus MD, ținând cont de formate și de interfață.',
      'A series of banners promoting the restaurant’s events: a lively Georgian atmosphere with a focus on food and occasions. The visuals were adapted separately for the Straus MD mobile app to suit its formats and interface.',
    ),
    media: [
      [['ee7abd26'], t('Широкий баннер о бесплатной доставке', 'Banner lat despre livrarea gratuită', 'Wide free delivery banner')],
      [['ed8a5012'], t('Баннер о бесплатной доставке для Straus', 'Banner despre livrarea gratuită pentru Straus', 'Free delivery banner for Straus')],
      [['378afd4a'], t('Вертикальный баннер о доставке на румынском', 'Banner vertical despre livrare, în română', 'Vertical delivery banner in Romanian')],
      [['0779e08c'], t('Баннер с бокалом вина Purcari в подарок', 'Banner cu un pahar de vin Purcari cadou', 'Banner offering a glass of Purcari wine')],
      [['574f0b07'], t('Афиша праздника Tbilisoba', 'Afișul sărbătorii Tbilisoba', 'Tbilisoba celebration poster')],
      [['cf688aaf'], t('Афиша первой годовщины ресторана', 'Afișul primei aniversări a restaurantului', 'Poster for the restaurant’s first anniversary')],
      [['efaad66c'], t('Афиша к 8 Марта', 'Afiș pentru 8 Martie', '8 March poster')],
    ],
  },
  {
    slug: 'your-effect-glia-accelerator', year: 2025, agency: mornin, tags: [MOTION], cover: '32d38f1f',
    title: t('Your Effect — 3D Key Visual for GLIA Accelerator', 'Your Effect — 3D Key Visual for GLIA Accelerator', 'Your Effect — 3D Key Visual for GLIA Accelerator'),
    excerpt: t('Ключевой 3D-визуал и анонс мероприятия GLIA Accelerator.', 'Vizual 3D principal și anunț pentru evenimentul GLIA Accelerator.', 'A 3D key visual and announcement for the GLIA Accelerator event.'),
    intro: t(
      'Разработка ключевого 3D-визуала и дизайна анонса для мероприятия GLIA Accelerator с полностью смоделированной в Blender бабочкой.',
      'Vizual 3D principal și designul anunțului pentru evenimentul GLIA Accelerator, cu un fluture modelat integral în Blender.',
      'A 3D key visual and announcement design for the GLIA Accelerator event, featuring a butterfly modelled entirely in Blender.',
    ),
    media: [
      [['e4e1ed1d', '32d38f1f'], t('3D-анимация с бабочкой и надписью Your Effect', 'Animație 3D cu un fluture și textul Your Effect', '3D animation with a butterfly and the words Your Effect')],
      [['0895aae8'], t('Каркас 3D-модели бабочки', 'Structura wireframe a modelului 3D al fluturelui', 'Wireframe of the 3D butterfly model')],
      [['a09191ff'], t('Рабочий файл с бабочкой в Blender', 'Fișierul de lucru cu fluturele în Blender', 'The butterfly project file in Blender')],
    ],
  },
  {
    slug: 'lash-store-beautyexpo-pavilion', year: 2026, agency: { ...growup, note: t('В команде маркетингового агентства GrowUp Agency.', 'În echipa agenției de marketing GrowUp Agency.', 'As part of the team at the marketing agency GrowUp Agency.') }, tags: [MOTION], cover: 'b9dfaf3c',
    title: t('Lash Store — павильон для BeautyExpo 2026', 'Lash Store — pavilion pentru BeautyExpo 2026', 'Lash Store — BeautyExpo 2026 pavilion'),
    excerpt: t('Дизайн выставочного павильона Lash Store.', 'Designul pavilionului expozițional Lash Store.', 'Design of the Lash Store exhibition pavilion.'),
    intro: t('Разработка дизайна павильона для BeautyExpo 2026.', 'Designul pavilionului pentru BeautyExpo 2026.', 'Pavilion design for BeautyExpo 2026.'),
    media: [
      [['b9dfaf3c'], t('3D-визуализация павильона Lash Store спереди', 'Vizualizare 3D a pavilionului Lash Store din față', '3D render of the Lash Store pavilion, front view')],
      [['26a2d196'], t('3D-визуализация витрины и полок павильона', 'Vizualizare 3D a vitrinei și rafturilor pavilionului', '3D render of the pavilion’s counter and shelves')],
    ],
  },
  {
    slug: 'lash-store-brandbook', year: 2024, agency: growup, tags: [GRAPHIC], cover: '22eb73f1',
    title: t('Lash Store', 'Lash Store', 'Lash Store'),
    excerpt: t('Логотип и брендбук для магазина материалов для мастеров по ресницам.', 'Logo și brandbook pentru un magazin de materiale pentru gene.', 'Logo and brand book for a lash supplies store.'),
    intro: t(
      'Профессиональные материалы для наращивания, ламинирования, микроблейдинга и биозавивки ресниц.',
      'Materiale profesionale pentru extensii, laminare, microblading și permanentul genelor.',
      'Professional supplies for lash extensions, lamination, microblading and lash perming.',
    ),
    task: t(
      'Разработать логотип для Lash Store, который должен отражать, что этот магазин высокого уровня, строгий, элегантный и в то же время нежный и женственный.',
      'Crearea unui logo pentru Lash Store, care să arate că este un magazin de nivel înalt, sobru, elegant și, în același timp, delicat și feminin.',
      'Create a logo for Lash Store showing that it is a high-end shop: strict and elegant, yet gentle and feminine.',
    ),
    media: [
      [['22eb73f1'], t('Обложка брендбука Lash Store', 'Coperta brandbookului Lash Store', 'Lash Store brand book cover')],
      [['1ec33b29'], t('Пакет и коробка с логотипом Lash Store', 'Pungă și cutie cu logoul Lash Store', 'Bag and box with the Lash Store logo')],
      [['8c4f7e0a'], t('Фирменная упаковка с открыткой', 'Ambalaj de brand cu felicitare', 'Branded packaging with a card')],
      [['469b3d2d'], t('Световая вывеска Lash Store', 'Firma luminoasă Lash Store', 'Illuminated Lash Store sign')],
      [['279a59d8'], t('Фирменный паттерн', 'Pattern de brand', 'Brand pattern')],
      [['bf560b4d'], t('Дисконтные карты Lash Store', 'Carduri de reducere Lash Store', 'Lash Store discount cards')],
      [['fab840bf'], t('Фирменные цвета', 'Culorile brandului', 'Brand colours')],
      [['bea12488'], t('Построение логотипа', 'Construcția logoului', 'Logo construction')],
      [['1ff0d9f3'], t('Оформление социальных сетей', 'Design pentru rețele sociale', 'Social media design')],
    ],
  },
  {
    slug: 'equilibrium-brandbook', year: 2024, agency: growup, tags: [GRAPHIC], cover: '2e770450',
    title: t('Equilibrium', 'Equilibrium', 'Equilibrium'),
    excerpt: t('Логотип и брендбук медицинского центра Equilibrium.', 'Logo și brandbook pentru centrul medical Equilibrium.', 'Logo and brand book for the Equilibrium medical center.'),
    intro: t(
      'Книга-путеводитель бренда, или брендбук, — официальный документ компании, в котором описывается концепция бренда, атрибуты бренда, целевая аудитория, позиционирование компании и другие данные.',
      'Ghidul de brand, sau brandbookul, este documentul oficial al companiei care descrie conceptul și atributele brandului, publicul-țintă, poziționarea companiei și alte date.',
      'A brand book is a company’s official document describing the brand concept and attributes, the target audience, the company’s positioning and other details.',
    ),
    media: [
      [['2e770450'], t('Разворот брендбука Equilibrium', 'Pagini din brandbookul Equilibrium', 'Equilibrium brand book spread')],
      [['474e7852'], t('Визитки Equilibrium', 'Cărți de vizită Equilibrium', 'Equilibrium business cards')],
      [['b759aebf'], t('Ролл-ап Equilibrium', 'Roll-up Equilibrium', 'Equilibrium roll-up banner')],
      [['726011e8'], t('Рекламный флаер со скидкой 30%', 'Flyer publicitar cu reducere de 30%', 'Promo flyer with a 30% discount')],
      [['69602b24'], t('Буклет Equilibrium', 'Pliant Equilibrium', 'Equilibrium brochure')],
      [['21e1dae1'], t('Смысл элементов логотипа', 'Semnificația elementelor logoului', 'Meaning of the logo elements')],
      [['7a9c5f60'], t('Фирменный паттерн', 'Pattern de brand', 'Brand pattern')],
      [['975c94d7'], t('Деловая документация в фирменном стиле', 'Documente de afaceri în stilul brandului', 'Branded business stationery')],
    ],
  },
];

// Files: the originals plus light copies; a video uses its poster for the copies.
const wanted = new Map();
for (const w of works) {
  for (const [ids] of w.media) wanted.set(ids[0], ids[1]);
  wanted.set(w.agency.logo, undefined);
}
const media = new Map();
const store = async (path, body, type) => {
  const res = await fetch(`${url}/storage/v1/object/media/${path}`, {
    method: 'POST', headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': type, 'cache-control': 'max-age=31536000' }, body,
  });
  if (!res.ok) {
    const text = await res.text();
    if (!/exists|Duplicate/i.test(text)) throw new Error(`${path}: ${res.status} ${text.slice(0, 200)}`);
  }
};
const known = new Map((await (await call('/rest/v1/media?select=*')).json()).map((m) => [m.path, m]));
const queue = [...wanted];
let bytes = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let next; (next = queue.pop());) {
    const [id, poster] = next;
    const a = asset(id);
    if (!a) throw new Error(`No asset ${id}`);
    const stillAsset = poster ? asset(poster) : a;
    const still = sharp(readFileSync(join(backup, 'files', `${stillAsset.sha1hash}.${stillAsset.extension}`)));
    const size = await still.metadata();
    // The originals stay in the backup; the site keeps at most 2400 px, like uploads in the admin.
    const main = poster
      ? readFileSync(join(videos, `${a.sha1hash}-720.mp4`))
      : await still.clone().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
    const sha1 = createHash('sha1').update(main).digest('hex');
    const mime = poster ? 'video/mp4' : 'image/webp';
    const path = `${sha1}.${mime.split('/')[1]}`;
    const width = poster ? 720 : Math.min(2400, size.width);
    const height = poster ? 1280 : Math.round((size.height * width) / size.width);
    bytes += main.length;
    if (!known.has(path)) {
      await store(path, main, mime);
      for (const w of [800, 1600, 2400]) await store(`w${w}/${sha1}.webp`, await still.clone().resize({ width: w, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer(), 'image/webp');
      await store(`og/${sha1}.jpg`, await still.clone().resize(1200, 630, { fit: 'cover' }).flatten({ background: '#fff' }).jpeg({ quality: 84 }).toBuffer(), 'image/jpeg');
    }
    media.set(id, known.get(path) ?? { id: uuid(`media:${id}`), path, mime, width, height, size: main.length, sha1 });
  }
}));

const covers = (w) => media.get(w.media.find(([ids]) => ids[0] === w.cover || ids[1] === w.cover)[0][0]).id;
const workId = (w) => uuid(`work:${w.slug}`);
const last = (await (await call('/rest/v1/works?select=position&order=position.desc&limit=1')).json())[0]?.position ?? -1;
const rows = {
  media: [...media.values()].map(({ id, path, mime, width, height, size, sha1 }) => ({ id, path, mime, width, height, size, sha1 })),
  tags: [GRAPHIC, ADS, MOTION].map((tag, i) => ({ ...tag, position: 100 + i })),
  works: works.map((w, i) => ({
    id: workId(w), kind: 'graphic', slug: w.slug, status: 'draft', position: last + 1 + i,
    title: w.title, excerpt: w.excerpt, intro: w.intro, task: w.task ?? null, cover_id: covers(w),
    show_agency: true, agency_name: t(w.agency.name, w.agency.name, w.agency.name), agency_note: w.agency.note, agency_logo_id: media.get(w.agency.logo).id,
    published_at: `${w.year}-02-01T12:00:00Z`,
  })),
  work_images: works.flatMap((w) => w.media.map(([ids, alt], i) => ({ id: uuid(`${w.slug}:${ids[0]}`), work_id: workId(w), media_id: media.get(ids[0]).id, position: i, alt }))),
  work_tags: works.flatMap((w) => w.tags.map((tag, i) => ({ work_id: workId(w), tag_id: tag.id, position: i }))),
  work_related: works.flatMap((w, i) => [1, 2].map((n) => ({ work_id: workId(w), related_id: workId(works[(i + n) % works.length]), position: n - 1 }))),
};
const conflict = { work_tags: 'work_id,tag_id', work_related: 'work_id,related_id' };
for (const [table, list] of Object.entries(rows)) {
  await json(`/rest/v1/${table}?on_conflict=${conflict[table] ?? 'id'}`, 'POST', list, 'resolution=ignore-duplicates,return=minimal');
}

const ids = `in.(${works.map(workId).join(',')})`;
const count = async (table, column) => (await (await call(`/rest/v1/${table}?select=${column}&${column}=${ids}`)).json()).length;
console.log('works', await count('works', 'id'), 'of', works.length);
for (const table of ['work_images', 'work_tags', 'work_related']) console.log(table, await count(table, 'work_id'), 'of', rows[table].length);
const missing = await Promise.all(rows.media.flatMap((m) => {
  const stem = m.path.replace(/\.[^.]+$/, '');
  return [m.path, ...[800, 1600, 2400].map((w) => `w${w}/${stem}.webp`), `og/${stem}.jpg`].map(async (p) => (await fetch(`${url}/storage/v1/object/public/media/${p}`, { method: 'HEAD' })).ok);
}));
console.log('files', missing.length, 'missing', missing.filter((ok) => !ok).length, 'MB of main files', (bytes / 1e6).toFixed(1));
