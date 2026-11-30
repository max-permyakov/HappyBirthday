# С днём рождения, Ира! 🐾

Одностраничный сайт-открытка: поздравления, письмо в конверте, пожелания,
интерактивный мопс, торт со свечами и конфетти. Без фреймворков — чистые
HTML/CSS/JS, всё работает офлайн (шрифты и иллюстрации лежат локально).

```
public/                 # готовый сайт (то, что деплоится)
  index.html
  favicon.svg
  assets/css/style.css
  assets/js/app.js
  assets/fonts/*.woff2   # Unbounded, Nunito, Caveat (кириллица + латиница)
  assets/img/*.svg       # иллюстрации мопсов (нарисованы вручную)
```

## Локальный запуск

```powershell
npx serve public          # или: python -m http.server 5500 -d public
```

Открыть `http://localhost:3000` (serve) или `http://localhost:5500`.

Просто открыть `public/index.html` двойным кликом тоже можно, но лучше через
локальный сервер — так пути `/assets/...` ведут себя так же, как в проде.

## Деплой: Cloudflare Pages (как ShadowBot)

Проект уже настроен как config-as-code: `wrangler.toml` указывает на `public`
как папку сборки, поэтому никакой сборки не нужно.

```powershell
# первый раз
npx wrangler login
npx wrangler pages project create happy-birthday-ira --production-branch main

# деплой
npx wrangler pages deploy public --project-name happy-birthday-ira --branch main
# → https://happy-birthday-ira.pages.dev
```

Дальше — просто повторять последнюю команду после правок.

### Красивый адрес (опционально)

1. Cloudflare → Workers & Pages → проект → **Custom domains** → добавить свой
   домен (например, `ira.<твой-домен>`); CNAME на `happy-birthday-ira.pages.dev`
   создастся сам, если домен в Cloudflare.
2. Либо поддомен через [is-a.dev](https://github.com/is-a-dev/register):
   файл `domains/<имя>.json` с `"CNAME": "happy-birthday-ira.pages.dev"`.

## Деплой: Telegram Mini App (как ShadowBot)

Отдельного бота не нужно — сайт статический. Достаточно привязать ссылку:

1. BotFather → `/newapp` (или `/setmenubutton` у существующего бота) →
   URL `https://happy-birthday-ira.pages.dev`.
2. Открывается внутри Telegram на весь экран: в `app.js` уже вызываются
   `Telegram.WebApp.ready()/expand()` и подстраиваются цвета шапки.

Кнопка «Поделиться открыткой» использует нативный `navigator.share` — в
Telegram это откроет выбор чата.

## Деплой: GitHub Pages

```powershell
# из корня репозитория
git init
git add .
git commit -m "Birthday card for Ira"
git branch -M main
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

Settings → Pages → Source: **Deploy from a branch** → `main` / `/public`.
Сайт будет на `https://<user>.github.io/<repo>/`.

> Внимание: при деплое в подпапку (`/<repo>/`) абсолютные пути `/assets/...`
> не найдут файлы. Для GitHub Pages удобнее деплоить содержимое `public`
> в отдельную ветку `gh-pages` (тогда пути работают) — или собирать сайт
> в корень репозитория. Cloudflare Pages / Telegram-вариант этого нюанса
> не имеют.

## Что можно быстро поменять

| Что | Где |
|---|---|
| Текст письма | `public/index.html` → блок `id="letter"` |
| Пожелания | `public/index.html` → список `.wishes` |
| Цвета | `public/assets/css/style.css` → `:root` |
| Фразы мопса при поглаживании | `public/assets/js/app.js` → `PET_LINES` |
| Количество свечей | `public/assets/js/app.js` → `CANDLE_COUNT` |
