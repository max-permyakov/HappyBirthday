# С днём рождения, Ира! 🐾

Одностраничный сайт-открытка: поздравление, письмо в конверте, шесть пожеланий,
интерактивный французский бульдог Чарли, торт со свечами и конфетти.
Без фреймворков и сборки —
чистые HTML/CSS/JS, шрифты и иллюстрации лежат локально, поэтому сайт работает
и без интернета.

## 🌐 Живая ссылка

**https://max-permyakov.github.io/HappyBirthday/**

Репозиторий: https://github.com/max-permyakov/HappyBirthday
(деплой автоматический: пуш в `main` → GitHub Actions → GitHub Pages).

## Локальный запуск

```powershell
.\start.bat            # просто открыть index.html
```

или через локальный сервер (пути ведут себя как в проде):

```powershell
npx serve public
# либо
python -m http.server 5500 -d public
```

## Структура

```
public/                 # готовый сайт (это и деплоится)
  index.html
  favicon.svg
  assets/css/style.css
  assets/js/app.js
  assets/fonts/*.woff2   # Unbounded, Nunito, Caveat (кириллица + латиница)
  assets/img/*.svg       # иллюстрации: Чарли и торт (нарисованы вручную)
.github/workflows/deploy.yml   # автодеплой на GitHub Pages
wrangler.toml           # альтернатива: Cloudflare Pages (как в ShadowBot)
```

## Другие варианты деплоя

### Cloudflare Pages (как ShadowBot)

```powershell
npx wrangler login
npx wrangler pages project create happy-birthday-ira --production-branch main
npx wrangler pages deploy public --project-name happy-birthday-ira --branch main
# → https://happy-birthday-ira.pages.dev
```

### Telegram Mini App

Сайт статический, отдельный бот не нужен — достаточно привязать ссылку:

1. BotFather → `/newapp` (или `/setmenubutton` у бота) → URL сайта.
2. Открывается на весь экран: в `app.js` вызываются `Telegram.WebApp.ready()/expand()`
   и подстраиваются цвета шапки. Скрипт Telegram грузится не блокируя страницу,
   поэтому открытка работает и там, где `telegram.org` недоступен.

Кнопка «Поделиться открыткой» использует нативный `navigator.share` — в Telegram
это откроет выбор чата, в браузере скопирует ссылку.

### Красивый адрес (опционально)

- Cloudflare → Workers & Pages → проект → **Custom domains** → свой домен.
- Либо поддомен через [is-a.dev](https://github.com/is-a-dev/register):
  `domains/<имя>.json` с `"CNAME": "<проект>.pages.dev"`.

## Что внутри

| Блок | Что делает |
|---|---|
| Hero | имя, поздравление, Чарли с тортом, кнопка «Открыть открытку» |
| Конверт | по клику открывается письмо с тёплым текстом |
| Пожелания | шесть карточек с ироничными и нежными пожеланиями |
| Чарли | кликабельный бульдог, считает поглаживания, говорит фразы, в конце — конфетти |
| Торт | пять свечей, задуваются по одной или все сразу, «желание принято» |
| Финал | «Ещё конфетти», шеринг, секретная лапка в футере (5 кликов) |

## Что можно быстро поменять

| Что | Где |
|---|---|
| Имя и тексты поздравления | `public/index.html` (hero и блок `id="letter"`) |
| Пожелания | `public/index.html` → список `.wishes` |
| Цвета | `public/assets/css/style.css` → `:root` |
| Фразы Чарли | `public/assets/js/app.js` → `PET_LINES` |
| Количество свечей | `public/assets/js/app.js` → `CANDLE_COUNT` |
| Звуки | `public/assets/js/app.js` → объект `sound` (синтез, без файлов) |

Доступность: есть `prefers-reduced-motion`, видимый фокус, `aria-live` для
статусов, кнопки вместо div'ов, alt-тексты у иллюстраций. Звук по умолчанию
включён, но его можно выключить кнопкой в шапке (выбор запоминается).

## Лицензия

Личный проект-поздравление. Иллюстрации нарисованы специально для этой открытки.
