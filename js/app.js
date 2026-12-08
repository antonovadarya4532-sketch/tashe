(function () {
  'use strict';

  const { QUESTIONS, PRODUCTS } = window.TASHE_DATA;
  const { rankProducts } = window.TASHE_ENGINE;
  const STORAGE_KEY = 'tashe_ideal_mask_demo_v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const formatPrice = (value) => Number.isFinite(value)
    ? `${new Intl.NumberFormat('ru-BY', { maximumFractionDigits: 2 }).format(value)} BYN`
    : 'Цена уточняется';
  const makeBlankAnswers = () => ({ hair: null, goals: [], extras: [], volume: null, budget: null });
  const freshState = () => ({ screen: 'quiz', step: 0, answers: makeBlankAnswers(), alternateId: null, productId: null, returnScreen: 'quiz' });
  const readState = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!stored || typeof stored !== 'object') return freshState();
      const state = { ...freshState(), ...stored, answers: { ...makeBlankAnswers(), ...(stored.answers || {}) } };
      if (!Number.isInteger(state.step) || state.step < 0 || state.step > 4) state.step = 0;
      if (!['quiz', 'result', 'product'].includes(state.screen)) state.screen = 'quiz';
      for (const key of ['goals', 'extras']) if (!Array.isArray(state.answers[key])) state.answers[key] = [];
      return state;
    } catch { return freshState(); }
  };
  let state = readState();
  const params = new URLSearchParams(location.search);
  const directProductId = params.get('product');
  if (directProductId && PRODUCTS.some((p) => p.id === directProductId)) {
    state.screen = 'product'; state.productId = directProductId; state.returnScreen = 'quiz';
  }
  const app = $('#app');
  const menuDialog = $('#menu-dialog');
  const catalogDialog = $('#catalog-dialog');
  const aboutDialog = $('#about-dialog');
  let toastTimer;

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Работает и с отключённым хранилищем. */ }
  }
  function jumpToTop() { window.scrollTo({ top: 0, behavior: 'instant' }); }
  function labelFor(questionKey, value) {
    const q = QUESTIONS.find((item) => item.key === questionKey);
    return q?.options.find((option) => option.value === value)?.label || value;
  }
  function progressMarkup(step, done = false) {
    const dots = Array.from({ length: 5 }, (_, idx) => {
      const classes = idx < step ? 'done' : idx === step ? 'current' : '';
      return `<span class="step-dot ${classes}" aria-hidden="true"></span>`;
    }).join('');
    return `<div class="steps ${done ? 'complete' : ''}" style="--progress:${step * 25}%" aria-label="Шаг ${Math.min(step + 1, 5)} из 5">${dots}</div>`;
  }
  function checkIcon() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 5 5L20 6"/></svg>'; }
  function featureIcon(kind) {
    if (kind === 'hair') return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M10 25c-3-7-2-12 3-19M17 25c-3-9-3-14 3-20M6 17c5-1 6-5 7-11M18 10c6 4 5 9 2 15"/></svg>';
    if (kind === 'star') return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="m15 3 3.6 7.7 8.4 1.1-6.1 5.9 1.5 8.4L15 22l-7.4 4.1 1.5-8.4L3 11.8l8.4-1.1z"/></svg>';
    return '<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="5" y="7" width="20" height="18" rx="4"/><rect x="3" y="4" width="24" height="5" rx="2"/><path d="M10 13h10"/></svg>';
  }
  function showToast(message) {
    const toast = $('#toast');
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    requestAnimationFrame(() => toast.classList.add('show'));
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => { toast.hidden = true; }, 250);
    }, 2500);
  }

  function renderQuiz() {
    const q = QUESTIONS[state.step];
    const selected = q.multiple ? state.answers[q.key] || [] : [state.answers[q.key]];
    const choices = q.options.map((option) => {
      const checked = selected.includes(option.value);
      return `
        <label class="option">
          <input type="${q.multiple ? 'checkbox' : 'radio'}" name="${q.key}" value="${escapeHtml(option.value)}" data-answer="${q.key}" ${checked ? 'checked' : ''}>
          <span class="selection-box">${checkIcon()}</span>
          <span class="option-text">${escapeHtml(option.label)}</span>
        </label>`;
    }).join('');

    app.innerHTML = `
      <div class="quiz-flow">
        <section class="intro-panel" aria-labelledby="page-title">
          <h1 class="intro-title" id="page-title">Моя идеальная маска</h1>
          <p class="intro-description">Ответьте на несколько вопросов, и мы подберём для вас идеальную маску TaShé Professional</p>
        </section>
        <div class="progress-row"><span class="progress-label">Шаг ${state.step + 1} из 5</span>${progressMarkup(state.step)}</div>
        <hr class="rule">
        <section class="question-section" aria-labelledby="question-title">
          <div class="question-head"><span class="question-number" aria-hidden="true">${state.step + 1}</span><h2 class="question-title" id="question-title">${escapeHtml(q.title)}</h2></div>
          <p class="question-hint" id="question-hint">${escapeHtml(q.hint)}</p>
          <div class="options" role="group" aria-labelledby="question-title" aria-describedby="question-hint">${choices}</div>
          <p class="field-error" id="field-error" role="alert" hidden>Выберите хотя бы один вариант.</p>
        </section>
        <div class="actions">
          <button type="button" class="primary-button" data-action="next">${state.step === 4 ? 'Получить рекомендацию' : 'Далее'} <span aria-hidden="true">→</span></button>
          ${state.step > 0 ? '<button type="button" class="back-button bottom-back" data-action="previous">← Назад к предыдущему вопросу</button>' : ''}
        </div>
      </div>`;
  }

  function anyAnswerMissing() {
    return !QUESTIONS.every((q) => {
      const value = state.answers[q.key];
      return q.multiple ? Array.isArray(value) && value.length > 0 : Boolean(value);
    });
  }
  function mainRecommendation() {
    try { return rankProducts(state.answers); } catch { return []; }
  }
  function extraNotes(best, ranking) {
    const notes = [];
    const a = state.answers;
    if (a.budget && !ranking[0].hasBudgetMatch) {
      notes.push(`В диапазоне «${labelFor('budget', a.budget)}» пока нет масок в нашей подборке. Показан наиболее подходящий по потребностям вариант с другой ценой.`);
    } else if (a.budget && !best.withinBudget) {
      notes.push(`Вы рассматриваете альтернативу за пределами бюджета «${labelFor('budget', a.budget)}».`);
    }
    if ((a.extras || []).includes('exclude')) notes.push('Если важно исключить определённые компоненты, обязательно проверьте полный состав на упаковке или у продавца. Сведения о составах для проверки не предоставлены.');
    if (a.volume === 'small' && best.volumeMl == null) notes.push('Для этой маски объём не указан. Перед покупкой уточните объём упаковки.');
    if (a.hair === 'oily') notes.push('При жирной коже головы учитывайте состояние длины волос и рекомендации производителя по нанесению маски.');
    return notes;
  }
  function resultFeature(icon, html) {
    return `<li class="feature"><span class="feature-icon">${featureIcon(icon)}</span><span>${html}</span></li>`;
  }
  function renderResult() {
    if (anyAnswerMissing()) { state.screen = 'quiz'; renderQuiz(); return; }
    const ranking = mainRecommendation();
    const best = ranking.find((p) => p.id === state.alternateId) || ranking[0];
    if (!best) { state.screen = 'quiz'; renderQuiz(); return; }
    const ownTopPick = ranking[0].id === best.id;
    const alternatives = ranking.filter((p) => p.id !== best.id).slice(0, 2);
    const hairLabel = labelFor('hair', state.answers.hair).toLowerCase();
    const goalsLabel = state.answers.goals.map((v) => labelFor('goals', v).toLowerCase()).join(', ');
    const notes = extraNotes(best, ranking);
    const info = `Вы выбрали тип волос «${escapeHtml(hairLabel)}» и результат «${escapeHtml(goalsLabel)}». Рекомендация основана на назначении масок в предоставленной таблице.`;
    app.innerHTML = `
      <div class="result-view">
        <div class="result-progress">${progressMarkup(4, true)}</div>
        <div class="result-eyebrow">${ownTopPick ? 'Ваш персональный подбор' : 'Другой подходящий вариант'}</div>
        <h1 class="result-title">Ваша рекомендация</h1>
        <img class="product-photo" src="${escapeHtml(best.image)}" alt="${best.imageIsIllustration ? 'Схематичное изображение упаковки' : 'Фото упаковки'}: ${escapeHtml(best.name)}" fetchpriority="high">
        <div class="result-meta-row"><span class="product-category">${escapeHtml(best.category)}</span><strong class="result-price">${escapeHtml(formatPrice(best.priceByn))}</strong></div>
        <h2 class="recommend-product-name">${escapeHtml(best.name)}</h2>
        <ul class="features">
          ${resultFeature('hair', escapeHtml(best.hairLine))}
          ${resultFeature('star', `<strong>Основной эффект:</strong><br>${escapeHtml(best.primaryEffect)}`)}
          ${resultFeature('jar', `<strong>Объём:</strong> ${best.volumeMl ? best.volumeMl + ' мл' : 'уточняйте у продавца'}`)}
        </ul>
        ${best.imageIsIllustration ? '<p class="result-footnote">Изображение товара схематичное, не является официальной фотографией упаковки.</p>' : ''}
        <div class="note-card"><div class="note-title">Почему мы подобрали эту маску</div><p>${info}</p><p><strong>Ожидаемый результат:</strong> ${escapeHtml(best.effect)}</p></div>
        ${notes.length ? `<div class="note-card"><div class="note-title">Обратите внимание</div>${notes.map((n) => `<p>${escapeHtml(n)}</p>`).join('')}</div>` : ''}
        <div class="detail-actions">
          <button class="primary-button" data-action="product" data-id="${best.id}" type="button">Перейти к карточке товара <span aria-hidden="true">→</span></button>
          <button class="outline-button" data-action="share" data-id="${best.id}" type="button">Скопировать ссылку на товар</button>
        </div>
        <section class="alternatives" aria-labelledby="other-products">
          <h2 class="alternatives-title" id="other-products">Также могут подойти</h2>
          ${alternatives.map((p) => `<button type="button" class="alternative-card" data-action="alternative" data-id="${p.id}">
            <img src="${escapeHtml(p.image)}" alt="" loading="lazy">
            <span><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(formatPrice(p.priceByn))} · ${escapeHtml(p.tagline)}</small>${ranking[0].hasBudgetMatch && !p.withinBudget ? '<small class="over-budget">Вне выбранного бюджета</small>' : ''}</span><span class="arrow" aria-hidden="true">→</span></button>`).join('')}
        </section>
        <div class="detail-actions">
          ${!ownTopPick ? '<button type="button" class="outline-button" data-action="primary-result">Вернуться к основной рекомендации</button>' : ''}
          <button type="button" class="outline-button" data-action="review">Изменить ответы</button>
          <button type="button" class="text-button" data-action="restart">Пройти опрос заново ↻</button>
        </div>
        <p class="result-footnote">Цены указаны по предоставленным данным и могут измениться. Наличие и актуальную стоимость уточняйте перед покупкой. Сервис не является диагностикой состояния волос.</p>
      </div>`;
  }

  function renderProduct() {
    const product = PRODUCTS.find((p) => p.id === state.productId);
    if (!product) { state.screen = 'quiz'; renderQuiz(); return; }
    app.innerHTML = `
      <article class="product-view">
        <button type="button" class="back-button product-back" data-action="leave-product">← Вернуться</button>
        <span class="product-category">${escapeHtml(product.category)} маска</span>
        <h1 class="product-heading">${escapeHtml(product.name)}</h1>
        <img class="product-photo" src="${escapeHtml(product.image)}" alt="${product.imageIsIllustration ? 'Схематичное изображение упаковки' : 'Фото упаковки'} ${escapeHtml(product.name)}">
        ${product.imageIsIllustration ? '<p class="result-footnote">Схематичная иллюстрация товара, не официальная фотография.</p>' : ''}
        <div class="product-meta"><span class="pill pill-price">${escapeHtml(formatPrice(product.priceByn))}</span><span class="pill">${escapeHtml(product.tagline)}</span><span class="pill">${product.volumeMl ? 'Объём ' + product.volumeMl + ' мл' : 'Объём уточняется'}</span></div>
        <h2>Для каких потребностей</h2><p>${escapeHtml(product.concerns)}</p>
        <h2>Ожидаемый результат</h2><p>${escapeHtml(product.effect)}</p>
        <h2>Цена и наличие</h2><p><strong>${escapeHtml(formatPrice(product.priceByn))}</strong> — стоимость по предоставленным данным. Актуальную цену и наличие уточняйте у продавца.</p>
        <h2>Состав и применение</h2><p>Полный состав и инструкция по применению в исходных материалах отсутствуют. Проверьте эти сведения на упаковке или в официальной карточке товара.</p>
        <div class="detail-actions">
          <button type="button" class="primary-button" data-action="leave-product">${state.returnScreen === 'result' ? 'К моей рекомендации' : 'К подбору маски'} <span aria-hidden="true">→</span></button>
          <button type="button" class="outline-button" data-action="share" data-id="${product.id}">Скопировать ссылку на эту карточку</button>
        </div>
      </article>`;
  }

  function render(shouldScroll = true) {
    if (state.screen === 'product') renderProduct();
    else if (state.screen === 'result') renderResult();
    else renderQuiz();
    save();
    if (shouldScroll) jumpToTop();
  }
  function reset() { state = freshState(); render(); }
  function goToProduct(id) {
    if (!PRODUCTS.some((p) => p.id === id)) return;
    state.returnScreen = state.screen === 'result' ? 'result' : 'quiz';
    state.screen = 'product'; state.productId = id;
    render();
  }
  function finishStep() {
    const q = QUESTIONS[state.step];
    const v = state.answers[q.key];
    const valid = q.multiple ? Array.isArray(v) && v.length > 0 : Boolean(v);
    if (!valid) { $('#field-error').hidden = false; $('.options input')?.focus(); return; }
    if (state.step < 4) { state.step += 1; state.screen = 'quiz'; }
    else { state.screen = 'result'; state.alternateId = null; }
    render();
  }
  async function copyLink(id) {
    const url = new URL(location.pathname, location.href);
    url.searchParams.set('product', id);
    const toCopy = url.href;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('No clipboard API');
      await navigator.clipboard.writeText(toCopy);
      showToast('Ссылка на карточку скопирована');
    } catch {
      const input = document.createElement('textarea');
      input.value = toCopy; input.style.position = 'fixed'; input.style.opacity = '0';
      document.body.appendChild(input); input.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* */ }
      input.remove();
      showToast(ok ? 'Ссылка скопирована' : 'Не удалось скопировать: откройте страницу через HTTPS');
    }
  }

  app.addEventListener('change', (event) => {
    const input = event.target.closest('input[data-answer]');
    if (!input) return;
    const q = QUESTIONS[state.step];
    if (input.dataset.answer !== q.key) return;
    if (q.multiple) {
      state.answers[q.key] = [...app.querySelectorAll(`input[name="${q.key}"]:checked`)].map((el) => el.value);
    } else state.answers[q.key] = input.value;
    $('#field-error').hidden = true;
    save();
  });
  app.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    if (action === 'next') finishStep();
    if (action === 'previous') { state.step = Math.max(0, state.step - 1); render(); }
    if (action === 'product') goToProduct(id);
    if (action === 'leave-product') { state.screen = state.returnScreen === 'result' && !anyAnswerMissing() ? 'result' : 'quiz'; render(); }
    if (action === 'share') copyLink(id);
    if (action === 'alternative') { state.alternateId = id; state.screen = 'result'; render(); }
    if (action === 'primary-result') { state.alternateId = null; render(); }
    if (action === 'review') { state.screen = 'quiz'; state.step = 4; render(); }
    if (action === 'restart') reset();
  });

  function openDialog(dialog) { if (!dialog.open) dialog.showModal(); }
  function buildCatalog() {
    $('#catalog-list').innerHTML = PRODUCTS.map((p) => `
      <button type="button" class="catalog-item" data-product-id="${p.id}">
        <img src="${escapeHtml(p.image)}" alt="" loading="lazy">
        <span><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.category)} · ${escapeHtml(formatPrice(p.priceByn))}</small></span>
        <span aria-hidden="true">→</span>
      </button>`).join('');
  }
  $('#open-menu').addEventListener('click', () => openDialog(menuDialog));
  $('#open-catalog').addEventListener('click', () => openDialog(catalogDialog));
  $('#brand-link').addEventListener('click', (event) => { event.preventDefault(); state.screen = 'quiz'; render(); });
  $('#about-start').addEventListener('click', () => { aboutDialog.close(); state.screen = 'quiz'; render(); });
  for (const dialog of [menuDialog, catalogDialog, aboutDialog]) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
      if (event.target.closest('[data-dialog-close]')) dialog.close();
    });
  }
  menuDialog.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-menu-action]');
    if (!btn) return;
    menuDialog.close();
    const target = btn.dataset.menuAction;
    if (target === 'quiz') { state.screen = 'quiz'; render(); }
    if (target === 'catalog') openDialog(catalogDialog);
    if (target === 'about') openDialog(aboutDialog);
  });
  catalogDialog.addEventListener('click', (event) => {
    const button = event.target.closest('[data-product-id]');
    if (!button) return;
    catalogDialog.close();
    goToProduct(button.dataset.productId);
  });
  buildCatalog();
  render(false);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
