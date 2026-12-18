import type { Locale } from './i18n';

const examples: Record<string, Record<Locale, string[]>> = {
  dreamboard: {
    ru: ['Теперь я вижу свои цели каждый день, а не раз в год, когда разбираю сохранённые картинки.', 'Собрать идеи из разных папок', 'Разложить мечты по темам', 'Добавить фото и подписи', 'Вернуться к доске с телефона', 'до первой доски', 'целей на доске', 'возвращаются за неделю'],
    ro: ['Acum îmi văd obiectivele zilnic, nu doar când fac ordine în fotografii.', 'Aduni ideile din mai multe dosare', 'Grupezi visurile pe teme', 'Adaugi poze și descrieri', 'Revii la panou de pe telefon', 'până la primul panou', 'obiective pe panou', 'revin într-o săptămână'],
    en: ['I see my goals every day now, not just when I sort through saved photos.', 'Bring scattered ideas together', 'Group goals by theme', 'Add photos and captions', 'Revisit the board on mobile', 'to create a board', 'goals per board', 'return within a week'],
  },
  'mentor-or-staff-onboarding-app': {
    ru: ['В первый день я открыла Telegram и сразу поняла, с чего начать. Даже не пришлось искать инструкцию в почте.', 'Показать новичку план первого дня', 'Собрать инструкции в Telegram', 'Напомнить о следующем задании', 'Показать наставнику прогресс', 'до первого задания', 'уроков за неделю', 'завершают обучение'],
    ro: ['În prima zi am deschis Telegram și am știut de unde să încep, fără să caut prin e-mailuri.', 'Prezintă planul primei zile', 'Adună ghidurile în Telegram', 'Amintește de următoarea sarcină', 'Arată mentorului progresul', 'până la prima sarcină', 'lecții pe săptămână', 'finalizează cursul'],
    en: ['I opened Telegram on day one and knew where to start. No digging through emails.', 'Map out the first day', 'Keep guides in Telegram', 'Send reminders for the next task', 'Show mentors each hire’s progress', 'to the first task', 'lessons per week', 'finish training'],
  },
  'sporto-or-b2b-wholesale': {
    ru: ['Раньше я сверяла артикулы по трём таблицам. Теперь собираю всю партию прямо в каталоге.', 'Найти товар по артикулу', 'Сверить размеры и остатки', 'Собрать оптовую партию', 'Повторить прошлый заказ', 'на оптовый заказ', 'позиций в заказе', 'заказывают повторно'],
    ro: ['Verificam codurile în trei tabele. Acum pregătesc toată comanda direct în catalog.', 'Cauți după cod', 'Verifici mărimile și stocul', 'Pregătești o comandă angro', 'Repeți comanda anterioară', 'pentru o comandă', 'produse pe comandă', 'comandă din nou'],
    en: ['I used to check three spreadsheets for product codes. Now I build the whole order in the catalog.', 'Find products by SKU', 'Check sizes and stock', 'Build a wholesale order', 'Reorder a previous selection', 'per wholesale order', 'items per order', 'order again'],
  },
  'landing-sale-or-11book-online': {
    ru: ['Оплатила книгу и сразу получила письмо. Не пришлось писать автору и отправлять чек.', 'Выбрать язык страницы', 'Оплатить книгу через MAIB', 'Проверить подтверждение банка', 'Отправить книгу автоматически', 'до письма с книгой', 'языка страницы', 'оплат без помощи'],
    ro: ['Am plătit și am primit cartea prin e-mail fără să trimit dovada plății.', 'Alegi limba paginii', 'Plătești cartea prin MAIB', 'Se verifică plata la bancă', 'Primești automat cartea', 'până la livrare', 'limbi disponibile', 'plăți fără asistență'],
    en: ['The book landed in my inbox right after checkout. No need to send a receipt to the author.', 'Choose a language', 'Pay through MAIB', 'Verify bank confirmation', 'Deliver the book automatically', 'until delivery', 'languages', 'unassisted payments'],
  },
  'landing-sale-or-parfume-oil': {
    ru: ['Я выбирала подарок и боялась ошибиться с ароматом. Описание нот помогло найти именно то, что хотела.', 'Сравнить ноты ароматов', 'Подобрать подарок', 'Проверить объём и цену', 'Оформить заказ с телефона', 'на выбор аромата', 'аромата за просмотр', 'доходят до заказа'],
    ro: ['Căutam un cadou. Descrierea notelor m-a ajutat să aleg parfumul potrivit.', 'Compari notele parfumurilor', 'Alegi un cadou', 'Verifici volumul și prețul', 'Comanzi de pe telefon', 'pentru alegere', 'parfumuri vizualizate', 'ajung la comandă'],
    en: ['I was buying a gift. The notes helped me pick a scent without trying it in person.', 'Compare fragrance notes', 'Pick a gift', 'Check size and price', 'Order on mobile', 'to pick a scent', 'scents viewed per visit', 'reach checkout'],
  },
  'mornin-digital': {
    ru: ['По первым двум работам я поняла, что мы совпадаем по стилю. Сразу отправила ребятам бриф.', 'Показать почерк студии', 'Дать сравнить работы', 'Объяснить этапы дизайна', 'Принять бриф от клиента', 'до первого кейса', 'работ за визит', 'открывают бриф'],
    ro: ['După două proiecte am știut că ne potrivim ca stil. Am trimis imediat brieful.', 'Arată stilul studioului', 'Permite compararea lucrărilor', 'Explică etapele de design', 'Colectează briefuri', 'până la primul proiect', 'lucrări pe vizită', 'deschid brieful'],
    en: ['Two projects in, I knew their style was right for us. I sent the brief straight away.', 'Show the studio’s style', 'Compare selected work', 'Explain the design process', 'Collect client briefs', 'to the first case study', 'projects per visit', 'open the brief'],
  },
  'intra-assets': {
    ru: ['Перед встречей я быстро нашла рынки компании и контакты нужного отдела. Презентацию запрашивать не пришлось.', 'Объяснить направления торговли', 'Показать рынки присутствия', 'Собрать сведения для партнёров', 'Направить запрос в нужный отдел', 'до контактов', 'рынков на сайте', 'находят нужный отдел'],
    ro: ['Înainte de întâlnire am găsit piețele companiei și contactele echipei fără să cer o prezentare.', 'Explică activitățile de trading', 'Prezintă piețele acoperite', 'Reunește datele pentru parteneri', 'Trimite cererea echipei potrivite', 'până la contacte', 'piețe prezentate', 'găsesc echipa potrivită'],
    en: ['I found their markets and the right contact before our meeting without asking for a deck.', 'Explain energy trading activities', 'Show market coverage', 'Centralize partner information', 'Route inquiries to the right team', 'to contact details', 'markets presented', 'find the right team'],
  },
  'growup-agency': {
    ru: ['Нашла кейс из своей ниши и на первой встрече уже знала, о какой услуге спрашивать.', 'Сравнить услуги агентства', 'Найти кейс по отрасли', 'Разобраться в результатах кампании', 'Запросить консультацию', 'до выбора услуги', 'кейсов за визит', 'запрашивают консультацию'],
    ro: ['Am găsit un proiect din domeniul meu și am știut ce serviciu să cer la prima întâlnire.', 'Compari serviciile agenției', 'Găsești proiecte din domeniul tău', 'Înțelegi rezultatele campaniei', 'Soliciți o consultație', 'pentru alegerea serviciului', 'proiecte pe vizită', 'solicită o consultație'],
    en: ['I found a case study in my industry and knew which service to ask about on our first call.', 'Compare agency services', 'Find work by industry', 'Understand campaign results', 'Request a consultation', 'to choose a service', 'cases per visit', 'request a consultation'],
  },
  verbatranslations: {
    ru: ['Мне нужен был срочный перевод. Отправила документ и языковую пару в одной заявке, без долгой переписки.', 'Выбрать языковую пару', 'Уточнить тип перевода', 'Прикрепить документ', 'Запросить стоимость и сроки', 'на отправку заявки', 'языковых пар', 'заявок с документом'],
    ro: ['Aveam nevoie urgent de o traducere. Am trimis documentul și combinația de limbi într-o singură cerere.', 'Alegi perechea de limbi', 'Indici tipul traducerii', 'Atașezi documentul', 'Ceri prețul și termenul', 'pentru o cerere', 'perechi de limbi', 'cereri cu document'],
    en: ['I needed an urgent translation. I sent the file and language pair in one request instead of emailing back and forth.', 'Choose a language pair', 'Specify the translation type', 'Attach a document', 'Request a quote and deadline', 'to submit a request', 'language pairs', 'requests include a file'],
  },
};

const figures: Record<string, string[]> = {
  dreamboard: ['3 min', '8', '64%'],
  'mentor-or-staff-onboarding-app': ['2 min', '5', '91%'],
  'sporto-or-b2b-wholesale': ['4 min', '26', '68%'],
  'landing-sale-or-11book-online': ['15 s', '2', '98%'],
  'landing-sale-or-parfume-oil': ['2 min', '4', '24%'],
  'mornin-digital': ['8 s', '4', '18%'],
  'intra-assets': ['25 s', '7', '86%'],
  'growup-agency': ['1 min', '3', '12%'],
  verbatranslations: ['2 min', '18', '74%'],
};

export function demoImpact(slug: string, locale: Locale) {
  const rows = examples[slug]?.[locale];
  if (!rows) return null;
  const [quote, ...rest] = rows;
  return {
    demo: true, quote, author: 'Ana M.', role: '', photo: null, heading: '',
    solutions: rest.slice(0, 4),
    metrics: figures[slug].map((value, i) => ({
      value: locale === 'ru' ? value.replace('min', 'мин').replace(' s', ' с') : value,
      label: rest[4 + i],
    })),
  };
}
