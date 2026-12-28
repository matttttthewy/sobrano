(() => {
  const deck = document.querySelector('#slides');
  const viewer = deck.querySelector('.viewer');
  let slide = viewer.querySelector('img');
  const links = viewer.querySelector('.hotspots');
  const prev = deck.querySelector('.prev');
  const next = deck.querySelector('.next');
  const expand = deck.querySelector('.expand');
  const counter = deck.querySelector('output');
  const titles = [
    slide.alt, 'Откуда идея', 'Нужное теряется среди сохранённого',
    'Что показали интервью и опрос', 'Как искали то, что уже сохранили',
    'Как часто приходится искать заново? Опрос и смоделированные ответы', 'Как пользователи решают проблему',
    'Привычка возвращаться к архиву', 'Как рассчитали рынок', 'Ёмкость рынка в деньгах',
    'Почему могут выбрать «Собрано»', 'Один личный план, две рабочие цены',
    'Проверка спроса', 'Бюджет на продвижение', 'Стоимость работы на 150 профилей',
    'Юнит-экономика', 'Показ веб-прототипа', 'План пилота', 'Решения по итогам пилота',
    'От Telegram-бота к самостоятельному сервису', 'Риски проекта',
    'План развития и ключевые результаты', 'Попробуйте «Собрано» сами', 'Спасибо за внимание!'
  ];

  // Each rectangle uses the presentation's 960 × 540 coordinate system.
  const targets = {
    7: [['Ответы CustDev', 'https://docs.google.com/spreadsheets/d/1HitLFHXFkUlpDIH7gqTQv3RVdKNA9k-gCjaoNDNN6l8/edit#gid=307017364', [271,462,132,25], [806,410,96,96]]],
    9: [
      ['Мониторинг вузов', 'https://monitoring.miccedu.ru/?m=vpo&year=2025', [67,395,102,17]],
      ['Исследование рынка', 'https://1economic.ru/lib/124429', [203,395,79,17]],
      ['Опрос «Синергии»', 'https://synergy.ru/about/blog/opros_sinergii_55_studentov_sovmeshhayut_uchebu_s_rabotoj', [359,395,105,17]]
    ],
    13: [
      ['Открыть анкету', 'https://forms.yandex.ru/u/6b1c563a49af47b1ac3c7d9d/?page=1', [100,326,97,110]],
      ['Ответы участников', 'https://docs.google.com/spreadsheets/d/1QTWOL2RMxboKyYy3HXR9BL4PgydH289QSaEXeFDHyrU/edit#gid=1563506923', [253,326,103,110]]
    ],
    14: [['Telega.in', 'https://telega.in/', [54,482,420,16]]],
    15: [
      ['Тарифы виртуального сервера', 'https://yandex.cloud/ru/docs/compute/pricing', [66,466,176,17]],
      ['Тарифы ИИ', 'https://aistudio.yandex.ru/ru/docs/ai-studio/pricing', [359,466,163,17]],
      ['Расчёт нагрузки и бюджета', 'https://docs.google.com/spreadsheets/d/1JigpHVaHhj7YHgdeN-1_CIiDwHkC1fR6YR_K5Zran1g/edit#gid=1544981425&range=A144:C154', [652,466,166,17]]
    ],
    17: [['Открыть прототип', 'prototype.html', [48,416,354,70]]],
    21: [['Карта и реестр рисков', 'https://docs.google.com/spreadsheets/d/1GVqCxGzyT4wc2oPALQ-QX9OXAVm0PF5Yx259OZsQBWs/edit#gid=1775371977', [152,420,158,19], [67,397,69,69]]],
    23: [['Открыть прототип', 'prototype.html', [67,413,240,33], [625,165,228,228]]],
    24: [
      ['Открыть презентацию', deck.querySelector('.deck-link').href, [598,435,148,34], [606,295,134,134]],
      ['Материалы проекта', 'https://drive.google.com/drive/folders/1-8nFXmYFF9kWXomQWHynaIO4e4t5LQRy', [746,435,148,34], [752,295,134,134]]
    ]
  };

  function showLinks(page) {
    links.replaceChildren();
    for (const [label, url, ...rectangles] of targets[page] || []) {
      rectangles.forEach(([x, y, w, h], i) => {
        const a = document.createElement('a');
        a.href = url;
        if (url !== 'prototype.html') a.target = '_blank';
        a.rel = 'noopener';
        a.setAttribute('aria-label', label);
        if (i) a.tabIndex = -1;
        a.style.cssText = `left:${x / 960 * 100}%;top:${y / 540 * 100}%;width:${w / 960 * 100}%;height:${h / 540 * 100}%`;
        links.append(a);
      });
    }
  }

  let page = 1;
  const number = n => String(n).padStart(2, '0');
  const source = (n, high = false) => (high ? 'slides/4k/' : 'slides/') + number(n) + '.webp';
  // A higher resolution replaces only the slide that's still on screen after decoding.
  function upgrade(n) {
    if (!deck.classList.contains('expanded') || !n) return;
    const target = slide;
    const high = new Image();
    high.src = source(n, true);
    high.decode().then(() => {
      if (target === slide && deck.classList.contains('expanded')) slide.src = high.src;
    }).catch(() => { /* Keep the regular image if the 4K file is unavailable. */ });
  }
  const retry = viewer.querySelector('.retry-slide');
  let request = 0;
  let displayed = 0;
  let failedPage = 1;

  async function show(n) {
    if (n < 1 || n > titles.length) return;
    const token = ++request;
    page = n;
    retry.hidden = true;
    viewer.setAttribute('aria-busy', 'true');
    const incoming = !displayed && n === 1 && (!slide.complete || slide.naturalWidth) ? slide : new Image();
    if (incoming !== slide) incoming.src = source(n);
    try {
      await incoming.decode();
    } catch {
      if (token !== request) return;
      failedPage = n;
      page = displayed || 1;
      viewer.removeAttribute('aria-busy');
      retry.hidden = false;
      return;
    }
    if (token !== request) return;

    // Keep the previous image, links and counter together until the next frame is ready.
    incoming.alt = titles[n - 1];
    incoming.draggable = false;
    if (incoming !== slide) slide.replaceWith(incoming);
    slide = incoming;
    displayed = n;
    upgrade(n);
    showLinks(n);
    counter.querySelector('b').textContent = number(n);
    counter.setAttribute('aria-label', `Слайд ${n} из ${titles.length}. ${slide.alt}`);
    prev.setAttribute('aria-disabled', n === 1);
    next.setAttribute('aria-disabled', n === titles.length);
    viewer.removeAttribute('aria-busy');
    if (n < titles.length) {
      const ahead = new Image();
      ahead.fetchPriority = 'low';
      ahead.src = source(n + 1, deck.classList.contains('expanded'));
    }
  }
  retry.onclick = () => show(failedPage);
  prev.onclick = () => show(page - 1);
  next.onclick = () => show(page + 1);
  let start;
  viewer.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive: true});
  viewer.addEventListener('touchend', e => {
    if (!start || window.visualViewport?.scale > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(34, 1.5 * Math.abs(dy))) show(page + (dx < 0 ? 1 : -1));
    start = null;
  });

  // Keep the viewport-sized view available on phones without native fullscreen.
  function expanded(on) {
    deck.classList.toggle('expanded', on);
    if (on) upgrade(displayed);
    else if (displayed) slide.src = source(displayed);
    document.querySelector('header').inert = on;
    document.querySelector('.summary').inert = on;
    expand.setAttribute('aria-label', on ? 'Свернуть' : 'На весь экран');
    expand.focus({preventScroll: true});
  }
  function close() {
    if (document.fullscreenElement === deck) document.exitFullscreen();
    else expanded(false);
  }
  expand.onclick = () => {
    if (deck.classList.contains('expanded')) return close();
    expanded(true);
    deck.requestFullscreen?.().catch(() => {});
  };
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) expanded(false);
  });
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'Escape' && deck.classList.contains('expanded')) return close();
    if (!deck.contains(e.target) && e.target !== document.body) return;
    const destinations = {ArrowLeft: page - 1, ArrowRight: page + 1, Home: 1, End: titles.length};
    if (!Object.hasOwn(destinations, e.key)) return;
    if (!deck.contains(e.target) && !e.key.startsWith('Arrow')) return;
    e.preventDefault();
    show(destinations[e.key]);
  });
  deck.querySelector('.controls').hidden = false;
  show(1);
})();
