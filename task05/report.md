# Компоненты Vue.js и операции CRUD

Российский университет транспорта (МИИТ)

Институт железнодорожного транспорта

Кафедра «Интеллектуальное управление и информационная безопасность в высокоавтоматизированных транспортных системах»

по практическому заданию 05
по теме «Компоненты Vue.js и операции CRUD»
по дисциплине «Web-программирование»

Вариант 7
Информационная система гостиницы «Берег»

Выполнил:
студент группы ТКИ-541
Тумасян Тигран Аршакович

Проверил:
Сафронов Антон Игоревич

Москва 2026

## 1. Цель работы

Разработать на Vue 3 одностраничное приложение для сотрудников гостиницы. Реализовать создание, поиск, изменение и удаление записей через асинхронный слой доступа к localStorage.

## 2. Формулировка задачи

Индивидуальный вариант № 7 «Гостиница» предусматривает подбор номера по составу группы, бронирование и заселение. Для выбранной категории нужно показывать число свободных и занятых мест. Для номера важны число комнат, вместимость, холодильник, телевизор и бар. Сотруднику также нужен список постоянных гостей и их скидок.

Реализовать отдельные вкладки на компонентах Vue, выбирать записи через select, предусмотреть справку и обмен данными в JSON. Подготовить начальное наполнение, резервную копию и инструкцию по запуску через Vite.

## 3. Предметная область и правила расчёта

Одно размещение связывает номер с ответственным гостем. Сотрудник указывает даты и состав группы. Участники от 12 лет оплачивают полную долю. Детей младше 12 лет, проживающих с родителями, он записывает в отдельное поле. Данные в примере вымышлены.

Бронь и заселение занимают номер целиком. В статистике мест занята вся его вместимость, даже если кроватей больше, чем гостей. Если номер занят хотя бы одну ночь, он недоступен на весь запрошенный срок. День выезда свободен для нового заезда.

В приложении есть три категории номеров. Сначала сотрудник выбирает даты и категорию. Фильтры удобств и состава группы уточняют список предложений. Счётчики мест по категории при этом сохраняют смысл и показывают весь фонд выбранной категории.

### 3.1. Тариф и скидки

Ставки выбраны для учебного примера. Тариф за ночь складывается из базовой цены и доплат за характеристики номера. Цены указаны в рублях.

| № | Составляющая | Расчёт за ночь |
| --- | --- | --- |
| 1 | Базовая часть | 1 200 ₽ |
| 2 | Вместимость | 500 ₽ за каждое место |
| 3 | Число комнат | 700 ₽ за каждую комнату сверх первой |
| 4 | Категория | Стандарт — 0 ₽, комфорт — 600 ₽, люкс — 1 500 ₽ |
| 5 | Удобства | Холодильник — 200 ₽, телевизор — 150 ₽, бар — 350 ₽ |

Стоимость делится между участниками поровну. На долю ребёнка действует скидка 50 %. Затем ко всей сумме применяется скидка ответственного гостя. Положительная скидка от 1 до 30 % означает, что гость постоянный. Сервис округляет результат до целого рубля.

### 3.2. Пример для номера 203

Группа из двух взрослых и ребёнка занимает номер на две ночи. Ночь стоит 4 350 ₽. Без скидок сумма равна 8 700 ₽. Доля ребёнка составляет 2 900 ₽, из неё вычитается 1 450 ₽. Гостю 008 предоставлено ещё 10 % от 7 250 ₽. Итог к оплате составляет 6 525 ₽.

В карточке цена вычисляется заново по действующим параметрам номера и гостя. Изменение тарифа или скидки влияет и на расчёт для ранее созданной записи.

## 4. ER-диаграмма данных

Номер и гость могут участвовать в нескольких размещениях в разные даты. Каждое размещение ссылается ровно на один номер и одного ответственного гостя. Связи хранятся по UUID, поэтому изменение номера комнаты или псевдонима не нарушает их.

![Рисунок 1 – Связи номеров, гостей и размещений](diagrams/hotel-er.png)

При удалении справочной записи репозиторий повторно проверяет ссылки. Если хотя бы одно размещение использует номер или гостя, операция отклоняется. Такой запрет защищает историю проживания от случайного удаления вместе со справочной записью.

Интервалы пересекаются, если начало каждого наступает раньше конца другого. Репозиторий запрещает пересечение и по номеру, и по ответственному гостю. При изменении записи проверяется весь новый набор данных.

## 5. Соответствие переменных и методов

