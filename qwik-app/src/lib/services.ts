import type { Locale } from './i18n';

type Pair = [title: string, text: string];
export type ServiceText = {
  /** Short name for menus and cards. */
  name: string;
  /** Page heading. */
  title: string;
  seoTitle: string;
  description: string;
  summary: string;
  intro: string;
  fit: string[];
  includes: Pair[];
  steps: Pair[];
  faq: Pair[];
};
export type Service = {
  slug: string;
  /** Slugs of the works shown as examples. */
  works: string[];
  /** "From" prices in euros. While the list is empty the page says that the price follows the brief. */
  prices: { from: number; label: Record<Locale, string> }[];
  text: Record<Locale, ServiceText>;
};

export const services: Service[] = [
  {
    slug: 'website-turnkey',
    works: ['growup-agency', 'verbatranslations', 'intra-assets', 'landing-sale-or-parfume-oil'],
    prices: [
      { from: 400, label: { ru: 'Лендинг', ro: 'Landing page', en: 'Landing page' } },
      { from: 1000, label: { ru: 'Сайт компании', ro: 'Site de companie', en: 'Company website' } },
    ],
    text: {
      ru: {
        name: 'Сайт под ключ',
        title: 'Создание сайтов под ключ в Кишинёве',
        seoTitle: 'Создание сайтов в Кишинёве под ключ | godevca',
        description: 'Создаю сайты под ключ для бизнеса в Кишинёве и по всей Молдове: структура, дизайн в Figma, разработка, админка, базовое SEO и запуск. Без шаблонов.',
        summary: 'Лендинг или сайт компании: от структуры и дизайна до запуска на вашем домене.',
        intro: 'Делаю лендинги и сайты компаний для бизнеса в Кишинёве и по всей Молдове. Весь путь проходите с одним человеком: я собираю структуру, рисую дизайн в Figma, пишу код, подключаю админку и публикую сайт на вашем домене.',
        fit: ['Сайта ещё нет, и нужно начать с нуля', 'Сайт есть, но он устарел или неудобен на телефоне', 'Запускаете рекламу, и нужен лендинг под одно предложение', 'Клиенты говорят на разных языках: русском, румынском, английском'],
        includes: [
          ['Структура и прототип', 'Изучаю ваш бизнес и конкурентов, решаю, какие блоки нужны и в каком порядке.'],
          ['Дизайн в Figma', 'Индивидуальный интерфейс для компьютера и телефона, без готовых шаблонов.'],
          ['Разработка', 'Быстрый адаптивный сайт на Qwik или React.'],
          ['Админка', 'Удобная панель, чтобы вы сами меняли тексты и картинки. Подбираю её под проект.'],
          ['Базовое SEO', 'Мета-теги, заголовки, описания картинок и структура, понятная Google.'],
          ['Запуск', 'Публикую сайт на хостинге, подключаю домен, проверяю и передаю инструкцию.'],
        ],
        steps: [
          ['Бриф', 'Вы рассказываете о бизнесе и цели сайта.'],
          ['Прототип', 'Согласуем структуру, пока без визуала.'],
          ['Дизайн', 'Показываю макеты в Figma.'],
          ['Разработка', 'Собираю сайт, админку и формы.'],
          ['Запуск', 'Проверяем вместе и публикуем.'],
        ],
        faq: [
          ['Сколько времени занимает создание сайта?', 'Лендинг обычно занимает от 7 до 14 дней, сайт с админкой и несколькими языками от 3 недель. Точный срок называю после брифа.'],
          ['Что нужно от меня для начала?', 'Описание бизнеса, примеры сайтов, которые вам нравятся, и черновик текстов, если он уже есть.'],
          ['Можно ли сделать сайт на нескольких языках?', 'Да. Например, этот сайт работает на русском, румынском и английском.'],
          ['Смогу ли я менять сайт без программиста?', 'Да, если в проекте есть админка. Тексты и картинки меняются через простой интерфейс.'],
        ],
      },
      ro: {
        name: 'Site web la cheie',
        title: 'Creare site web la cheie în Chișinău',
        seoTitle: 'Creare site web Chișinău, la cheie | godevca',
        description: 'Creez site-uri web la cheie pentru afaceri din Chișinău și din toată Moldova: structură, design în Figma, dezvoltare, panou de administrare și SEO de bază.',
        summary: 'Landing page sau site de companie: de la structură și design până la lansarea pe domeniul tău.',
        intro: 'Creez landing page-uri și site-uri de companie pentru afaceri din Chișinău și din toată Moldova. Lucrezi cu o singură persoană pe tot parcursul: construiesc structura, fac designul în Figma, scriu codul, conectez panoul de administrare și public site-ul pe domeniul tău.',
        fit: ['Nu ai încă un site și pornești de la zero', 'Ai un site, dar este învechit sau incomod pe telefon', 'Lansezi o campanie și ai nevoie de un landing page pentru o singură ofertă', 'Clienții tăi vorbesc limbi diferite: română, rusă, engleză'],
        includes: [
          ['Structură și prototip', 'Analizez afacerea ta și concurența și stabilesc ce blocuri sunt necesare și în ce ordine.'],
          ['Design în Figma', 'Interfață individuală pentru calculator și telefon, fără șabloane.'],
          ['Dezvoltare', 'Site rapid și adaptiv în Qwik sau React.'],
          ['Panou de administrare', 'Un panou comod, ca să schimbi singur textele și imaginile. Îl aleg în funcție de proiect.'],
          ['SEO de bază', 'Meta taguri, titluri, descrieri de imagini și o structură clară pentru Google.'],
          ['Lansare', 'Public site-ul pe hosting, conectez domeniul, verific totul și îți dau instrucțiuni.'],
        ],
        steps: [
          ['Brief', 'Îmi povestești despre afacere și scopul site-ului.'],
          ['Prototip', 'Stabilim structura, încă fără partea vizuală.'],
          ['Design', 'Îți arăt machetele în Figma.'],
          ['Dezvoltare', 'Construiesc site-ul, panoul și formularele.'],
          ['Lansare', 'Verificăm împreună și publicăm.'],
        ],
        faq: [
          ['Cât durează crearea unui site?', 'Un landing page durează de obicei 7-14 zile, iar un site cu panou de administrare și mai multe limbi, de la 3 săptămâni. Termenul exact îl spun după brief.'],
          ['Ce trebuie să pregătesc pentru start?', 'O descriere a afacerii, exemple de site-uri care îți plac și un draft de texte, dacă există deja.'],
          ['Se poate face un site în mai multe limbi?', 'Da. De exemplu, acest site funcționează în română, rusă și engleză.'],
          ['Voi putea modifica site-ul fără programator?', 'Da, dacă proiectul include un panou de administrare. Textele și imaginile se schimbă printr-o interfață simplă.'],
        ],
      },
      en: {
        name: 'Turnkey website',
        title: 'Website design and development for businesses in Europe',
        seoTitle: 'Website Design & Development in Europe | godevca',
        description: 'Freelance web designer and developer working remotely with businesses across Europe: structure, Figma design, development, admin panel, basic SEO and launch.',
        summary: 'A landing page or company website, from structure and design to launch on your domain.',
        intro: 'I build landing pages and company websites for businesses across Europe and work remotely. You deal with one person from start to finish: I plan the structure, design in Figma, write the code, connect an admin panel and publish the site on your domain.',
        fit: ['You have no website yet and are starting from scratch', 'Your current site is outdated or awkward on a phone', 'You are launching a campaign and need a landing page for one offer', 'Your customers speak different languages'],
        includes: [
          ['Structure and prototype', 'I study your business and competitors and decide which sections you need and in what order.'],
          ['Figma design', 'A custom interface for desktop and mobile, with no ready-made templates.'],
          ['Development', 'A fast, responsive website built with Qwik or React.'],
          ['Admin panel', 'A convenient panel for editing text and images yourself, chosen to suit the project.'],
          ['Basic SEO', 'Meta tags, headings, image descriptions and a structure Google can understand.'],
          ['Launch', 'I publish the site, connect your domain, check everything and hand over instructions.'],
        ],
        steps: [
          ['Brief', 'You tell me about the business and the goal of the site.'],
          ['Prototype', 'We agree on the structure before any visuals.'],
          ['Design', 'I show you the layouts in Figma.'],
          ['Development', 'I build the site, admin panel and forms.'],
          ['Launch', 'We review it together and publish.'],
        ],
        faq: [
          ['How long does a website take?', 'A landing page usually takes 7-14 days, and a multilingual site with an admin panel starts from 3 weeks. I give an exact timeline after the brief.'],
          ['What do you need from me to get started?', 'A description of your business, examples of websites you like and draft texts if you already have them.'],
          ['Can the website be in several languages?', 'Yes. This site, for example, runs in English, Romanian and Russian.'],
          ['Can I update the site without a developer?', 'Yes, if the project includes an admin panel. Text and images are edited through a simple interface.'],
        ],
      },
    },
  },
  {
    slug: 'figma-to-code',
    works: ['sporto-or-b2b-wholesale', 'mornin-digital', 'dreamboard', 'mentor-or-staff-onboarding-app'],
    prices: [
      { from: 200, label: { ru: 'Разработка по макету', ro: 'Dezvoltare după machetă', en: 'Development from a design' } },
    ],
    text: {
      ru: {
        name: 'Разработка по макету',
        title: 'Разработка сайта по готовому дизайну из Figma',
        seoTitle: 'Вёрстка и разработка сайта по макету Figma | godevca',
        description: 'Превращаю готовый макет Figma в быстрый адаптивный сайт на React или Qwik. Для студий, агентств и дизайнеров в Молдове и удалённо.',
        summary: 'Дизайн уже есть? Соберу по нему быстрый и адаптивный сайт на React или Qwik.',
        intro: 'Если дизайн уже готов, я превращаю его в работающий сайт: аккуратно, адаптивно и с вниманием к деталям. Сама работаю в Figma, поэтому вижу в макете не только картинку, но и логику отступов, сеток и состояний.',
        fit: ['У дизайнера готов макет, и нужен разработчик', 'Агентству или студии нужны руки на проект', 'Нужно подключить к сайту админку, формы или Telegram', 'Нужен веб-интерфейс сложнее обычного лендинга'],
        includes: [
          ['Проверка макета', 'Смотрю, каких экранов и состояний не хватает, и задаю вопросы до начала работы.'],
          ['Адаптивная вёрстка', 'Сайт удобен на телефоне, планшете и компьютере.'],
          ['React или Qwik', 'Чистый код, разделённый на компоненты, который можно развивать дальше.'],
          ['Анимация', 'Плавные переходы и эффекты, если они есть в дизайне.'],
          ['Подключения', 'Админка, формы, отправка заявок в Telegram.'],
          ['SEO в коде', 'Мета-теги, заголовки, описания картинок и правильная структура.'],
        ],
        steps: [
          ['Макет', 'Вы присылаете ссылку на Figma и описание задачи.'],
          ['Оценка', 'Изучаю экраны, уточняю детали, называю срок и цену.'],
          ['Разработка', 'Собираю страницы и подключаю нужные сервисы.'],
          ['Проверка', 'Сверяю сайт с макетом на разных экранах.'],
          ['Запуск', 'Публикую сайт и подключаю домен.'],
        ],
        faq: [
          ['В каком виде нужен макет?', 'Лучше всего ссылка на файл Figma. Если каких-то экранов нет, например мобильной версии, обсудим это до начала.'],
          ['На чём вы пишете сайты?', 'На React и Qwik. Выбор зависит от задачи и от того, кто будет развивать проект дальше.'],
          ['Работаете ли вы с агентствами?', 'Да. В портфолио есть проекты, которые я делала для агентств GrowUp и Mornin’ Digital.'],
          ['Можно ли подключить админку к готовому дизайну?', 'Да. Скажите, что вы хотите менять сами, и я подберу подходящую панель.'],
        ],
      },
      ro: {
        name: 'Dezvoltare după machetă',
        title: 'Dezvoltare site după un design gata în Figma',
        seoTitle: 'Dezvoltare site din Figma în React sau Qwik | godevca',
        description: 'Transform macheta ta din Figma într-un site rapid și adaptiv în React sau Qwik. Pentru studiouri, agenții și designeri din Moldova și la distanță.',
        summary: 'Ai deja designul? Construiesc după el un site rapid și adaptiv în React sau Qwik.',
        intro: 'Dacă designul este gata, îl transform într-un site funcțional: îngrijit, adaptiv și cu atenție la detalii. Lucrez și eu în Figma, așa că văd în machetă nu doar imaginea, ci și logica spațiilor, a grilelor și a stărilor.',
        fit: ['Designerul are macheta gata și ai nevoie de dezvoltator', 'Agenția sau studioul are nevoie de ajutor pe un proiect', 'Trebuie conectate la site un panou de administrare, formulare sau Telegram', 'Ai nevoie de o interfață web mai complexă decât un landing page'],
        includes: [
          ['Verificarea machetei', 'Văd ce ecrane și stări lipsesc și pun întrebările înainte de start.'],
          ['Layout adaptiv', 'Site-ul este comod pe telefon, tabletă și calculator.'],
          ['React sau Qwik', 'Cod curat, împărțit în componente, care poate fi dezvoltat mai departe.'],
          ['Animație', 'Tranziții și efecte fluide, dacă fac parte din design.'],
          ['Integrări', 'Panou de administrare, formulare, trimiterea cererilor în Telegram.'],
          ['SEO în cod', 'Meta taguri, titluri, descrieri de imagini și o structură corectă.'],
        ],
        steps: [
          ['Macheta', 'Îmi trimiți linkul Figma și descrierea sarcinii.'],
          ['Estimare', 'Studiez ecranele, clarific detaliile și spun termenul și prețul.'],
          ['Dezvoltare', 'Construiesc paginile și conectez serviciile necesare.'],
          ['Verificare', 'Compar site-ul cu macheta pe ecrane diferite.'],
          ['Lansare', 'Public site-ul și conectez domeniul.'],
        ],
        faq: [
          ['În ce format trebuie să fie macheta?', 'Cel mai bine este un link la fișierul Figma. Dacă lipsesc unele ecrane, de exemplu versiunea mobilă, discutăm înainte de start.'],
          ['Ce tehnologii folosești?', 'React și Qwik. Alegerea depinde de sarcină și de cine va dezvolta proiectul mai departe.'],
          ['Lucrezi cu agenții?', 'Da. În portofoliu sunt proiecte realizate pentru agențiile GrowUp și Mornin’ Digital.'],
          ['Se poate conecta un panou de administrare la un design gata?', 'Da. Spune-mi ce vrei să modifici singur și aleg un panou potrivit.'],
        ],
      },
      en: {
        name: 'Figma to code',
        title: 'Figma to website development in React or Qwik',
        seoTitle: 'Figma to React or Qwik Website Development | godevca',
        description: 'I turn finished Figma designs into fast, responsive websites in React or Qwik. Remote frontend development for studios, agencies and designers in Europe.',
        summary: 'Already have a design? I will turn it into a fast, responsive site in React or Qwik.',
        intro: 'If the design is ready, I turn it into a working website that is tidy, responsive and true to the details. I design in Figma myself, so I read a layout as more than a picture: I see the logic behind its spacing, grids and states.',
        fit: ['A designer has finished the layout and you need a developer', 'Your agency or studio needs an extra pair of hands on a project', 'The site needs an admin panel, forms or Telegram notifications', 'You need a web interface that goes beyond a simple landing page'],
        includes: [
          ['Design check', 'I look for missing screens and states and ask questions before work begins.'],
          ['Responsive layout', 'The site is comfortable to use on phones, tablets and desktops.'],
          ['React or Qwik', 'Clean code split into components that can be developed further.'],
          ['Animation', 'Smooth transitions and effects where the design calls for them.'],
          ['Integrations', 'Admin panel, forms and enquiries sent to Telegram.'],
          ['SEO in the code', 'Meta tags, headings, image descriptions and a correct structure.'],
        ],
        steps: [
          ['Design', 'You send a Figma link and describe the task.'],
          ['Estimate', 'I study the screens, clarify details and give you a timeline and price.'],
          ['Development', 'I build the pages and connect the services you need.'],
          ['Review', 'I compare the site with the design on different screens.'],
          ['Launch', 'I publish the site and connect the domain.'],
        ],
        faq: [
          ['What format should the design be in?', 'A link to the Figma file is best. If some screens are missing, such as the mobile version, we discuss it before starting.'],
          ['Which technologies do you use?', 'React and Qwik. The choice depends on the task and on who will develop the project later.'],
          ['Do you work with agencies?', 'Yes. My portfolio includes projects made for the agencies GrowUp and Mornin’ Digital.'],
          ['Can you add an admin panel to a finished design?', 'Yes. Tell me what you want to edit yourself and I will choose a suitable panel.'],
        ],
      },
    },
  },
  {
    slug: 'logo-and-brand-book',
    works: ['lash-store-brandbook', 'equilibrium-brandbook'],
    prices: [
      { from: 50, label: { ru: 'Логотип', ro: 'Logo', en: 'Logo' } },
      { from: 250, label: { ru: 'Логотип с брендбуком', ro: 'Logo cu brandbook', en: 'Logo with a brand book' } },
    ],
    text: {
      ru: {
        name: 'Логотип и брендбук',
        title: 'Разработка логотипа и брендбука в Кишинёве',
        seoTitle: 'Разработка логотипа и брендбука, Кишинёв | godevca',
        description: 'Разрабатываю логотипы и брендбуки для бизнеса в Кишинёве и Молдове: знак, цвета, паттерн, визитки, упаковка и оформление соцсетей. Смотрите примеры.',
        summary: 'Логотип, цвета, паттерн и правила, чтобы бренд везде выглядел одинаково.',
        intro: 'Создаю логотипы и брендбуки для бизнеса в Кишинёве и по всей Молдове. Сначала разбираюсь, какое впечатление должен производить бренд, и только потом рисую знак. В итоге у вас есть не просто картинка, а понятная система: как использовать логотип, цвета и графику.',
        fit: ['Открываете новый бизнес, и нужен логотип', 'Логотип есть, но всё остальное оформляется как придётся', 'Нужны вывеска, упаковка или визитки в одном стиле', 'Скоро будет сайт, и для него нужна айдентика'],
        includes: [
          ['Идея', 'Определяем характер бренда и то, что должен говорить о нём знак.'],
          ['Логотип', 'Построение знака, начертание названия и смысл элементов.'],
          ['Цвета', 'Фирменная палитра с точными кодами.'],
          ['Паттерн', 'Фирменный узор для упаковки, печати и соцсетей.'],
          ['Носители', 'Визитки, карты, упаковка, вывеска, ролл-ап или буклет, по вашей задаче.'],
          ['Брендбук', 'Документ с правилами: как применять логотип и чего делать нельзя.'],
        ],
        steps: [
          ['Бриф', 'Вы рассказываете о бизнесе, клиентах и конкурентах.'],
          ['Поиск идеи', 'Изучаю рынок и подбираю направление.'],
          ['Логотип', 'Показываю знак и объясняю решения.'],
          ['Стиль', 'Собираю цвета, паттерн и носители.'],
          ['Брендбук', 'Оформляю правила в один документ.'],
        ],
        faq: [
          ['Чем брендбук отличается от логотипа?', 'Логотип это один знак. Брендбук описывает весь стиль: цвета, паттерн, правила использования и примеры на носителях.'],
          ['Можно заказать только логотип?', 'Да. Напишите об этом в брифе, а остальное можно добавить позже.'],
          ['Сколько это занимает?', 'Зависит от количества носителей. Срок называю после брифа.'],
          ['Сделаете сайт в том же стиле?', 'Да, я проектирую и разрабатываю сайты, поэтому стиль переходит на сайт без потерь.'],
        ],
      },
      ro: {
        name: 'Logo și brandbook',
        title: 'Creare logo și brandbook în Chișinău',
        seoTitle: 'Creare logo și brandbook în Chișinău | godevca',
        description: 'Creez logouri și brandbookuri pentru afaceri din Chișinău și Moldova: semn, culori, pattern, cărți de vizită, ambalaje și rețele sociale. Vezi exemple.',
        summary: 'Logo, culori, pattern și reguli, ca brandul să arate la fel peste tot.',
        intro: 'Creez logouri și brandbookuri pentru afaceri din Chișinău și din toată Moldova. Mai întâi înțeleg ce impresie trebuie să lase brandul și abia apoi desenez semnul. La final ai nu doar o imagine, ci un sistem clar: cum se folosesc logoul, culorile și grafica.',
        fit: ['Deschizi o afacere nouă și ai nevoie de logo', 'Ai logo, dar restul materialelor arată fiecare altfel', 'Ai nevoie de firmă, ambalaj sau cărți de vizită în același stil', 'Urmează un site și ai nevoie de identitate vizuală pentru el'],
        includes: [
          ['Ideea', 'Stabilim caracterul brandului și ce trebuie să spună semnul despre el.'],
          ['Logoul', 'Construcția semnului, scrierea numelui și semnificația elementelor.'],
          ['Culorile', 'Paleta brandului, cu coduri exacte.'],
          ['Patternul', 'Model grafic pentru ambalaje, tipar și rețele sociale.'],
          ['Materialele', 'Cărți de vizită, carduri, ambalaj, firmă, roll-up sau pliant, după necesitate.'],
          ['Brandbookul', 'Document cu reguli: cum se folosește logoul și ce nu este permis.'],
        ],
        steps: [
          ['Brief', 'Îmi povestești despre afacere, clienți și concurenți.'],
          ['Căutarea ideii', 'Studiez piața și aleg direcția.'],
          ['Logo', 'Îți arăt semnul și explic deciziile.'],
          ['Stil', 'Adun culorile, patternul și materialele.'],
          ['Brandbook', 'Pun regulile într-un singur document.'],
        ],
        faq: [
          ['Prin ce diferă un brandbook de un logo?', 'Logoul este un singur semn. Brandbookul descrie tot stilul: culori, pattern, reguli de folosire și exemple pe materiale.'],
          ['Pot comanda doar logoul?', 'Da. Scrie acest lucru în brief, iar restul poate fi adăugat mai târziu.'],
          ['Cât durează?', 'Depinde de numărul de materiale. Termenul îl spun după brief.'],
          ['Faci și site-ul în același stil?', 'Da, proiectez și dezvolt site-uri, așa că stilul trece pe site fără pierderi.'],
        ],
      },
      en: {
        name: 'Logo and brand book',
        title: 'Logo and brand book design',
        seoTitle: 'Logo and Brand Book Design, Remote in Europe | godevca',
        description: 'Logo and brand book design for businesses in Europe: mark, colours, pattern, business cards, packaging and social media. See real examples and send a brief.',
        summary: 'A logo, colours, pattern and rules that keep your brand consistent everywhere.',
        intro: 'I design logos and brand books for businesses across Europe and work remotely. First I work out what impression the brand should make, and only then draw the mark. You end up with more than a picture: a clear system for using the logo, colours and graphics.',
        fit: ['You are opening a business and need a logo', 'You have a logo, but everything else looks different each time', 'You need a sign, packaging or business cards in one style', 'A website is coming up and it needs a visual identity'],
        includes: [
          ['Idea', 'We define the character of the brand and what the mark should say about it.'],
          ['Logo', 'Construction of the mark, lettering and the meaning of its elements.'],
          ['Colours', 'A brand palette with exact codes.'],
          ['Pattern', 'A brand pattern for packaging, print and social media.'],
          ['Applications', 'Business cards, packaging, signage, a roll-up banner or a brochure, depending on your needs.'],
          ['Brand book', 'A document with the rules: how to use the logo and what to avoid.'],
        ],
        steps: [
          ['Brief', 'You tell me about the business, customers and competitors.'],
          ['Finding the idea', 'I study the market and choose a direction.'],
          ['Logo', 'I show you the mark and explain the decisions.'],
          ['Style', 'I put together the colours, pattern and applications.'],
          ['Brand book', 'I gather the rules in one document.'],
        ],
        faq: [
          ['How is a brand book different from a logo?', 'A logo is a single mark. A brand book describes the whole style: colours, pattern, usage rules and examples.'],
          ['Can I order only a logo?', 'Yes. Mention it in the brief, and the rest can be added later.'],
          ['How long does it take?', 'It depends on the number of applications. I give a timeline after the brief.'],
          ['Can you build a website in the same style?', 'Yes. I design and develop websites, so the style carries over to the site intact.'],
        ],
      },
    },
  },
  {
    slug: 'ads-and-3d',
    works: ['dream-valley-golf-club-3d-teaser', 'your-effect-glia-accelerator', 'icenter-retail-visual-system', 'gamarjoba-event-banners', 'yoga-studio-flyers', 'lash-store-beautyexpo-pavilion'],
    prices: [
      { from: 15, label: { ru: 'Баннер или флаер', ro: 'Banner sau flyer', en: 'Banner or flyer' } },
      { from: 350, label: { ru: '3D-ролик', ro: 'Clip 3D', en: '3D video' } },
    ],
    text: {
      ru: {
        name: 'Реклама и 3D',
        title: 'Дизайн рекламы и 3D-анимация',
        seoTitle: 'Дизайн рекламы, баннеры и 3D-анимация, Кишинёв | godevca',
        description: 'Дизайн баннеров, афиш и флаеров, 3D-ролики и визуализация стендов для бизнеса и мероприятий в Кишинёве и Молдове. Примеры работ и бриф на сайте.',
        summary: 'Баннеры, афиши, флаеры, 3D-ролики и визуализация выставочных стендов.',
        intro: 'Делаю рекламную графику и 3D для магазинов, ресторанов, студий и мероприятий в Кишинёве и по всей Молдове: от баннера в приложении до ролика, который хочется досмотреть. 3D-сцены собираю в Blender.',
        fit: ['Запускаете акцию или открываете магазин', 'Готовите мероприятие, и нужны афиша и анонс', 'Хотите выделиться в соцсетях 3D-роликом', 'Участвуете в выставке, и нужен дизайн стенда'],
        includes: [
          ['Баннеры', 'Для соцсетей, сайта и приложений, с адаптацией под нужные размеры.'],
          ['Афиши и флаеры', 'Для печати и для экрана, в одной стилистике.'],
          ['Наружная реклама', 'Макеты вывесок и уличных стендов.'],
          ['3D-ролики', 'Короткие анимации для анонсов, в том числе зацикленные.'],
          ['3D-визуалы', 'Ключевой образ кампании, смоделированный под вашу идею.'],
          ['Выставочные стенды', 'Дизайн павильона и его 3D-визуализация.'],
        ],
        steps: [
          ['Задача', 'Что рекламируем, где и для кого.'],
          ['Идея', 'Предлагаю образ и композицию.'],
          ['Производство', 'Рисую макеты или собираю 3D-сцену.'],
          ['Адаптация', 'Готовлю версии под нужные размеры.'],
          ['Передача', 'Отдаю готовые файлы для публикации или печати.'],
        ],
        faq: [
          ['Что нужно, чтобы начать?', 'Текст предложения, логотип, фотографии, если они есть, и список размеров или площадок.'],
          ['Можно сделать серию баннеров?', 'Да. Серию для ресторана Gamarjoba я адаптировала в том числе для приложения Straus MD.'],
          ['Сколько делается 3D-ролик?', 'Зависит от сложности сцены и длины. Срок называю после описания задачи.'],
          ['В чём вы делаете 3D?', 'В Blender. Модели можно сделать с нуля, как бабочку для GLIA Accelerator.'],
        ],
      },
      ro: {
        name: 'Publicitate și 3D',
        title: 'Design publicitar și animație 3D',
        seoTitle: 'Design publicitar, bannere și animație 3D, Chișinău | godevca',
        description: 'Design de bannere, afișe și flyere, clipuri 3D și vizualizarea standurilor pentru afaceri și evenimente din Chișinău și Moldova. Vezi exemple de lucrări.',
        summary: 'Bannere, afișe, flyere, clipuri 3D și vizualizarea standurilor expoziționale.',
        intro: 'Creez grafică publicitară și 3D pentru magazine, restaurante, studiouri și evenimente din Chișinău și din toată Moldova: de la un banner în aplicație până la un clip pe care vrei să-l vezi până la capăt. Scenele 3D le construiesc în Blender.',
        fit: ['Lansezi o promoție sau deschizi un magazin', 'Pregătești un eveniment și ai nevoie de afiș și anunț', 'Vrei să ieși în evidență pe rețele cu un clip 3D', 'Participi la o expoziție și ai nevoie de designul standului'],
        includes: [
          ['Bannere', 'Pentru rețele sociale, site și aplicații, adaptate la dimensiunile necesare.'],
          ['Afișe și flyere', 'Pentru tipar și pentru ecran, în același stil.'],
          ['Publicitate exterioară', 'Machete de panouri și standuri stradale.'],
          ['Clipuri 3D', 'Animații scurte pentru anunțuri, inclusiv în buclă.'],
          ['Vizualuri 3D', 'Imaginea principală a campaniei, modelată după ideea ta.'],
          ['Standuri expoziționale', 'Designul pavilionului și vizualizarea lui 3D.'],
        ],
        steps: [
          ['Sarcina', 'Ce promovăm, unde și pentru cine.'],
          ['Ideea', 'Propun imaginea și compoziția.'],
          ['Realizare', 'Desenez machetele sau construiesc scena 3D.'],
          ['Adaptare', 'Pregătesc versiuni pentru dimensiunile necesare.'],
          ['Predare', 'Îți dau fișierele gata de publicare sau tipar.'],
        ],
        faq: [
          ['Ce trebuie pentru start?', 'Textul ofertei, logoul, fotografiile, dacă există, și lista de dimensiuni sau platforme.'],
          ['Se poate face o serie de bannere?', 'Da. Seria pentru restaurantul Gamarjoba am adaptat-o inclusiv pentru aplicația Straus MD.'],
          ['Cât durează un clip 3D?', 'Depinde de complexitatea scenei și de durată. Termenul îl spun după descrierea sarcinii.'],
          ['În ce program lucrezi 3D?', 'În Blender. Modelele pot fi create de la zero, ca fluturele pentru GLIA Accelerator.'],
        ],
      },
      en: {
        name: 'Advertising and 3D',
        title: 'Advertising design and 3D animation',
        seoTitle: 'Advertising Design and 3D Animation in Blender | godevca',
        description: 'Banners, posters and flyers, 3D animation in Blender and exhibition stand visuals for businesses and events in Europe. See examples and send a brief.',
        summary: 'Banners, posters, flyers, 3D videos and exhibition stand visuals.',
        intro: 'I create advertising graphics and 3D for shops, restaurants, studios and events across Europe, working remotely: from an in-app banner to a video people want to watch to the end. I build 3D scenes in Blender.',
        fit: ['You are launching a promotion or opening a shop', 'You are preparing an event and need a poster and an announcement', 'You want to stand out on social media with a 3D video', 'You are taking part in an exhibition and need a stand design'],
        includes: [
          ['Banners', 'For social media, websites and apps, adapted to the sizes you need.'],
          ['Posters and flyers', 'For print and screen, in one style.'],
          ['Outdoor advertising', 'Layouts for signs and street displays.'],
          ['3D videos', 'Short announcement animations, including seamless loops.'],
          ['3D visuals', 'The key image of a campaign, modelled around your idea.'],
          ['Exhibition stands', 'Pavilion design and its 3D visualisation.'],
        ],
        steps: [
          ['Task', 'What we are promoting, where and for whom.'],
          ['Idea', 'I propose an image and composition.'],
          ['Production', 'I draw the layouts or build the 3D scene.'],
          ['Adaptation', 'I prepare versions for the sizes you need.'],
          ['Handover', 'You get files ready to publish or print.'],
        ],
        faq: [
          ['What do you need to start?', 'The text of the offer, your logo, photos if you have them, and a list of sizes or platforms.'],
          ['Can you make a series of banners?', 'Yes. I adapted the series for the Gamarjoba restaurant for the Straus MD app as well.'],
          ['How long does a 3D video take?', 'It depends on the complexity of the scene and the length. I give a timeline once I know the task.'],
          ['What do you use for 3D?', 'Blender. Models can be made from scratch, like the butterfly for GLIA Accelerator.'],
        ],
      },
    },
  },
];

