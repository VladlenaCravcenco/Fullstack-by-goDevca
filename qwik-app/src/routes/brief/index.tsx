import { component$, useSignal, useVisibleTask$, $ } from '@builder.io/qwik';
import { DocumentHead, useLocation } from '@builder.io/qwik-city';
import { getLocaleFromPathname } from '~/lib/i18n';
import { services } from '~/lib/services';
import './brief-page.css';

const briefCopy = {
  ru: {
    title: 'Бриф на проект',
    subtitle:
      'Ответьте на несколько вопросов, этого достаточно, чтобы я предложила подходящее решение.',
    navLabel: 'Навигация по брифу',
    nav: ['Контактные данные', 'О проекте', 'Целевая аудитория', 'Что нужно', 'Детали'],
    sections: {
      contacts: 'Контактные данные',
      about: 'О проекте',
      audience: 'Целевая аудитория',
      format: 'Что нужно',
      details: 'Детали',
    },
    fields: {
      name: 'Имя *',
      email: 'Email *',
      contact: 'Телефон / мессенджер',
      contactPlaceholder: 'Telegram / WhatsApp',
      projectDescription: 'Кратко опишите ваш проект *',
      projectDescriptionPlaceholder: 'Что вы делаете и для кого',
      goal: 'Какая у проекта цель?',
      goalPlaceholder: 'Продажи, презентация, запуск продукта и т.д.',
      cta: 'Если нужен сайт или бот: что должен сделать пользователь?',
      ctaPlaceholder: 'Оставить заявку / купить / написать',
      audience: 'Кто ваш клиент?',
      audiencePlaceholder: 'Возраст, страна, тип клиентов',
      usp: 'Почему выбирают именно вас?',
      uspPlaceholder: 'Уникальность, сильные стороны',
      siteType: 'Какая услуга вам нужна?',
      references: 'Примеры, которые нравятся',
      referencesPlaceholder: '2-5 ссылок',
      antiReferences: 'Что не нравится у других',
      antiReferencesPlaceholder: 'Коротко, без воды',
      style: 'Какой стиль вы ожидаете?',
      stylePlaceholder: 'Минимализм, премиум, технологично',
      materials: 'Что у вас уже есть?',
      materialsPlaceholder: 'Логотип, тексты, фото / ничего',
      deadline: 'Сроки',
      deadlinePlaceholder: 'Срочно / в течение месяца / без сроков',
      budget: 'Ориентировочный бюджет',
      comment: 'Дополнительные комментарии',
      commentPlaceholder: 'Любые пожелания или важные детали',
    },
    selects: {
      choose: 'Выберите',
      shop: 'Интернет-магазин',
      unknown: 'Нужна консультация',
      budget1: 'до 500 €',
      budget2: '500-1000 €',
      budget3: '1000-2000 €',
      discussion: 'Обсуждается',
    },
    submit: 'отправить бриф',
    success: 'Спасибо! Бриф отправлен.',
    sending: 'Отправляю…',
    error: 'Не получилось отправить. Ваши ответы сохранились в форме. Попробуйте ещё раз или напишите мне напрямую:',
    headTitle: 'Бриф на сайт, логотип, бот или рекламу | godevca',
    headDescription: 'Короткий бриф для заказа сайта, Telegram-бота, логотипа, рекламы или 3D. Ответьте на несколько вопросов, и я предложу решение.',
  },
  ro: {
    title: 'Brief pentru proiect',
    subtitle:
      'Răspunde la câteva întrebări, iar asta va fi suficient ca să îți propun soluția potrivită.',
    navLabel: 'Navigare prin brief',
    nav: ['Date de contact', 'Despre proiect', 'Public țintă', 'Ce ai nevoie', 'Detalii'],
    sections: {
      contacts: 'Date de contact',
      about: 'Despre proiect',
      audience: 'Public țintă',
      format: 'Ce ai nevoie',
      details: 'Detalii',
    },
    fields: {
      name: 'Nume *',
      email: 'Email *',
      contact: 'Telefon / messenger',
      contactPlaceholder: 'Telegram / WhatsApp',
      projectDescription: 'Descrie pe scurt proiectul tău *',
      projectDescriptionPlaceholder: 'Ce faci și pentru cine',
      goal: 'Care este scopul proiectului?',
      goalPlaceholder: 'Vânzări, prezentare, lansare de produs etc.',
      cta: 'Dacă ai nevoie de site sau bot: ce trebuie să facă utilizatorul?',
      ctaPlaceholder: 'Să lase cerere / să cumpere / să scrie',
      audience: 'Cine este clientul tău?',
      audiencePlaceholder: 'Vârstă, țară, tip de clienți',
      usp: 'De ce va aleg anume pe voi?',
      uspPlaceholder: 'Unicitate, puncte forte',
      siteType: 'Ce serviciu îți trebuie?',
      references: 'Exemple care îți plac',
      referencesPlaceholder: '2-5 linkuri',
      antiReferences: 'Ce nu îți place la alții',
      antiReferencesPlaceholder: 'Pe scurt, fără apă',
      style: 'Ce stil aștepți?',
      stylePlaceholder: 'Minimalist, premium, tehnologic',
      materials: 'Ce ai deja?',
      materialsPlaceholder: 'Logo, texte, foto / nimic',
      deadline: 'Termene',
      deadlinePlaceholder: 'Urgent / în decurs de o lună / fără termen',
      budget: 'Buget orientativ',
      comment: 'Comentarii suplimentare',
      commentPlaceholder: 'Orice dorințe sau detalii importante',
    },
    selects: {
      choose: 'Alege',
      shop: 'Magazin online',
      unknown: 'Am nevoie de consultație',
      budget1: 'până la 500 €',
      budget2: '500-1000 €',
      budget3: '1000-2000 €',
      discussion: 'Se discută',
    },
    submit: 'trimite brief-ul',
    success: 'Mulțumesc! Brief-ul a fost trimis.',
    sending: 'Se trimite…',
    error: 'Nu s-a putut trimite. Răspunsurile tale au rămas în formular. Încearcă din nou sau scrie-mi direct:',
    headTitle: 'Brief pentru site, logo, bot sau publicitate | godevca',
    headDescription: 'Brief scurt pentru comanda unui site, bot Telegram, logo, publicitate sau 3D. Răspunde la câteva întrebări și îți propun o soluție.',
  },
  en: {
    title: 'Project brief',
    subtitle:
      'Answer a few questions and that will be enough for me to suggest the right solution.',
    navLabel: 'Brief navigation',
    nav: ['Contact details', 'About the project', 'Target audience', 'What you need', 'Details'],
    sections: {
      contacts: 'Contact details',
      about: 'About the project',
      audience: 'Target audience',
      format: 'What you need',
      details: 'Details',
    },
    fields: {
      name: 'Name *',
      email: 'Email *',
      contact: 'Phone / messenger',
      contactPlaceholder: 'Telegram / WhatsApp',
      projectDescription: 'Briefly describe your project *',
      projectDescriptionPlaceholder: 'What you do and who it is for',
      goal: 'What is the goal of the project?',
      goalPlaceholder: 'Sales, presentation, product launch, etc.',
      cta: 'If you need a website or bot: what should the user do?',
      ctaPlaceholder: 'Leave a request / buy / message you',
      audience: 'Who is your customer?',
      audiencePlaceholder: 'Age, country, type of clients',
      usp: 'Why do people choose you specifically?',
      uspPlaceholder: 'Uniqueness, strong points',
      siteType: 'Which service do you need?',
      references: 'Examples you like',
      referencesPlaceholder: '2-5 links',
      antiReferences: 'What you dislike about others',
      antiReferencesPlaceholder: 'Short and specific',
      style: 'What style do you expect?',
      stylePlaceholder: 'Minimal, premium, tech-forward',
      materials: 'What do you already have?',
      materialsPlaceholder: 'Logo, copy, photos / nothing',
      deadline: 'Timeline',
      deadlinePlaceholder: 'Urgent / within a month / no strict deadline',
      budget: 'Estimated budget',
      comment: 'Additional comments',
      commentPlaceholder: 'Any wishes or important details',
    },
    selects: {
      choose: 'Choose',
      shop: 'Online store',
      unknown: 'I need consultation',
      budget1: 'up to 500 €',
      budget2: '500-1000 €',
      budget3: '1000-2000 €',
      discussion: 'To be discussed',
    },
    submit: 'send brief',
    success: 'Thanks! Your brief has been sent.',
    sending: 'Sending…',
    error: 'Could not send the brief. Your answers are still in the form. Please try again or write to me directly:',
    headTitle: 'Brief for a website, logo, bot or advertising | godevca',
    headDescription: 'A short brief for a website, Telegram bot, logo, advertising or 3D. Answer a few questions and I will suggest a solution.',
  },
} as const;