| № | Назначение | Имя в программе | Тип |
| --- | --- | --- | --- |
| 1 | Текущая вкладка и параметры из подбора | active, preset | number, object / null |
| 2 | Снимок данных приложения | db | object / null |
| 3 | Состояние запроса и его результат | busy, error, notice | boolean, string |
| 4 | Запуск операции и перечитывание хранилища | run(), refresh() | function |
| 5 | Период и состав группы | group | object |
| 6 | Категория и набор удобств | filters | object |
| 7 | Номера категории, свободные и подходящие | scope, free, matches | computed |
| 8 | Число мест в выборке | places() | function |
| 9 | Поля редактируемой записи | draft | object |
| 10 | Выбор, сохранение, удаление | choose(), save(), remove() | function |
| 11 | Показ постоянных гостей | regular | boolean |
| 12 | Цена за ночь и стоимость проживания | nightly(), total() | function |
| 13 | Количество ночей и пересечение периодов | nights(), overlaps() | function |
| 14 | Проверка типов, ссылок, вместимости и дат | validate() | function |
| 15 | Асинхронный доступ к данным | repository | object |
| 16 | Преобразование версии схемы | migrate() | function |
| 17 | Выгрузка, загрузка, сброс набора | download(), load(), reset() | function |

## 6. Архитектура системы

Корневой компонент App.vue отображает выбранную вкладку и хранит снимок данных. Один редактор RecordEditor обслуживает номера, гостей и размещения. Каждая вкладка передаёт ему свои поля через слот. Расчёты и ограничения предметной области вынесены в domain.js.

![Рисунок 2 – Компоненты Vue и доступ к локальным данным](diagrams/hotel-architecture.png)

Репозиторий возвращает Promise. Задержка 250 мс позволяет увидеть ожидание операции. После изменения копии данных репозиторий проверяет её и сохраняет единым JSON. Другие вкладки получают событие storage и запрашивают свежий снимок.

## 7. Развёртывание системы

Исходный проект создан командой npm init vue@latest с шаблоном Vue и Vite. Для запуска готового проекта нужен Node.js 20.19 или более новая версия ветки 20, либо Node.js 22.12 и выше. При проверке использованы Node.js 20.19.2 и npm 9.2.0.

| № | Модуль | Версия |
| --- | --- | --- |
| 1 | vue | 3.5.48 |
| 2 | vite | 7.3.8 |
| 3 | @vitejs/plugin-vue | 6.1.2 |
| 4 | lucide-vue-next | 0.544.0 |

Из корня репозитория выполняются следующие команды. npm ci устанавливает версии из package-lock.json. При первом запуске нужен доступ к реестру npm.

```bash
cd task05
npm ci
npm run dev -- --host localhost --port 5173 --strictPort
```

Открыть http://localhost:5173/ в браузере. При первом запуске репозиторий создаёт ключ hotel:v2 из seed.json. Начальный набор содержит 16 номеров, 16 гостей и 7 размещений. Для обращения к тем же данным нужно сохранять протокол, имя хоста и порт.

Для остановки сервера нажать Ctrl+C. Команда npm run build собирает статические файлы в dist. В комплект входят исходники и файл фиксации версий. Каталоги node_modules и dist создаются локально.

### Перенос и восстановление данных

На вкладке «Данные» кнопка «Скачать копию» выгружает JSON. Чтобы воспроизвести результат примера, выбрать «Загрузить JSON», открыть backup-2026-12-24.json и подтвердить замену. Кнопка «Восстановить демо» возвращает исходные записи. Перед заменой следует сохранить текущую копию.

## 8. Содержательная часть

### 8.1. Подбор номера

На вкладке «Подбор» я выбрал категорию «Комфорт» и задал две ночи с 24 по 26 декабря 2026 года для двух взрослых и одного ребёнка. Список показывает доступные номера по возрастанию цены за ночь. Кнопка «Оформить» переносит даты, состав группы и номер в новую запись.

![Рисунок 3 – Подбор свободного номера по датам и составу группы](screenshots/01-search.png)

Из 20 мест категории «Комфорт» свободны 14, заняты 6. После проверки вместимости и удобств для трёх гостей подошли три номера. Для занятой комнаты повторная бронь на те же даты недоступна.

### 8.2. Бронирование и заселение

Для номера 203 я выбрал гостя 008. После сохранения брони в списке появилась запись. В день заезда я изменил её статус на «Заселение».

![Рисунок 4 – Стоимость проживания с двумя видами скидок](screenshots/02-booking.png)

![Рисунок 5 – Сохранённое размещение после смены статуса](screenshots/03-stays.png)

### 8.3. Справочники

На вкладке «Номера» выбирают запись и задают её параметры. На вкладке «Гости» фильтр показывает только посетителей с положительной скидкой. Каждая форма поддерживает добавление, изменение и удаление.

![Рисунок 6 – Вместимость, число комнат и удобства номера](screenshots/04-rooms.png)

![Рисунок 7 – Постоянные гости и размеры персональных скидок](screenshots/05-guests.png)

### 8.4. Проверка данных и резервная копия

При одновременной отправке двух заявок на один номер из двух вкладок Chrome сохранилась только первая. Для контрольной копии я выгрузил состояние после заселения. В файле восемь размещений.

![Рисунок 8 – Отказ при попытке повторной брони](screenshots/08-validation.png)

![Рисунок 9 – Состав набора и выгрузка JSON](screenshots/06-data.png)

### 8.5. Справка и обработка ошибок

![Рисунок 10 – Инструкция для сотрудника гостиницы](screenshots/07-help.png)

