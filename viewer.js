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
    23: [['Открыть прототип', 'prototype.html', [67,413,240,33], [625,165,228,228], [620,391,246,21]]],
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
  const source = (n, high = false) => (high ? 'slides/4k/' : 'slides/') + number(n) + '.webp' + (n === 17 || n === 23 ? '?v=2' : '');
  const retry = viewer.querySelector('.retry-slide');
  const cache = new Map();
  let displayed = 0;
  let failedPage = 1;
  let request = 0;
  let direction = 1;

  // Decode neighboring slides before the user clicks. Keep only a small window in memory.
  function frame(n, high = false, priority = 'high') {
    const url = source(n, high);
    let entry = cache.get(url);
    if (!entry) {
      const img = !displayed && n === 1 && !high && (!slide.complete || slide.naturalWidth) ? slide : new Image();
      entry = {img, ready: false};
      cache.set(url, entry);
      img.fetchPriority = priority;
      img.alt = titles[n - 1];
      img.draggable = false;
      if (img !== slide) img.src = url;
      entry.decoded = img.decode().then(() => {
        entry.ready = true;
        return img;
      }).catch(() => {
        if (cache.get(url) === entry) cache.delete(url);
        return null;
      });
    } else if (priority === 'high') entry.img.fetchPriority = priority;
    return entry;
  }

  function displayImage(img) {
    if (slide !== img) slide.replaceWith(img);
    slide = img;
  }

  function warm(n) {
    const full = deck.classList.contains('expanded');
    const limited = navigator.connection?.saveData;
    const offsets = limited ? [0, direction] : [0, direction, -direction, 2 * direction, 3 * direction];
    const keep = new Set();
    for (const offset of offsets) {
      const k = n + offset;
      if (k < 1 || k > titles.length) continue;
      keep.add(source(k));
      if (offset) frame(k, false, 'low');
      if (full && Math.abs(offset) <= 1) keep.add(source(k, true));
    }
    for (const url of cache.keys()) {
      if (!keep.has(url)) cache.delete(url);
    }
    if (!full) return;
    const high = frame(n, true);
    high.decoded.then(img => {
      if (img && displayed === n && deck.classList.contains('expanded')) displayImage(img);
      if (!limited && page === n && deck.classList.contains('expanded') && n + direction > 0 && n + direction <= titles.length) {
        frame(n + direction, true, 'low');
      }
    });
  }

  async function show(n) {
    if (n < 1 || n > titles.length) return;
    const token = ++request;
    if (n !== page) direction = Math.sign(n - page);
    page = n;
    retry.hidden = true;
    const regular = frame(n);
    const high = deck.classList.contains('expanded') && cache.get(source(n, true));
    if (!regular.ready && !high?.ready) viewer.setAttribute('aria-busy', 'true');
    const incoming = high?.ready ? high.img : regular.ready ? regular.img : await regular.decoded;
    if (token !== request) return;
    viewer.removeAttribute('aria-busy');
    if (!incoming) {
      failedPage = n;
      page = displayed || 1;
      retry.hidden = false;
      return;
    }

    displayImage(incoming);
    displayed = n;
    showLinks(n);
    counter.querySelector('b').textContent = number(n);
    counter.setAttribute('aria-label', `Слайд ${n} из ${titles.length}. ${slide.alt}`);
    prev.setAttribute('aria-disabled', n === 1);
    next.setAttribute('aria-disabled', n === titles.length);
    warm(n);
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
    if (displayed) {
      const regular = frame(displayed);
      if (!on && regular.ready) displayImage(regular.img);
      warm(displayed);
    }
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
