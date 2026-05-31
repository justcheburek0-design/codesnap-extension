# CodeSnap — Dev Snippet Manager

> 🦉 Chrome extension for capturing, organizing, and exporting code snippets from any website

![CodeSnap](https://img.shields.io/badge/CodeSnap-v1.0.0-purple)
![License](https://img.shields.io/badge/license-MIT-green)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue)
![React](https://img.shields.io/badge/React-18-61dafb)

## 🎯 Что это

CodeSnap — расширение Chrome для разработчиков, которое позволяет:

- **Захватывать** код с любого сайта (выделить текст → нажать кнопку)
- **Организовывать** по тегам, языкам, источникам
- **Искать** по содержимому, тегам, языку
- **Экспортировать** в JSON, Markdown, HTML, CSV
- **Подсвечивать синтаксис** для 35+ языков

## 🚀 Установка

### Из исходного кода (Developer Mode)

```bash
# Клонировать репозиторий
git clone https://github.com/yourusername/codesnap-extension.git
cd codesnap-extension

# Установить зависимости
npm install

# Собрать проект
npm run build

# Загрузить в Chrome:
# 1. Откройте chrome://extensions/
# 2. Включите "Developer mode"
# 3. Нажмite "Load unpacked"
# 4. Выберите папку dist/
```

### Запуск в режиме разработки

```bash
npm install
npm run dev    # Сборка с watch-режимом
```

## 📋 Использование

### Захват кода с веб-страницы
1. Выделите код на любой странице
2. Нажмите плавающую кнопку "📋 Сохранить код"
3. Или используйте контекстное меню (ПКМ → "Сохранить как код")
4. Или сочетание `Ctrl+Shift+S`

### Управление сниппетами
1. Нажмите на иконку расширения в панели Chrome
2. Просматривайте, редактируйте, удаляйте сниппеты
3. Используйте поиск и фильтры по языку/тегам
4. Добавляйте в избранное

### Экспорт данных
1. Откройте попап расширения
2. Перейдите в раздел "Импорт/Экспорт"
3. Выберите формат: JSON, Markdown, HTML, CSV, TXT

## 🛠️ Технологии

| Технология | Версия | Назначение |
|------------|--------|------------|
| TypeScript | 5.4 | Типизация |
| React | 18 | UI компоненты |
| TailwindCSS | 3.4 | Стилизация |
| Webpack | 5 | Сборка |
| PrismJS | 1.29 | Подсветка синтаксиса |
| Manifest V3 | — | Стандарт Chrome Extensions |

## 📁 Структура проекта

```
codesnap-extension/
├── manifest.json              # Манифест Chrome Extension
├── package.json               # Зависимости и скрипты
├── tsconfig.json              # Конфигурация TypeScript
├── webpack.config.cjs         # Конфигурация Webpack
├── tailwind.config.js         # Конфигурация TailwindCSS
├── postcss.config.js          # Конфигурация PostCSS
├── src/
│   ├── types.ts               # Типы и интерфейсы
│   ├── styles/
│   │   └── globals.css        # Глобальные стили + Tailwind
│   ├── utils/
│   │   ├── storage.ts         # StorageManager (CRUD)
│   │   ├── export.ts          # Экспорт/импорт/утилиты
│   │   └── language.ts        # Определение языка
│   ├── hooks/
│   │   └── useSnippets.ts     # React хуки
│   ├── components/
│   │   ├── PopupApp.tsx       # Главный компонент попапа
│   │   ├── SnippetList.tsx    # Список сниппетов
│   │   ├── SnippetEditor.tsx  # Редактор сниппета
│   │   ├── SnippetDetail.tsx  # Просмотр сниппета
│   │   ├── CodeBlock.tsx      # Подсветка синтаксиса
│   │   ├── SettingsPanel.tsx  # Настройки
│   │   ├── StatsPanel.tsx     # Статистика
│   │   ├── ImportExportPanel.tsx # Импорт/Экспорт
│   │   └── OptionsApp.tsx     # Страница настроек
│   ├── popup/
│   │   ├── index.tsx          # Точка входа попапа
│   │   └── popup.html         # HTML попапа
│   ├── content/
│   │   └── content-script.tsx # Контент-скрипт
│   ├── background/
│   │   └── service-worker.ts  # Сервисный воркер
│   └── options/
│       ├── index.tsx          # Точка входа настроек
│       └── options.html       # HTML настроек
├── __tests__/                 # Тесты
└── dist/                      # Сборка
```

## 🧪 Тестирование

```bash
# Запуск тестов
npm test

# Линтинг
npm run lint

# Проверка типов
npm run typecheck
```

## 🗺️ Roadmap

- [ ] Облачная синхронизация (Firebase/GitHub Gist)
- [ ] Интеграция с GitHub Gist
- [ ] Совместное использование сниппетов по ссылке
- [ ] AI-генерация описаний для сниппетов
- [ ] Поддержка VS Code (расширение-компаньон)

## 📄 Лицензия

MIT
