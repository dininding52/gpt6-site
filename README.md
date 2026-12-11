# GPT-6 — Four Worlds

Информационный сайт о моделях Astra, Sol, Terra и Luna.

## Запуск

```bash
npm install
npm run dev
```

Откройте http://localhost:3000. Для production-сборки используйте `npm run build` и `npm start`.

## Структура

- `app/page.tsx` — кинематографичная главная и выбор моделей.
- `components/HeroScroll.tsx` — прокручиваемый split-переход на GSAP ScrollTrigger и Lenis.
- `components/CelestialCanvas.tsx` — процедурные вращающиеся сферы с локальными текстурами.
- `app/models/[slug]/page.tsx` — общая страница четырёх моделей.
- `lib/models.ts` — единый источник версий, цен, контекста и текстов.

## Данные и источники

Цены указаны в USD за 1M токенов, стандартная обработка, декабрь 2026. Проверяйте актуальность в [документации OpenAI](https://developers.openai.com/api/docs/pricing). Другие источники перечислены на странице «О проекте».

Солнце, Земля и Луна отображаются из локальных GLB-моделей в `public/models`, загруженных из [vodkashot-star/solar-system](https://github.com/vodkashot-star/solar-system). Репозиторий распространяется по MIT; файл лицензии включён рядом с моделями. Автор указывает NASA 3D Resources как источник моделей и встроенных изображений NASA (общественное достояние). Draco-декодер хранится локально в `public/draco`, чтобы GLB загружались без обращения к внешнему CDN. Источники и атрибуция — в `public/credits.txt`.
