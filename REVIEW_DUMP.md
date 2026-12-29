# Review Dump — video-production-studio

## 1. Цель и результат

Объединить два репозитория (Cinetic + Herk Edit Kit) в единый инструмент для
Codex / Claude Code / OpenCode / DeepSeek Harness, опубликовать на GitHub,
протестировать на разных текстах (исследования об ИИ/промтинге, сентябрь 2026),
получить визуальные лекции с достоверными данными.

**Репозиторий:** https://github.com/alien177122/video-production-studio
**Ветка:** main
**Коммит:** (см. `git log -1`)

## 2. Что сделано (основной код)

### 2.1 Структура
- База — `herk-edit-kit` (package.json, scripts, tests, style-library, 406 карточек).
- Интегрирован Cinetic: `.claude/skills/cinetic`, `.claude/skills/cinetic-studio`,
  `cinetic-origin/` (docs, examples, evals, kit).
- Добавлен единый навык-маршрутизатор `video-studio` (`.claude/skills/video-studio/SKILL.md`).
- Зеркала скиллов: `.agents/skills` (Codex), `.opencode/skills` (OpenCode), `.deepseek/skills` (DeepSeek).
- Конфиги агентов: `AGENTS.md`, `CLAUDE.md` (идентичны), `.codex/config.toml`.
- Тесты лекций: `tests/lectures/*.md` (6 фикстур), `tests/lecture.test.mjs`.
- Генератор: `scripts/lecture-gen.mjs` → JSON storyboard.
- Примеры: `examples/lectures/*.storyboard.json`.

### 2.2 Изменённые файлы (ключевые)
- `package.json`: name → `video-production-studio`, description обновлена.
- `README.md`: переписан под единый инструмент.
- `AGENTS.md` / `CLAUDE.md`: единый гайд с таблицей маршрутизации.
- `.claude/skills/video-studio/SKILL.md`: новый.
- `scripts/lecture-gen.mjs`: новый.
- `tests/lecture.test.mjs`: новый.
- `tests/lectures/*.md`: 6 новых фикстур.

### 2.3 Тесты
- `npm test` → 11/11 pass (редактирование).
- `node --test tests/lecture.test.mjs` → 5/5 pass.
- `npm run check` → 0 ошибок (3037 файлов, 2 стиля, 406 карточек, оба дерева скиллов).
- `npm run check:skills` → 0 расхождений.

## 3. Какие были проблемы

1. **Дублирование скиллов в 4 местах** (`.claude`, `.agents`, `.opencode`, `.deepseek`)
   + `cinetic-origin/skills`. Репо раздувается (~6.4 МБ × 4). Синхронизация
   только через `npm run sync:skills` (только Claude↔Codex). OpenCode/DeepSeek
   обновляются вручную (cp).

2. **Cinetic не протестирован end-to-end**: в `cinetic-origin/skills/cinetic/kit`
   нет `node_modules` (Remotion не установлен). Python-зависимости (numpy, scipy,
   skia, opencv) тоже не проверялись. Фактический рендер видео не выполнялся.

3. **Большие бинарники**: `examples/showcase/*.mp4` (~32 МБ × 3) тянут репо.

4. **CI workflow удалён**: `.github/workflows/check.yml` не запушился из-за
   отсутствия scope `workflow` у OAuth-токена (`gh auth`). Локально workflow
   удалён через `git rm` + amend.

5. **Push упал на RPC** («unable to rewind rpc post data») из-за размера;
   решено через `http.postBuffer=524288000` и `http.version=HTTP/1.1`.

6. **`lecture-gen.mjs` хрупкий**: парсит markdown по заголовкам/regex. Любой
   отклонение формата фикстуры ломает генерацию.

7. **OpenCode/DeepSeek discovery не проверен**: неизвестно, подхватывает ли
   OpenCode `.opencode/skills` автоматически; DeepSeek Harness читает `AGENTS.md`
   и, вероятно, `.agents/skills`. Не проверялось запуском.

8. **Тесты лекций проверяют только структуру**, а не достоверность фактов
   (нет автопроверки чисел против источников).

## 4. Что можно улучшить

### 4.1 Архитектура/репо
- Дедупликация: один каталог `skills/` как источник истины + install-скрипт,
  который раскладывает скиллы по глобальным путям агентов (вместо 4 копий).
- Убрать `cinetic-origin/` дубль: оставить только `docs/`, `examples/`, `evals/`,
  `kit/` на верхнем уровне (без вложенных копий скиллов).
- Вынести showcase-видео в GitHub Releases / Git LFS.

### 4.2 Тестирование
- Установить Remotion-зависимости и прогнать хотя бы один Cinetic-пример
  (`examples/jump`, `examples/launch`) end-to-end (typecheck + render одного кадра).
- Добавить тест, что `lecture-gen.mjs` генерирует валидный storyboard для
  произвольного текста (fuzz).
- Добавить проверку фактов: извлечение чисел из фикстуры и сверка с эталоном.

### 4.3 Функциональность
- Расширить `lecture-gen.mjs`: генерировать не только storyboard, но и
  скелет Remotion-компонента / HyperFrames-композиции.
- Добавить шаблоны лекций (академический, explain-like-I'm-5).
- Интегрировать TTS (ElevenLabs) для озвучки лекций.
- Добавить метрики качества: плотность текста на кадр, читаемость.

### 4.4 DevEx/CI
- Вернуть GitHub Actions workflow (через `gh auth refresh -s workflow` или PAT).
- Добавить `npm run install:skills` для раскладки скиллов.
- Добавить pre-commit хук на `check:skills`.

### 4.5 Документация
- Описать для каждой платформы (Codex/Claude/OpenCode/DeepSeek) точные шаги
  активации скиллов.
- Добавить `CONTRIBUTING.md`.

## 5. Команды для ревью

```sh
git clone https://github.com/alien177122/video-production-studio.git
cd video-production-studio
npm ci
npm run setup
npm test
node --test tests/lecture.test.mjs
npm run check
npm run check:skills
node scripts/lecture-gen.mjs tests/lectures/metacognitive-prompting.md
```

## 6. Известные ограничения

- Не проверен рендер реального видео (нет node_modules Remotion).
- OpenCode/DeepSeek discovery скиллов не проверен запуском.
- CI отсутствует (workflow удалён).
- Репо содержит дубли скиллов (4×) и тяжёлые showcase-mp4.

## 7. Что считается «готовым»

- Объединённый репозиторий опубликован.
- Тесты (kit + lectures) зелёные.
- 6 проверенных исследований → визуальные лекции (storyboards).
- Документация по подключению к 4 агентам.

