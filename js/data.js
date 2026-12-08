/*
 * Данные прототипа по таблице 1.1, предоставленной пользователем.
 * Цены 5 масок внесены по данным, предоставленным пользователем.
 * Фотографии 5 масок также предоставлены пользователем; доступность и цены могут меняться.
 */
(function (root) {
  'use strict';

  const QUESTIONS = [
    {
      key: 'hair',
      title: 'Для какого типа или состояния волос Вы выбираете маску?',
      hint: 'Выберите один вариант:',
      multiple: false,
      options: [
        { value: 'dry', label: 'Сухие' },
        { value: 'damaged', label: 'Повреждённые' },
        { value: 'colored', label: 'Окрашенные' },
        { value: 'fine', label: 'Тонкие' },
        { value: 'curly', label: 'Вьющиеся' },
        { value: 'normal', label: 'Нормальные' },
        { value: 'oily', label: 'Жирные' }
      ]
    },
    {
      key: 'goals',
      title: 'Какого результата Вы ожидаете от применения маски?',
      hint: 'Выберите один или несколько вариантов:',
      multiple: true,
      options: [
        { value: 'hydration', label: 'Увлажнение' },
        { value: 'nutrition', label: 'Питание' },
        { value: 'recovery', label: 'Восстановление' },
        { value: 'smoothing', label: 'Разглаживание' },
        { value: 'strength', label: 'Укрепление' },
        { value: 'shine', label: 'Блеск' }
      ]
    },
    {
      key: 'extras',
      title: 'Какие дополнительные характеристики для Вас важны?',
      hint: 'Выберите один или несколько вариантов:',
      multiple: true,
      options: [
        { value: 'ingredients', label: 'Состав' },
        { value: 'exclude', label: 'Без определённых компонентов' },
        { value: 'scent', label: 'Аромат' },
        { value: 'texture', label: 'Консистенция' },
        { value: 'packaging', label: 'Удобство упаковки' }
      ]
    },
    {
      key: 'volume',
      title: 'Имеет ли для Вас значение объём упаковки?',
      hint: 'Выберите один вариант:',
      multiple: false,
      options: [
        { value: 'small', label: 'Предпочитаю небольшой объём' },
        { value: 'large', label: 'Предпочитаю большой объём' },
        { value: 'any', label: 'Не имеет значения' }
      ]
    },
    {
      key: 'budget',
      title: 'Какой ценовой диапазон Вы рассматриваете?',
      hint: 'Выберите один вариант:',
      multiple: false,
      options: [
        { value: 'under20', label: 'До 20 BYN' },
        { value: '20to30', label: '20–30 BYN' },
        { value: 'over30', label: 'Более 30 BYN' }
      ]
    }
  ];

  const PRODUCTS = [
    {
      id: 'hydration',
      category: 'Увлажняющая',
      shortName: 'Ягодный брауни',
      name: 'Увлажняющая маска TaShé «Ягодный брауни»',
      tagline: 'Для мягкости и увлажнения',
      concerns: 'Сухость, жёсткость и потеря мягкости.',
      effect: 'Больше эластичности и ощущения комфорта.',
      hairLine: 'Для сухих и жёстких волос',
      primaryEffect: 'увлажнение и мягкость',
      image: 'assets/berry-brownie.webp',
      imageIsIllustration: false,
      volumeMl: null,
      priceByn: 24,
      accent: '#e57e87'
    },
    {
      id: 'nutrition',
      category: 'Питательная',
      shortName: 'Nutrition',
      name: 'Маска-реставратор TaShé Nutrition',
      tagline: 'Питательный уход',
      concerns: 'Пористость, пушение и ощущение «соломы».',
      effect: 'Гладкость, мягкость и более ухоженный вид.',
      hairLine: 'Для сухих и повреждённых волос',
      primaryEffect: 'питание, мягкость и восстановительный уход',
      image: 'assets/nutrition.webp',
      imageIsIllustration: false,
      volumeMl: 500,
      priceByn: 30,
      accent: '#ed626d'
    },
    {
      id: 'recovery',
      category: 'Восстанавливающая',
      shortName: 'Intense Recovery',
      name: 'Восстанавливающая маска Intense Recovery',
      tagline: 'Уход за повреждёнными волосами',
      concerns: 'Ломкость и повреждения после окрашивания и укладок.',
      effect: 'Визуально более плотное, дисциплинированное полотно волос.',
      hairLine: 'Для ломких и повреждённых волос',
      primaryEffect: 'восстанавливающий уход',
      image: 'assets/intense-recovery.webp',
      imageIsIllustration: false,
      volumeMl: 500,
      priceByn: 30,
      accent: '#a5829c'
    },
    {
      id: 'shine',
      category: 'Для блеска',
      shortName: 'Sultans Bliss',
      name: 'Маска TaShé Sultans Bliss',
      tagline: 'Сияние и гладкость',
      concerns: 'Тусклость и шероховатая поверхность волос.',
      effect: 'Сияние и более гладкое отражение света.',
      hairLine: 'Для тусклых волос',
      primaryEffect: 'блеск и гладкость',
      image: 'assets/sultans-bliss.webp',
      imageIsIllustration: false,
      volumeMl: 250,
      priceByn: 17.9,
      accent: '#cfaa7f'
    },
    {
      id: 'color',
      category: 'Для окрашенных',
      shortName: 'Wow Hair Mask',
      name: 'Маска TaShé Professional × Frambini Wow Hair Mask',
      tagline: 'Уход за окрашенными волосами',
      concerns: 'Быстро тускнеющий цвет и сухость.',
      effect: 'Поддержка мягкости, блеска и качества цвета.',
      hairLine: 'Для окрашенных волос',
      primaryEffect: 'мягкость, блеск и уход за цветом',
      image: 'assets/wow-hair-mask.webp',
      imageIsIllustration: false,
      volumeMl: null,
      priceByn: 29.7,
      accent: '#be8cae'
    }
  ];

  root.TASHE_DATA = { QUESTIONS, PRODUCTS };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { QUESTIONS, PRODUCTS };
  }
})(typeof window !== 'undefined' ? window : globalThis);