export default component$(() => {
  const loc = useLocation();
  const locale = getLocaleFromPathname(loc.url.pathname);
  const copy = briefCopy[locale];
  const state = useSignal<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  // Service pages open the brief with their service already chosen.
  const chosen = loc.url.searchParams.get('service');

  useVisibleTask$(() => {
    const script = document.createElement('script');
    script.src = 'https://cdn.emailjs.com/dist/email.min.js';
    script.onload = () => {
      // @ts-expect-error emailjs is loaded from CDN, no TS types
      emailjs.init('ri4YXprL5WW09Yl-B');
    };
    document.body.appendChild(script);

    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (!isDesktop) return;

    const scroller = document.querySelector('#brief-form') as HTMLElement | null;
    if (!scroller) return;

    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.brief_nav__link[href^="#"]'));

    const setActive = (hash: string) => {
      links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === hash));
    };

    const scrollToHash = (hash: string) => {
      const target = document.querySelector(hash) as HTMLElement | null;
      if (!target) return;

      const topOffset = 140;
      const targetTop = target.getBoundingClientRect().top;
      const scrollerTop = scroller.getBoundingClientRect().top;

      scroller.scrollTo({
        top: scroller.scrollTop + (targetTop - scrollerTop) - topOffset,
        behavior: 'smooth',
      });

      setActive(hash);
    };

    links.forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const hash = a.getAttribute('href');
        if (!hash) return;
        scrollToHash(hash);
      });
    });

    const fieldsets = Array.from(scroller.querySelectorAll<HTMLElement>('fieldset[id]'));
    const onScroll = () => {
      const topLine = scroller.getBoundingClientRect().top + 160;
      let current: string | null = null;

      for (const fs of fieldsets) {
        const r = fs.getBoundingClientRect();
        if (r.top <= topLine) current = `#${fs.id}`;
      }

      if (current) setActive(current);
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  });

  const handleSubmit = $(async (_: Event, form: HTMLFormElement) => {
    if (state.value === 'sending') return;
    state.value = 'sending';

    // Two independent channels: the brief counts as sent when at least one of them worked.
    const telegram = async () => {
      const res = await fetch('/api/telegram-notify/', { method: 'POST', body: new FormData(form) });
      if (!(await res.json()).ok) throw new Error('telegram');
    };
    const email = async () => {
      // @ts-expect-error emailjs is loaded from CDN and has no TS types
      await window.emailjs.sendForm('service_n7rshy8', 'template_d4ohs9n', form);
    };
    const results = await Promise.allSettled([telegram(), email()]);

    if (results.some((result) => result.status === 'fulfilled')) {
      form.reset();
      state.value = 'sent';
    } else {
      state.value = 'failed';
    }
  });

  return (
    <section class="brief_container">
      <div class="brief_left">
        <h1>{copy.title}</h1>

        <p class="brief__subtitle">{copy.subtitle}</p>

        <nav class="brief_nav" aria-label={copy.navLabel}>
          <a class="brief_nav__link" href="#contacts">
            {copy.nav[0]}
          </a>
          <a class="brief_nav__link" href="#about">
            {copy.nav[1]}
          </a>
          <a class="brief_nav__link" href="#audience">
            {copy.nav[2]}
          </a>
          <a class="brief_nav__link" href="#format">
            {copy.nav[3]}
          </a>
          <a class="brief_nav__link" href="#details">
            {copy.nav[4]}
          </a>
        </nav>
      </div>

      <div class="brief_right">
        <form id="brief-form" preventdefault:submit onSubmit$={handleSubmit}>
          <input type="hidden" name="locale" value={locale} />
          {/* Hidden from people; only spam robots fill it in */}
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" class="brief_trap" />

          <fieldset id="contacts">
            <h2>{copy.sections.contacts}</h2>

            <label>
              {copy.fields.name}
              <input type="text" name="name" required />
            </label>

            <label>
              {copy.fields.email}
              <input type="email" name="email" required />
            </label>

            <label>
              {copy.fields.contact}
              <input type="text" name="contact" placeholder={copy.fields.contactPlaceholder} />
            </label>
          </fieldset>

          <fieldset id="about">
            <h2>{copy.sections.about}</h2>

            <label>
              {copy.fields.projectDescription}
              <textarea
                name="project_description"
                rows={3}
                required
                placeholder={copy.fields.projectDescriptionPlaceholder}
              />
            </label>

            <label>
              {copy.fields.goal}
              <textarea name="goal" rows={2} placeholder={copy.fields.goalPlaceholder} />
            </label>

            <label>
              {copy.fields.cta}
              <input type="text" name="cta" placeholder={copy.fields.ctaPlaceholder} />
            </label>
          </fieldset>

          <fieldset id="audience">
            <h2>{copy.sections.audience}</h2>

            <label>
              {copy.fields.audience}
              <textarea name="audience" rows={2} placeholder={copy.fields.audiencePlaceholder} />
            </label>

            <label>
              {copy.fields.usp}
              <textarea name="usp" rows={2} placeholder={copy.fields.uspPlaceholder} />
            </label>
          </fieldset>

          <fieldset id="format">
            <h2>{copy.sections.format}</h2>

            <label>
              {copy.fields.siteType}
              <select name="site_type">
                <option value="">{copy.selects.choose}</option>
                {services.map((service) => (
                  <option key={service.slug} value={service.text.ru.name} selected={service.slug === chosen}>
                    {service.text[locale].name}
                  </option>
                ))}
                <option value="Интернет-магазин">{copy.selects.shop}</option>
                <option value="Нужна консультация">{copy.selects.unknown}</option>
              </select>
            </label>

            <label>
              {copy.fields.references}
              <textarea name="references" rows={2} placeholder={copy.fields.referencesPlaceholder} />
            </label>

            <label>
              {copy.fields.antiReferences}
              <textarea name="anti_references" rows={2} placeholder={copy.fields.antiReferencesPlaceholder} />
            </label>
          </fieldset>

          <fieldset id="details">
            <h2>{copy.sections.details}</h2>

            <label>
              {copy.fields.style}
              <input type="text" name="style" placeholder={copy.fields.stylePlaceholder} />
            </label>

            <label>
              {copy.fields.materials}
              <input type="text" name="materials" placeholder={copy.fields.materialsPlaceholder} />
            </label>

            <label>
              {copy.fields.deadline}
              <input type="text" name="deadline" placeholder={copy.fields.deadlinePlaceholder} />
            </label>

            <label>
              {copy.fields.budget}
              <select name="budget">
                <option value="">{copy.selects.choose}</option>
                <option value="до 500 €">{copy.selects.budget1}</option>
                <option value="500-1000 €">{copy.selects.budget2}</option>
                <option value="1000-2000 €">{copy.selects.budget3}</option>
                <option value="Обсуждается">{copy.selects.discussion}</option>
              </select>
            </label>

            <label>
              {copy.fields.comment}
              <textarea name="comment" rows={3} placeholder={copy.fields.commentPlaceholder} />
            </label>
          </fieldset>

          <div class="btn btn--primary">
            <button type="submit" class="glass-btn" disabled={state.value === 'sending'}>
              <span>{state.value === 'sending' ? copy.sending : copy.submit}</span>
            </button>
          </div>

          <div class="brief_status" role="status">
            {state.value === 'sent' ? <p>{copy.success}</p> : null}
            {state.value === 'failed' ? (
              <p>
                {copy.error}{' '}
                <a href="https://t.me/Cravcenco_frontend" target="_blank" rel="noopener noreferrer">Telegram</a>,{' '}
                <a href="https://wa.me/37378158084" target="_blank" rel="noopener noreferrer">WhatsApp</a>,{' '}
                <a href="mailto:godevca@gmail.com">godevca@gmail.com</a>
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </section>
  );
});

export const head: DocumentHead = ({ url }) => {
  const locale = getLocaleFromPathname(url.pathname);
  const copy = briefCopy[locale];

  return {
    title: copy.headTitle,
    meta: [
      {
        name: 'description',
        content: copy.headDescription,
      },
    ],
  };
};