Ввод проверяется в форме и в репозитории. Например, при импорте файл может содержать несуществующий номер, неправильную дату или конфликт бронирования. Проверка выполняется до замены данных. Для версии 1 функция migrate добавляет число детей с начальным значением 0.

При повреждении сохранённого JSON приложение предлагает выгрузить исходное содержимое и восстановить копию. Если запись не помещается в хранилище, сотрудник получает сообщение о нехватке места.

#### 8.6. BPMN оформления размещения

Сотрудник задаёт параметры поиска и оценивает варианты. Если подходящего номера нет, подбор заканчивается. Иначе сотрудник выбирает гостя и отправляет заявку. Перед записью приложение ещё раз проверяет доступность.

![Рисунок 11 – Подбор и оформление номера](diagrams/hotel-bpmn.png)

#### 8.7. Потоки данных

Хранилища D1, D2 и D3 соответствуют трём массивам одного документа JSON. Для расчёта стоимости нужны параметры номера и скидка гостя. Для определения занятости используются даты размещений.

![Рисунок 12 – DFD подбора и регистрации гостей](diagrams/hotel-dfd.png)

#### 8.8. Полная сеть Петри

Сеть охватывает сохранение одной заявки. Состояние ожидания заканчивается только при получении результата операции. Отказ возвращает сотрудника к форме, подтверждение приводит к обновлению списка.

![Рисунок 13 – Сохранение размещения с повторной попыткой](diagrams/hotel-petri.png)

### 8.9. Исходный код приложения

Ниже приведены точка входа, компоненты, функции предметной области и слой хранения. Оформление задано в src/style.css. Исходные данные и зависимости находятся в seed.json и package.json.

#### index.html

```html
<!DOCTYPE html>
<html lang="ru">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" href="data:,">
    <title>Берег · Гостиница</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

#### src/main.js

```js
import "./style.css"
import { createApp } from 'vue'
import App from './App.vue'

createApp(App).mount('#app')
```

#### src/App.vue

```vue
<script setup>
import { ref, onMounted, onUnmounted, provide } from 'vue'
import { Waves, Search, CalendarRange, BedDouble, Users, Database, CircleHelp } from 'lucide-vue-next'
import { repository, key, legacyKey } from './storage/repository'
import SearchTab from './components/SearchTab.vue'
import StaysTab from './components/StaysTab.vue'
import RoomsTab from './components/RoomsTab.vue'
import GuestsTab from './components/GuestsTab.vue'
import HelpTab from './components/HelpTab.vue'
import DataTab from './components/DataTab.vue'

const tabs = [
  ['Подбор', Search, SearchTab], ['Размещения', CalendarRange, StaysTab],
  ['Номера', BedDouble, RoomsTab], ['Гости', Users, GuestsTab],
  ['Данные', Database, DataTab], ['Справка', CircleHelp, HelpTab]
]
const today = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
const active = ref(0)
const preset = ref(null)
const db = ref(null)
const busy = ref(false)
const error = ref('')
const notice = ref('')
let timer, pending = false

function open(index, draft = null) {
  if (busy.value) return
  active.value = index
  preset.value = draft
  notice.value = ''
  if (db.value) error.value = ''
}

async function run(action, success = '') {
  busy.value = true
  notice.value = error.value = ''
  try {
    const result = await action()
    if (result?.version === 2) db.value = result
    notice.value = success
    clearTimeout(timer)
    timer = setTimeout(() => { notice.value = '' }, 3000)
    return result
  } catch (e) {
    error.value = e.message
    window.scrollTo(0, 0)
  } finally {
    busy.value = false
    if (pending) refresh()
  }
}

async function refresh(event) {
  if (event && ![null, key, legacyKey].includes(event.key)) return
  pending = busy.value
  if (pending) return
  const previousError = error.value
  const data = await run(repository.snapshot, event ? 'Данные обновлены из другой вкладки' : '')
  if (data && previousError) error.value = previousError
  if (!data) {
    db.value = null
    open(4)
  }
}
provide('hotel', { db, run, error, preset })
onMounted(() => {
  refresh()
  window.addEventListener('storage', refresh)
})
onUnmounted(() => {
  clearTimeout(timer)
  window.removeEventListener('storage', refresh)
})
</script>

<template>
  <header>
    <div class="wrap bar">
      <div class="brand"><Waves :size="30" /> Берег</div>
      <span>Гостиница</span>
      <time>{{ today }}</time>
    </div>
    <nav class="wrap">
      <button v-for="([title, icon], i) in tabs" :key="title" :disabled="!db && i < 4"
        :aria-current="active === i ? 'page' : undefined" @click="open(i)">
        <component :is="icon" />{{ title }}
      </button>
    </nav>
  </header>
  <div class="live" aria-live="polite">
    <span v-if="busy">Обработка…</span>
    <span v-else-if="notice">{{ notice }}</span>
  </div>
  <main class="wrap" :inert="busy">
    <div v-if="error" class="alert" role="alert">{{ error }}</div>
    <SearchTab v-if="db && active === 0" @book="open(1, $event)" />
    <component v-else-if="db || active >= 4" :is="tabs[active][2]" />
  </main>
