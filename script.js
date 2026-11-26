(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = document.getElementById('loader');
  const loaderPct = document.getElementById('loaderPct');
  const progressBar = document.querySelector('.scroll-progress');

  /* Загрузочный экран */
  const hideLoader = () => {
    if (!loader || loader.dataset.done) return;
    loader.dataset.done = '1';
    if (loaderPct) loaderPct.textContent = '100%';
    document.body.classList.remove('is-loading');

    if (!prefersReducedMotion && typeof gsap !== 'undefined') {
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.6,
        delay: 0.15,
        ease: 'power4.inOut',
        onComplete: () => {
          loader.remove();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        },
      });
    } else {
      loader.remove();
    }
  };

  if (!prefersReducedMotion && typeof gsap !== 'undefined') {
    let pct = 15;
    const t = setInterval(() => {
      pct = Math.min(96, pct + 16);
      if (loaderPct) loaderPct.textContent = `${String(pct).padStart(2, '0')}%`;
    }, 75);
    const done = () => { clearInterval(t); hideLoader(); };
    if (document.readyState === 'complete') setTimeout(done, 320);
    else window.addEventListener('load', () => setTimeout(done, 320), { once: true });
    setTimeout(done, 1200);
  } else {
    hideLoader();
    document.querySelectorAll('.counter').forEach((el) => { el.textContent = el.dataset.target || '0'; });
  }

  /* Прогресс скролла */
  const onScroll = () => {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Фильтрация и поиск по каталогу */
  const filterBtns = document.querySelectorAll('#catFilters .pill');
  const catSearch = document.getElementById('catalogSearch');
  const heroSearchForm = document.getElementById('heroSearchForm');
  const heroSearchInput = document.getElementById('heroSearchInput');
  const cards = [...document.querySelectorAll('.product-card')];
  let activeCat = 'all';

  const applyFilter = () => {
    const q = (catSearch?.value || '').trim().toLowerCase();
    cards.forEach((c) => {
      const catOk = activeCat === 'all' || c.dataset.cat === activeCat;
      const textOk = !q || c.textContent.toLowerCase().includes(q);
      c.classList.toggle('is-hidden', !(catOk && textOk));
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat || 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyFilter();
    });
  });
  catSearch?.addEventListener('input', applyFilter);

  heroSearchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (catSearch && heroSearchInput) {
      catSearch.value = heroSearchInput.value;
      activeCat = 'all';
      filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.cat === 'all'));
      applyFilter();
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  /* Корзина заказов */
  const cartDrawer = document.getElementById('cartDrawer');
  const cartItemsEl = document.getElementById('cartItems');
  const cartCountEl = document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal');
  const cart = new Map();

  const renderCart = () => {
    let count = 0;
    let total = 0;
    cart.forEach((item) => { count += item.qty; total += item.qty * item.price; });
    if (cartCountEl) cartCountEl.textContent = String(count);
    if (cartTotalEl) cartTotalEl.textContent = `${total.toLocaleString('ru-RU')} ₽`;
    if (!cartItemsEl) return;

    if (!cart.size) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Корзина пока пуста</p>';
      return;
    }

    cartItemsEl.innerHTML = '';
    cart.forEach((item, id) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div>
          <div class="cart-item__title">${item.name}</div>
          <div class="cart-item__price">${item.price} ₽</div>
        </div>
        <div class="cart-item__qty">
          <button type="button" data-dec="${id}" aria-label="Уменьшить">−</button>
          <span>${item.qty}</span>
          <button type="button" data-inc="${id}" aria-label="Увеличить">+</button>
        </div>`;
      cartItemsEl.appendChild(row);
    });
  };

  /* Фолбэк изображений */
  document.querySelectorAll('img[data-fallback]').forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fb) return;
      img.dataset.fb = '1';
      const label = encodeURIComponent(img.dataset.fallback || 'МЕДЛАЙН 24');
      img.src = `data:image/svg+xml;charset=UTF-8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="%23EDF5F2"/><text x="48" y="265" fill="%230D9488" font-family="sans-serif" font-size="36" font-weight="700">${label}</text></svg>`;
    });
  });

  /* Добавление в корзину (товары и готовые наборы) */
  document.querySelectorAll('.add-to-cart, .add-set-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card, .set-card');
      if (!card) return;
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = Number(card.dataset.price || 0);
      const prev = cart.get(id);
      cart.set(id, { name, price, qty: (prev?.qty || 0) + 1 });
      renderCart();
      const origText = btn.textContent;
      btn.textContent = 'Добавлено ✓';
      setTimeout(() => { btn.textContent = origText; }, 900);
    });
  });

  /* Аккордеон FAQ */
  document.querySelectorAll('#faqList .faq-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = item?.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(!!open));
    });
  });

  /* Копирование промокода MED24 */
  const copyPromoBtn = document.getElementById('copyPromoBtn');
  const promoCode = document.getElementById('promoCode');
  copyPromoBtn?.addEventListener('click', () => {
    if (promoCode && navigator.clipboard) {
      navigator.clipboard.writeText(promoCode.textContent.trim()).catch(() => {});
    }
    copyPromoBtn.textContent = 'Скопировано ✓';
    setTimeout(() => { copyPromoBtn.textContent = 'Скопировать'; }, 1500);
  });

  /* Переключатель зон доставки (delivery.html) */
  const zoneData = {
    center: {
      eta: '20 МИНУТ · ЭКСПРЕСС',
      title: 'Центральный район — дежурный склад №1',
      desc: 'Круглосуточная отгрузка с улицы Садовой, 48. Бесплатная доставка при заказе от 1 500 ₽, термосумки для препаратов +2…+8 °C.',
      cost: '0 ₽',
    },
    north: {
      eta: '25 МИНУТ · ЭКСПРЕСС',
      title: 'Северный микрорайон — аптека №4',
      desc: 'Отгрузка с проспекта Космонавтов, 19. Полный ассортимент витаминов, детских препаратов и термоконтейнеров.',
      cost: '0 ₽',
    },
    west: {
      eta: '30 МИНУТ · СТАНДАРТ',
      title: 'Западный район — аптека №9',
      desc: 'Дежурная точка на улице Малиновского, 32. Экспресс-доставка и круглосуточный самовывоз за 10 минут.',
      cost: '0 ₽',
    },
  };

  document.querySelectorAll('#zoneTabs .pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const z = zoneData[btn.dataset.zone];
      if (!z) return;
      document.querySelectorAll('#zoneTabs .pill').forEach((b) => b.classList.toggle('is-active', b === btn));
      const eta = document.getElementById('zoneEta');
      const title = document.getElementById('zoneTitle');
      const desc = document.getElementById('zoneDesc');
      const cost = document.getElementById('zoneCost');
      if (eta) eta.textContent = z.eta;
      if (title) title.textContent = z.title;
      if (desc) desc.textContent = z.desc;
      if (cost) cost.textContent = z.cost;
    });
  });

  cartItemsEl?.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-inc]')?.dataset.inc;
    const dec = e.target.closest('[data-dec]')?.dataset.dec;
    if (inc && cart.has(inc)) {
      cart.get(inc).qty += 1;
      renderCart();
    } else if (dec && cart.has(dec)) {
      const item = cart.get(dec);
      if (item.qty > 1) item.qty -= 1;
      else cart.delete(dec);
      renderCart();
    }
  });

  const openCart = () => {
    cartDrawer?.classList.add('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'false');
  };
  const closeCart = () => {
    cartDrawer?.classList.remove('is-open');
    cartDrawer?.setAttribute('aria-hidden', 'true');
  };
  document.getElementById('cartOpenBtn')?.addEventListener('click', openCart);
  cartDrawer?.querySelectorAll('[data-close-cart]').forEach((el) => el.addEventListener('click', closeCart));

  document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = document.getElementById('checkoutStatus');
    if (!cart.size) {
      if (st) st.textContent = 'Добавьте хотя бы один товар в корзину.';
      return;
    }
    cart.clear();
    renderCart();
    if (st) st.textContent = 'Заказ оформлен! Курьер прибудет в течение 25 минут.';
    e.target.reset();
  });

  document.getElementById('consultForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = document.getElementById('consultStatus');
    if (st) st.textContent = 'Заявка принята! Дежурный провизор позвонит через 5 минут.';
    e.target.reset();
  });

  /* Motion-графика и GSAP-анимации */
  if (prefersReducedMotion || typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  gsap.fromTo('.title-word', { yPercent: 115 }, { yPercent: 0, duration: 0.9, stagger: 0.1, ease: 'power4.out', delay: 0.15 });

  /* Отрисовка ЭКГ-волны */
  const ecg = document.querySelector('.ecg-line');
  if (ecg && typeof ecg.getTotalLength === 'function') {
    const len = ecg.getTotalLength();
    gsap.set(ecg, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(ecg, { strokeDashoffset: 0, duration: 2.2, repeat: -1, repeatDelay: 0.6, ease: 'power2.inOut' });
  }

  /* Вращение орбит, левитация капсулы и бегущая строка */
  gsap.to('.orbit-group', { rotation: 360, transformOrigin: 'center center', duration: 22, repeat: -1, ease: 'none' });
  gsap.to('.capsule-float', { y: -10, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.pill-float--a', { y: 12, rotation: 30, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.pill-float--b', { y: -12, rotation: -38, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.marquee__track', { xPercent: -50, duration: 22, repeat: -1, ease: 'none' });

  const tickerEl = document.getElementById('pharmaTicker');
  if (tickerEl) {
    const msgs = ['ДОСТАВКА ОТ 25 МИНУТ', '100% ЧЕСТНЫЙ ЗНАК', 'ПРОВИЗОР НА СВЯЗИ 24/7'];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % msgs.length;
      gsap.to(tickerEl, {
        opacity: 0,
        duration: 0.2,
        onComplete: () => {
          tickerEl.textContent = msgs[idx];
          gsap.to(tickerEl, { opacity: 1, duration: 0.25 });
        },
      });
    }, 3000);
  }

  /* Анимация маршрута доставки и прогресса шагов */
  const routeFlow = document.querySelector('.route-flow');
  if (routeFlow && typeof routeFlow.getTotalLength === 'function') {
    const rLen = routeFlow.getTotalLength();
    gsap.set(routeFlow, { strokeDasharray: rLen, strokeDashoffset: rLen });
    gsap.to(routeFlow, {
      strokeDashoffset: 0,
      duration: 2.4,
      repeat: -1,
      repeatDelay: 0.7,
      ease: 'power2.inOut',
    });
  }

  gsap.to('#routeRunner', {
    x: 372,
    y: -12,
    duration: 2.4,
    repeat: -1,
    repeatDelay: 0.7,
    ease: 'power2.inOut',
  });

  gsap.to('#workflowFill', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: '#workflow', start: 'top 75%', end: 'bottom 70%', scrub: true },
  });

  gsap.utils.toArray('.reveal').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el, start: 'top 95%', once: true } }
    );
  });

  document.querySelectorAll('.counter').forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const st = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 95%',
      once: true,
      onEnter: () => {
        gsap.to(st, { v: target, duration: 1.3, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(st.v)); } });
      },
    });
  });
})();
