# Фронтенд KEP.uz

[English](README.md) · [O‘zbekcha](README.uz.md) · **Русский**

[![Редактор KEP.uz и принятое решение на KEPLang](docs/images/kep-workspace.webp)](https://kep.uz/)

[KEP.uz](https://kep.uz/) · [Запустить код](https://kep.uz/playground) · [KEPLang](https://lang.kep.uz/) · [Как проверяются решения](https://github.com/archon1999/engineering-portfolio/blob/main/projects/kep.md)

На KEP.uz можно изучать программирование, решать задачи и участвовать в соревнованиях. В этом репозитории находится React-приложение с редактором кода, историей посылок, турнирной таблицей и учебными материалами.

## Как проходит отправка решения

| Действие | Где смотреть в коде |
| --- | --- |
| Открыть задачу и написать решение | [Страница задачи](src/modules/problems/ui/pages/ProblemDetailPage) |
| Запустить свой тест или отправить решение | [`runProblemCustomTest` и `submitProblemSolution`](src/modules/problems/application/mutations.ts) |
| Узнать результат и посмотреть предыдущие попытки | [История посылок](src/modules/problems/ui/pages/ProblemsAttemptsPage) |
| Сравнить результаты участников | [Турнирная таблица](src/modules/contests/ui/pages/ContestStandingsPage) |

Проверка решений идёт на сервере. Чтобы попробовать редактор без локальной установки, откройте [песочницу](https://kep.uz/playground) и выберите [KEPLang](https://lang.kep.uz/). Эта строка выведет `5`.

```text
chiqar(2 + 3);
```

## Локальный запуск

Установите Node.js **22.12 или новее** и npm. Для отправки решений и получения обновлений в реальном времени нужен доступ к работающему бэкенду KEP.uz. Выполните команды из корня проекта.

```sh
cp .env.example .env.local
npm ci --legacy-peer-deps
npm run dev
```

Откройте [localhost:4200](http://localhost:4200). Параметры подключения задаются в `.env.local` по образцу [.env.example](.env.example). После изменения настроек перезапустите Vite.

| Переменная | Назначение |
| --- | --- |
| `VITE_API_URL` | Адрес REST API, например `http://localhost:8000/api` |
| `VITE_WS_URL` | Адрес WebSocket, например `ws://localhost:8000/ws/` |
| `VITE_DEV_API_PROXY` | Укажите `true`, чтобы направить запросы через локальный прокси Vite. |
| `VITE_BASIC_AUTH_LOGIN`, `VITE_BASIC_AUTH_PASSWORD` | Необязательные параметры локального прокси. По умолчанию оставьте пустыми. |

Значения `VITE_*` могут попасть в браузер. Не храните в них пароли от рабочих сервисов и закрытые ключи.

## Структура проекта

- [`src/app`](src/app) — маршруты, макеты страниц, темы и переводы.
- [`src/modules`](src/modules) — функциональные модули. В [problems](src/modules/problems) слой `ui` отображает страницу, `application` управляет запросами, `domain` описывает типы, а `data-access` преобразует ответы API.
- [`src/shared`](src/shared) — общие компоненты, хуки и средства работы с API. Правила использования Material UI 7 описаны в [руководстве по дизайну](docs/design-system.md).
- [`src/assets`](src/assets) — изображения и другие статические файлы.

## Проверка изменений

```sh
npm run lint
npm run typecheck
npm run test:unit
```

Команда `npm run check:release` запускает проверки и тесты, собирает приложение, проверяет размер сборки, отложенную загрузку страниц и SEO-документы, а также выполняет аудит npm. Посмотреть собранное приложение можно через `npm run preview`.

<details>
<summary>Генерация клиента API и публикация</summary>

После изменения схемы OpenAPI проверьте [настройки Orval](orval.config.ts) и выполните `npm run orval:gen-api`. Не редактируйте [сгенерированный код](src/shared/api/orval/generated) вручную.

[GitHub Actions](.github/workflows/deploy.yaml) проверяет запросы на слияние в ветку `production`. После отправки изменений в эту ветку успешная сборка запускает развёртывание на сервере. Образец открытых параметров находится в [.env.production.example](.env.production.example).

</details>