</template>
```

#### src/domain.js

```js
export const categories = ['Стандарт', 'Комфорт', 'Люкс']
export const amenities = { fridge: 'Холодильник', tv: 'Телевизор', bar: 'Бар' }
export const statuses = { booked: 'Бронь', occupied: 'Заселение' }
export const money = n => n.toLocaleString('ru-RU') + ' ₽'
export const shortDate = s => s.split('-').reverse().join('.')

export function day(offset = 0) {
  const d = new Date()
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset))
    .toISOString().slice(0, 10)
}

export function nights({ start, end }) {
  return (Date.parse(end) - Date.parse(start)) / 86400000
}

export function nightly(room) {
  return 1200 + 500 * room.capacity + 700 * (room.rooms - 1)
    + [0, 600, 1500][categories.indexOf(room.category)]
    + 200 * room.fridge + 150 * room.tv + 350 * room.bar
}

export function total(room, guest, stay) {
  const { adults, children } = stay
  const factor = (adults + 0.5 * children) / (adults + children)
  return Math.round(nightly(room) * nights(stay) * factor * (100 - guest.discount) / 100)
}

export const overlaps = (a, b) => a.start < b.end && b.start < a.end

function check(ok, field, message) {
  if (!ok) throw { field, message }
}
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const validDate = s => typeof s === 'string' && /^[1-9]\d{3}-\d\d-\d\d$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s)

export function validate(data) {
  const { rooms, guests, stays } = data
  for (const list of [rooms, guests, stays]) {
    check(Array.isArray(list), 'file', 'Отсутствует список номеров, гостей или размещений.')
    const ids = new Set()
    for (const row of list) {
      check(typeof row?.id === 'string' && uuid.test(row.id) && !ids.has(row.id),
        'id', 'Не указан UUID или найден дубликат.')
      ids.add(row.id)
    }
  }
  const numbers = new Set()
  for (const room of rooms) {
    check(integer(room.number, 1, 9999), 'number', 'Номер должен быть целым от 1 до 9999.')
    check(!numbers.has(room.number), 'number', 'Такой номер уже существует.')
    numbers.add(room.number)
    check(categories.includes(room.category), 'category', 'Выберите категорию номера.')
    check(integer(room.capacity, 1, 12), 'capacity', 'Число мест должно быть от 1 до 12.')
    check(integer(room.rooms, 1, 6), 'rooms', 'Число комнат должно быть от 1 до 6.')
    for (const key of Object.keys(amenities))
      check(typeof room[key] === 'boolean', key, 'Укажите наличие удобств.')
  }
  const names = new Set()
  for (const guest of guests) {
    check(typeof guest.name === 'string' && guest.name.trim() && guest.name.length <= 40,
      'name', 'Укажите псевдоним гостя длиной до 40 символов.')
    const name = guest.name.trim().toLowerCase()
    check(!names.has(name), 'name', 'Этот псевдоним уже используется.')
    names.add(name)
    check(integer(guest.discount, 0, 30), 'discount', 'Скидка должна быть целой от 0 до 30 %.')
  }
  const previous = []
  for (const s of stays) {
    const room = rooms.find(r => r.id === s.roomId)
    check(room, 'roomId', 'Выберите номер. Номер из размещения нельзя удалить.')
    check(guests.some(g => g.id === s.guestId), 'guestId',
      'Выберите гостя. Гостя из размещения нельзя удалить.')
    check(typeof s.status === 'string' && Object.hasOwn(statuses, s.status), 'status', 'Неизвестный статус.')
    check(validDate(s.start) && validDate(s.end) && s.start < s.end, 'end', 'Выезд должен быть позже заезда.')
    check(s.status !== 'occupied' || s.start <= day(), 'start', 'Для будущей даты оформите бронь.')
    check(integer(s.adults, 1, 12), 'adults', 'Нужен хотя бы один взрослый.')
    check(integer(s.children, 0, 11), 'children', 'Допустимо от 0 до 11 детей.')
    check(s.adults + s.children <= room.capacity, 'capacity', 'Для группы недостаточно мест в номере.')
    for (const p of previous) {
      if (!overlaps(s, p)) continue
      check(p.roomId !== s.roomId, 'roomId', 'Номер уже занят на эти даты.')
      check(p.guestId !== s.guestId, 'guestId', 'У гостя уже есть размещение на эти даты.')
    }
    previous.push(s)
  }
  return data
}
```

#### src/storage/repository.js

```js
import seed from '../../seed.json'
import { validate } from '../domain.js'

export const key = 'hotel:v2'
export const legacyKey = 'hotel:v1'
const copy = value => JSON.parse(JSON.stringify(value))
const fail = message => { throw { field: 'storage', message } }

function migrate(data) {
  if (data?.version === 1 && Array.isArray(data.stays)) {
    data.stays = data.stays.map(row => ({ children: 0, ...row }))
    data.version = 2
  }
  if (data?.version !== 2) fail('Неизвестная версия данных. Исходная копия сохранена.')
  return validate(data)
}

