/* Прозрачная, изменяемая балльная схема (не медицинская диагностика). */
(function (root) {
  'use strict';
  const data = root.TASHE_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
  const { PRODUCTS } = data;
  const HAIR = {
    dry:     { hydration: 8, nutrition: 5, recovery: 1 },
    damaged: { recovery: 6, nutrition: 5, hydration: 1 },
    colored: { color: 9, recovery: 3, nutrition: 1 },
    fine:    { hydration: 3, shine: 3, recovery: 2 },
    curly:   { hydration: 5, nutrition: 5 },
    normal:  { shine: 5, hydration: 2 },
    oily:    { shine: 4, hydration: 2 }
  };
  const GOALS = {
    hydration: { hydration: 9, nutrition: 2 },
    nutrition: { nutrition: 9, hydration: 2 },
    recovery:  { recovery: 7, nutrition: 9 },
    smoothing: { nutrition: 7, shine: 6 },
    strength:  { recovery: 9, nutrition: 2 },
    shine:     { shine: 9, color: 3, nutrition: 2 }
  };

  // Границы интервалов: до 20 включительно; от 20 до 30 включительно; более 30.
  // При отсутствии товаров в выбранном диапазоне показываем лучший вариант
  // по потребностям и предупреждаем об отсутствии подходящей цены.
  function matchesBudget(price, budget) {
    if (!Number.isFinite(price)) return false;
    if (budget === 'under20') return price <= 20;
    if (budget === '20to30') return price >= 20 && price <= 30;
    if (budget === 'over30') return price > 30;
    return true;
  }

  function rankProducts(answers, products = PRODUCTS) {
    if (!answers || !answers.hair || !Array.isArray(answers.goals) || !answers.goals.length) {
      throw new Error('Для подбора нужны тип волос и ожидаемый результат.');
    }
    const hasBudgetMatch = Boolean(answers.budget) && products.some((p) => matchesBudget(p.priceByn, answers.budget));
    return products.map((product, index) => {
      let score = 0;
      const add = (weights) => { score += (weights || {})[product.id] || 0; };
      add(HAIR[answers.hair]);
      for (const goal of answers.goals) add(GOALS[goal]);
      // Дополнительные свойства учитываются только при наличии основания.
      if ((answers.extras || []).includes('scent') && product.id === 'hydration') score += 2;
      if (answers.volume === 'large' && product.volumeMl != null && product.volumeMl >= 400) score += 4;
      if (answers.volume === 'small' && product.volumeMl != null && product.volumeMl <= 300) score += 4;
      const withinBudget = matchesBudget(product.priceByn, answers.budget);
      return { product, score, index, withinBudget };
    }).sort((a, b) => {
      // Стоимость — приоритетный фильтр, если в наличии есть позиции нужного диапазона.
      if (hasBudgetMatch && a.withinBudget !== b.withinBudget) return Number(b.withinBudget) - Number(a.withinBudget);
      return b.score - a.score || a.index - b.index;
    }).map(({ product, score, withinBudget }) => ({ ...product, score, withinBudget, hasBudgetMatch }));
  }

  function findBest(answers, products) {
    return rankProducts(answers, products)[0];
  }

  root.TASHE_ENGINE = { rankProducts, findBest, matchesBudget };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { rankProducts, findBest, matchesBudget };
  }
})(typeof window !== 'undefined' ? window : globalThis);