export const servicesCopy = {
  ru: {
    title: 'Услуги', seoTitle: 'Услуги: сайты, логотипы, реклама и 3D, Кишинёв | godevca',
    description: 'Создание сайтов под ключ, разработка по макету Figma, логотипы и брендбуки, реклама и 3D-анимация для бизнеса в Кишинёве и Молдове.',
    intro: 'Дизайн и разработка для бизнеса в Кишинёве и по всей Молдове. Выберите, что вам нужно, или опишите задачу в брифе, и я подскажу, с чего начать.',
    more: 'Подробнее', brief: 'Заполнить бриф', fit: 'Кому подойдёт', includes: 'Что входит', steps: 'Как проходит работа', works: 'Примеры работ', faq: 'Частые вопросы',
    price: 'Стоимость', from: 'от', onRequest: 'Рассчитаю после брифа', other: 'Другие услуги', home: 'Главная', all: 'Все услуги',
  },
  ro: {
    title: 'Servicii', seoTitle: 'Servicii: site-uri, logo, publicitate, 3D, Chișinău | godevca',
    description: 'Creare site-uri web la cheie, dezvoltare din Figma, logo și brandbook, publicitate și animație 3D pentru afaceri din Chișinău și din toată Moldova.',
    intro: 'Design și dezvoltare pentru afaceri din Chișinău și din toată Moldova. Alege ce ai nevoie sau descrie sarcina în brief, iar eu îți spun de unde să începem.',
    more: 'Detalii', brief: 'Completează brief-ul', fit: 'Pentru cine', includes: 'Ce include', steps: 'Cum decurge lucrul', works: 'Exemple de lucrări', faq: 'Întrebări frecvente',
    price: 'Preț', from: 'de la', onRequest: 'Îl calculez după brief', other: 'Alte servicii', home: 'Acasă', all: 'Toate serviciile',
  },
  en: {
    title: 'Services', seoTitle: 'Services: Websites, Logos, Advertising and 3D | godevca',
    description: 'Turnkey websites, Figma to code, logos and brand books, advertising design and 3D animation for businesses across Europe. Remote work, one contact person.',
    intro: 'Design and development for businesses across Europe, done remotely. Choose what you need, or describe the task in the brief and I will suggest where to start.',
    more: 'Learn more', brief: 'Fill out the brief', fit: 'Who it is for', includes: 'What is included', steps: 'How it works', works: 'Selected work', faq: 'Common questions',
    price: 'Price', from: 'from', onRequest: 'Calculated after the brief', other: 'Other services', home: 'Home', all: 'All services',
  },
} satisfies Record<Locale, Record<string, string>>;