const wait = () => new Promise(resolve => setTimeout(resolve, 250))
async function request(action) {
  await wait()
  try {
    return navigator.locks ? await navigator.locks.request(key, action) : action()
  } catch (e) {
    if (e.field) throw e
    if (e.name === 'QuotaExceededError') fail('Нет места в хранилище. Изменения не записаны.')
    if (e.name === 'SyntaxError') fail('Не удалось прочитать JSON. Проверьте копию данных.')
    fail('Хранилище недоступно. Разрешите сохранение данных в браузере.')
  }
}

function write(data) {
  validate(data)
  localStorage.setItem(key, JSON.stringify(data))
  return data
}

function read() {
  const saved = localStorage.getItem(key)
  const raw = saved ?? localStorage.getItem(legacyKey)
  if (raw === null) return write(copy(seed))
  const parsed = JSON.parse(raw)
  const needsUpdate = saved === null || parsed?.version !== 2
  const data = migrate(parsed)
  return needsUpdate ? write(data) : data
}

function change(table, action) {
  return request(() => {
    const data = read()
    action(data[table])
    return write(data)
  })
}

function find(list, id, original) {
  const row = list.find(r => r.id === id)
  if (!row) fail('Запись уже удалена. Обновите список.')
  if (original && JSON.stringify(original) !== JSON.stringify(row))
    fail('Запись изменилась в другой вкладке. Нажмите «Обновить» для загрузки новой версии.')
  return row
}

export const repository = {
  snapshot: () => request(read),
  list: (table, filter = () => true) => request(() => read()[table].filter(filter)),
  get: (table, id) => request(() => find(read()[table], id)),
  create: (table, dto) => change(table, list => list.push({ ...copy(dto), id: crypto.randomUUID() })),
  update: (table, id, dto, original) => change(table, list =>
    Object.assign(find(list, id, original), copy(dto), { id })),
  remove: (table, id, original) => change(table, list =>
    list.splice(list.indexOf(find(list, id, original)), 1)),
  bulkRemove: (table, ids) => change(table, list => {
    for (const id of ids) list.splice(list.indexOf(find(list, id)), 1)
  }),
  exportAll: () => request(() => JSON.stringify(read(), null, 2)),
  importAll: json => request(() => write(migrate(JSON.parse(json)))),
  reset: () => request(() => write(copy(seed))),
  original: () => request(() => localStorage.getItem(key) ?? localStorage.getItem(legacyKey))
}
```

#### src/components/SearchTab.vue

```vue
<script setup>
import { reactive, computed, inject } from 'vue'
import { ArrowRight, Refrigerator, Tv, Martini } from 'lucide-vue-next'
import { day, nights, money, nightly, categories, amenities, overlaps } from '../domain'

const { db } = inject('hotel')
defineEmits(['book'])
const group = reactive({ start: day(), end: day(2), adults: 2, children: 0 })
const filters = reactive({ category: '', fridge: false, tv: false, bar: false })
const icons = { fridge: Refrigerator, tv: Tv, bar: Martini }
const valid = computed(() => nights(group) > 0 && Number.isInteger(group.adults)
  && group.adults > 0 && Number.isInteger(group.children) && group.children >= 0)
const available = room => !db.value.stays.some(s => s.roomId === room.id && overlaps(group, s))
const scope = computed(() => db.value.rooms.filter(r => !filters.category || filters.category === r.category))
const free = computed(() => scope.value.filter(available))
const places = rooms => rooms.reduce((sum, r) => sum + r.capacity, 0)
const matches = computed(() => free.value.filter(r => r.capacity >= group.adults + group.children
  && Object.keys(amenities).every(k => !filters[k] || r[k])).sort((a, b) => nightly(a) - nightly(b)))
</script>

<template>
  <h1>Подбор номера</h1>
  <section class="panel">
    <div class="criteria">
      <label>Заезд<input v-model="group.start" type="date"></label>
      <label>Выезд<input v-model="group.end" type="date"></label>
      <label>Взрослые и 12+<input v-model="group.adults" type="number" min="1" max="12"></label>
      <label>Дети до 12 лет<input v-model="group.children" type="number" min="0" max="11"></label>
      <label>Категория<select v-model="filters.category">
        <option value="">Все категории</option><option v-for="c in categories" :key="c">{{ c }}</option>
      </select></label>
    </div>
    <div class="checks">
      <label v-for="(label, k) in amenities" :key="k"><input type="checkbox" v-model="filters[k]">{{ label }}</label>
    </div>
  </section>
  <p v-if="!valid" class="alert">Укажите даты по порядку и целое число гостей, включая хотя бы одного взрослого.</p>
  <template v-else>
    <div class="stats">
      <div><small>Мест в категории</small><strong>{{ places(scope) }}</strong></div>
      <div><small>Свободно мест</small><strong>{{ places(free) }}</strong></div>
      <div><small>Занято с бронями</small><strong>{{ places(scope) - places(free) }}</strong></div>
      <div><small>Подходит номеров</small><strong>{{ matches.length }}</strong></div>
    </div>
    <div class="row heading"><h2>Свободные номера</h2><small>По возрастанию цены за ночь</small></div>
    <div class="panel results">
      <p v-if="!matches.length">Нет подходящих номеров. Попробуйте изменить даты или требования к номеру.</p>
      <article v-for="room in matches" :key="room.id">
        <strong>№ {{ room.number }}</strong>
        <div>{{ room.category }}<small>Мест {{ room.capacity }} · Комнат {{ room.rooms }}</small></div>
        <div class="icons">
          <span v-for="(label, k) in amenities" :key="k" :class="{ missing: !room[k] }"
            :title="room[k] ? label : label + ' отсутствует'"><component :is="icons[k]" /></span>
        </div>
        <div><b>{{ money(nightly(room)) }}</b><small>{{ money(nightly(room) * nights(group)) }} за срок</small></div>
        <button @click="$emit('book', { ...group, roomId: room.id })">Оформить <ArrowRight /></button>
      </article>
    </div>
  </template>
