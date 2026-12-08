'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { QUESTIONS, PRODUCTS } = require('../js/data.js');
const { rankProducts, findBest, matchesBudget } = require('../js/recommend.js');

assert.equal(QUESTIONS.length, 5);
assert.equal(PRODUCTS.length, 5);
assert.deepEqual(QUESTIONS.map((q) => q.options.length), [7, 6, 5, 3, 3]);
assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, 5);
assert.deepEqual(PRODUCTS.map(p => p.priceByn), [24,30,30,17.9,29.7]);
PRODUCTS.forEach((p) => {
  assert.ok(fs.existsSync(path.resolve(__dirname, '..', p.image)), `Нет изображения ${p.image}`);
  assert.equal(p.imageIsIllustration, false);
});
assert.ok(matchesBudget(17.9, 'under20'));
assert.ok(!matchesBudget(24, 'under20'));
assert.ok(matchesBudget(30, '20to30')); // граничная цена 30 включительно
assert.ok(!matchesBudget(30, 'over30'));

const base = { hair: 'dry', goals: ['hydration'], extras: ['ingredients'], volume: 'any', budget: '20to30' };
assert.equal(findBest(base).id, 'hydration', 'Сухие волосы + увлажнение');
assert.equal(findBest({ ...base, hair: 'colored', goals: ['shine'] }).id, 'color', 'Окрашенные волосы + блеск');
assert.equal(findBest({ ...base, hair: 'damaged', goals: ['strength'], volume: 'any' }).id, 'recovery', 'Повреждённые + укрепление');
assert.equal(findBest({ ...base, hair: 'normal', goals: ['shine'], budget: 'under20' }).id, 'shine', 'Нормальные + блеск при бюджете до 20 BYN');
assert.equal(findBest({ ...base, hair: 'damaged', goals: ['recovery'], extras: ['ingredients', 'scent', 'packaging'], volume: 'large' }).id, 'nutrition', 'Сценарий из присланных макетов');
assert.equal(findBest({ ...base, hair: 'dry', goals: ['recovery'], budget: 'under20' }).id, 'shine', 'Цена строго приоритетна, если есть товар в бюджете');
assert.equal(findBest({ ...base, hair: 'normal', goals: ['shine'], budget: '20to30' }).id, 'color', 'Не предлагаем Sultans Bliss за 17,9 при выборе 20–30');
assert.equal(findBest({ ...base, budget: 'over30' }).hasBudgetMatch, false, 'Нет товаров более 30 BYN');
assert.ok(rankProducts({ ...base, budget: 'over30' }).every(p => p.withinBudget === false));
assert.equal(rankProducts(base).length, 5);
for (const ranked of rankProducts(base)) assert.ok(Number.isFinite(ranked.score));
assert.throws(() => rankProducts({}), /нужны тип волос/);
console.log('✓ Данные, фотографии, границы ценовых диапазонов и логика подбора проверены.');