</template>
```

#### src/components/RecordEditor.vue

```vue
<script setup>
import { ref, watch, inject, nextTick } from 'vue'
import { Plus, Trash2, Check } from 'lucide-vue-next'
import { repository } from '../storage/repository'

const props = defineProps(['table', 'rows', 'label', 'title', 'createLabel', 'defaults', 'initial'])
const { run, error } = inject('hotel')
const draft = ref({})
let original
function choose(row) {
  error.value = ''
  original = { ...(row ?? props.defaults()) }
  draft.value = { ...original }
}
choose(props.initial ?? props.rows[0])
watch(() => props.rows, rows => {
  if (draft.value.id && JSON.stringify(draft.value) === JSON.stringify(original))
    choose(rows.find(row => row.id === draft.value.id) ?? rows[0])
})
async function save() {
  const row = draft.value
  const data = await run(() => row.id
    ? repository.update(props.table, row.id, row, original)
    : repository.create(props.table, row), 'Запись сохранена')
  if (data) {
    await nextTick()
    const id = row.id ?? data[props.table].at(-1).id
    choose(props.rows.find(r => r.id === id) ?? props.rows[0])
  }
}
async function remove() {
  const row = props.rows.find(r => r.id === draft.value.id)
  if (!row) return choose(props.rows[0])
  if (!confirm('Удалить запись «' + props.label(row) + '»?')) return
  if (await run(() => repository.remove(props.table, row.id, original), 'Запись удалена')) {
    await nextTick()
    choose(props.rows[0])
  }
}
</script>

<template>
  <div class="row heading">
    <h1>{{ title }}</h1>
    <button class="primary" @click="choose()"><Plus />{{ createLabel }}</button>
  </div>
  <div class="editor">
    <section class="panel">
      <slot name="filter" />
      <label>Список записей ({{ rows.length }})
        <select size="10" :value="draft.id ?? ''" @change="choose(rows.find(r => r.id === $event.target.value))">
          <option v-for="row in rows" :key="row.id" :value="row.id">{{ label(row) }}</option>
        </select>
      </label>
      <p v-if="!rows.length">Список пуст.</p>
    </section>
    <form class="panel" @submit.prevent="save">
      <h2>{{ draft.id ? 'Изменение записи' : createLabel }}</h2>
      <slot :draft="draft" />
      <div class="row actions">
        <button type="submit" class="primary"><Check />Сохранить</button>
        <button type="button" v-if="draft.id && error" @click="choose(rows.find(r => r.id === draft.id) ?? rows[0])">Обновить</button>
        <button type="button" class="danger" v-if="draft.id" @click="remove"><Trash2 />Удалить</button>
        <button type="button" v-else-if="rows.length" @click="choose(rows[0])">Отмена</button>
      </div>
    </form>
  </div>
</template>
```

#### src/components/StaysTab.vue

```vue
<script setup>
import { inject } from 'vue'
import RecordEditor from './RecordEditor.vue'
import { day, shortDate, nights, money, nightly, statuses, total } from '../domain'
const { db, preset } = inject('hotel')
const defaults = () => ({
  roomId: '', guestId: '', adults: 1, children: 0, start: day(), end: day(1), status: 'booked'
})
const initial = preset.value && { ...defaults(), ...preset.value }
const room = s => db.value.rooms.find(r => r.id === s.roomId)
const guest = s => db.value.guests.find(g => g.id === s.guestId)
const label = s => '№ ' + room(s).number + ' · ' + shortDate(s.start) + ' · ' + statuses[s.status]
</script>

<template>
  <RecordEditor table="stays" :rows="db.stays" :initial="initial" :label="label" :defaults="defaults"
    title="Размещения" create-label="Новое размещение" v-slot="{ draft }">
    <div class="grid">
      <label>Номер<select required v-model="draft.roomId">
        <option value="" disabled>Выберите номер</option>
        <option v-for="r in db.rooms" :key="r.id" :value="r.id">№ {{ r.number }} · {{ r.category }} · мест {{ r.capacity }}</option>
      </select></label>
      <label>Ответственный гость<select required v-model="draft.guestId">
        <option value="" disabled>Выберите гостя</option>
        <option v-for="g in db.guests" :key="g.id" :value="g.id">{{ g.name }} · {{ g.discount }} %</option>
      </select></label>
      <label>Заезд<input v-model="draft.start" type="date" required></label>
      <label>Выезд<input v-model="draft.end" type="date" required></label>
      <label>Взрослые и 12+<input v-model="draft.adults" type="number" required min="1" max="12"></label>
      <label>Дети до 12 лет с родителями<input v-model="draft.children" type="number" required min="0" max="11"></label>
    </div>
    <div class="checks">
      <label v-for="(name, key) in statuses" :key="key"><input type="radio" v-model="draft.status" :value="key">{{ name }}</label>
    </div>
    <div v-if="room(draft) && guest(draft) && nights(draft) > 0 && draft.adults > 0 && draft.children >= 0" class="quote row">
      <div>{{ money(nightly(room(draft))) }} × {{ nights(draft) }} ноч.
        <small>Гость −{{ guest(draft).discount }} % {{ draft.children ? '· дети −50 % на их долю' : '' }}</small>
      </div>
      <strong>{{ money(total(room(draft), guest(draft), draft)) }}</strong>
    </div>
    <p v-else>Выберите номер, гостя и срок проживания для расчёта стоимости.</p>
  </RecordEditor>
</template>
```

#### src/components/RoomsTab.vue

```vue
<script setup>
import { computed, inject } from 'vue'
import RecordEditor from './RecordEditor.vue'
import { categories, amenities, nightly, money } from '../domain'
const { db } = inject('hotel')
const rows = computed(() => [...db.value.rooms].sort((a, b) => a.number - b.number))
const defaults = () => ({ number: '', category: categories[0], capacity: 2, rooms: 1, fridge: false, tv: true, bar: false })
const label = r => '№ ' + r.number + ' · ' + r.category + ' · ' + money(nightly(r))
</script>

<template>
  <RecordEditor table="rooms" :rows="rows" :label="label" title="Номера" create-label="Новый номер"
    :defaults="defaults" v-slot="{ draft }">
    <div class="grid">
      <label>Номер<input required v-model="draft.number" type="number" min="1" max="9999"></label>
      <label>Категория<select v-model="draft.category"><option v-for="c in categories" :key="c">{{ c }}</option></select></label>
      <label>Мест<input required v-model="draft.capacity" type="number" min="1" max="12"></label>
      <label>Комнат<input required v-model="draft.rooms" type="number" min="1" max="6"></label>
    </div>
    <div class="checks">
      <label v-for="(label, k) in amenities" :key="k"><input type="checkbox" v-model="draft[k]">{{ label }}</label>
    </div>
    <div class="quote row">Цена за ночь<strong>{{ money(nightly(draft)) }}</strong></div>
  </RecordEditor>
</template>
```

#### src/components/GuestsTab.vue

```vue
<script setup>
import { computed, inject, ref } from 'vue'
import RecordEditor from './RecordEditor.vue'
const { db } = inject('hotel')
const regular = ref(false)
const rows = computed(() => db.value.guests.filter(g => !regular.value || g.discount > 0))
const defaults = () => ({ name: '', discount: regular.value ? 5 : 0 })
const label = g => g.name + (g.discount ? ' · скидка ' + g.discount + ' %' : ' · без скидки')
</script>

<template>
  <RecordEditor table="guests" :rows="rows" :label="label" title="Гости" create-label="Новый гость" :defaults="defaults">
    <template #filter>
      <label class="inline"><input type="checkbox" v-model="regular">Только постоянные гости</label>
    </template>
    <template #default="{ draft }">
      <label>Псевдоним гостя<input required v-model.trim="draft.name" maxlength="40" placeholder="Например, Гость 017"></label>
      <p>Используйте вымышленные обозначения без персональных данных.</p>
      <label>Скидка постоянного гостя, %<input required v-model="draft.discount" type="number" min="0" max="30"></label>
      <p>Значение от 1 до 30 даёт статус постоянного гостя. Для остальных укажите 0.</p>
    </template>
  </RecordEditor>
</template>
```

#### src/components/DataTab.vue

```vue
<script setup>
import { inject, ref } from 'vue'
import { Download, Upload, RotateCcw } from 'lucide-vue-next'
import { repository, key } from '../storage/repository'
import { day } from '../domain'
const { db, run } = inject('hotel')
const input = ref(null)

async function download() {
  const json = await run(db.value ? repository.exportAll : repository.original)
  if (json == null) return
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  link.download = (db.value ? 'backup-' : 'original-') + day() + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
async function load() {
  const file = input.value.files[0]
  input.value.value = ''
  if (file && confirm('Заменить все записи содержимым файла? Сохраните копию до замены.'))
    await run(async () => repository.importAll(await file.text()), 'Копия загружена')
}
function reset() {
  if (confirm('Заменить все записи демонстрационными данными? Изменения будут потеряны.'))
    run(repository.reset, 'Демонстрационные записи восстановлены')
}
</script>

<template>
  <h1>Данные</h1>
  <div v-if="db" class="stats">
    <div><small>Номера</small><strong>{{ db.rooms.length }}</strong></div>
    <div><small>Гости</small><strong>{{ db.guests.length }}</strong></div>
    <div><small>Размещения</small><strong>{{ db.stays.length }}</strong></div>
    <div><small>Версия схемы</small><strong>{{ db.version }}</strong></div>
  </div>
  <section class="panel">
    <h2>Резервная копия</h2>
    <p>Данные хранятся в этом браузере в localStorage под ключом {{ key }}. Сохраните файл перед переносом или сбросом.</p>
    <p v-if="!db">Ошибка чтения. Сначала выгрузите исходный файл. Затем восстановите копию или загрузите демо.</p>
    <div class="checks">
      <button class="primary" @click="download"><Download />{{ db ? 'Скачать копию' : 'Выгрузить исходный файл' }}</button>
      <button @click="input.click()"><Upload />Загрузить JSON</button>
      <input hidden ref="input" type="file" accept=".json,application/json" @change="load">
    </div>
  </section>
  <section class="panel">
    <h2>Демонстрационные данные</h2>
    <p>Сброс заменит все записи исходным набором из файла seed.json.</p>
    <button class="danger" @click="reset"><RotateCcw />Восстановить демо</button>
  </section>
</template>
```

#### src/components/HelpTab.vue

```vue
<template>
  <h1>Справка</h1>
  <div class="grid guide">
    <section class="panel">
      <h2>1. Найти номер</h2>
      <p>В «Подборе» укажите даты, состав группы и категорию. Для детей до 12 лет нужен родитель. Гостей с 12 лет считайте по полному тарифу.</p>
      <p>Счётчики мест учитывают всю категорию на выбранный срок. Группа и удобства влияют только на список подходящих номеров.</p>
      <p>Бронь или заселение занимают весь номер. Заезд в день выезда другой группы разрешён.</p>
    </section>
    <section class="panel">
      <h2>2. Оформить проживание</h2>
      <p>Создайте гостя во вкладке «Гости». Нажмите «Оформить» у подходящего номера, укажите ответственного взрослого, выберите «Бронь» или «Заселение» и сохраните.</p>
      <p>В день заезда выберите бронь в «Размещениях», смените статус на «Заселение» и сохраните. Для отмены удалите запись с подтверждением.</p>
    </section>
    <section class="panel">
      <h2>3. Проверить расчёт</h2>
      <p>Ночь стоит 1 200 ₽ плюс 500 ₽ за место и 700 ₽ за каждую комнату после первой. «Комфорт» добавляет 600 ₽, «Люкс» — 1 500 ₽. Холодильник, ТВ и бар добавляют 200, 150 и 350 ₽ соответственно.</p>
      <p>Стоимость делится поровну между гостями. Дети с родителями получают скидку 50 % на свою долю. Затем скидка постоянного гостя применяется ко всей сумме. Итог округляется до рубля по текущим тарифам.</p>
    </section>
    <section class="panel">
      <h2>4. Управлять записями</h2>
      <p>Выберите строку в списке, измените нужные поля и сохраните. Кнопка «Новый» открывает пустую форму. Для просмотра постоянных гостей включите фильтр в разделе «Гости».</p>
      <p>Удалить номер или гостя можно после удаления связанных размещений. Перед изменениями выгрузите копию в «Данных». Импорт JSON заменит все записи после проверки. Используйте только вымышленные данные.</p>
    </section>
  </div>
</template>
```

<!-- pagebreak -->

## 9. Вывод

В приложении «Берег» я проверил полный путь от подбора номера до заселения. Для двух взрослых и одного ребёнка стоимость двух ночей в номере 203 с учётом скидок составила 6 525 ₽. При повторной попытке занять тот же номер на эти даты приложение сохранило первую бронь и отклонило вторую.

Компоненты Vue позволили разделить подбор и оформление брони. При нажатии «Оформить» выбранный номер, даты и состав группы переходят в форму размещения. Это исключает повторный ввод этих данных. Вычисляемые свойства обновляют список подходящих номеров при изменении дат или числа гостей.

Проверку связей между записями я вынес в общий модуль. Репозиторий вызывает его перед записью в localStorage как при работе с формами, так и при импорте JSON. При попытке удалить занятый номер и при загрузке копии с неверной ссылкой на номер приложение отклонило изменения. В обоих случаях исходные записи сохранились.

Проверка в двух вкладках Chrome показала, зачем нужны два разных механизма. Событие storage обновляет список после записи в другой вкладке. Для одновременного бронирования этого недостаточно. С помощью Web Locks приложение обрабатывает заявки по очереди. Вторая операция читает уже обновлённые данные и обнаруживает пересечение дат.

У локального хранения есть граница применимости. На другом компьютере сотрудник не увидит новую бронь автоматически. Экспорт JSON переносит только состояние на момент выгрузки. Для совместной работы с разных устройств потребуется общее хранилище с проверкой брони на сервере. Асинхронные методы репозитория позволят подключить его, сохранив интерфейс форм.
