# Циклы, наблюдатели и жизненный цикл Vue.js

Российский университет транспорта (МИИТ)

Институт железнодорожного транспорта

Кафедра «Интеллектуальное управление и информационная безопасность в высокоавтоматизированных транспортных системах»

по практическому заданию 04
по теме «Циклы, наблюдатели и жизненный цикл Vue.js»
по дисциплине «Web-программирование»

Вариант 7
Демонстрация хуков, список транспорта и чат

Выполнил:
студент группы ТКИ-541
Тумасян Тигран Аршакович

Проверил:
Сафронов Антон Игоревич

Москва 2026

## 1. Цель работы

Проследить жизненный цикл компонента Vue 3, построить двухуровневый список и проверить, как наблюдатель синхронизирует прокрутку чата с обновлением страницы.

## 2. Формулировки задач

### 2.1. Витки жизненного цикла

Продемонстрировать вызовы activated и deactivated. Для проверки нужно различить возврат сохранённого экземпляра и создание нового. В качестве наблюдаемого состояния я выбрал значение счётчика.

### 2.2. Циклическая отрисовка

Вывести средствами v-for вложенные списки ul на тему «Транспорт». У категорий и видов транспорта должны быть разные маркеры. Для добавления элементов на обоих уровнях использовать окно prompt.

### 2.3. Наблюдатели

Реализовать чат с отправкой по Enter. После каждого сообщения наблюдатель длины списка прокручивает ленту вниз через nextTick. Бот показывает индикатор «печатает…» и отвечает через 1,5 с после последнего ввода. При закрытии чата нужно отменить отложенный ответ.

## 3. Спецификация оборудования

| № | Характеристика | Сведения |
| --- | --- | --- |
| 1 | Тип устройства | Ноутбук |
| 2 | Модель | Lenovo ThinkPad T490s (20NYS1QE00) |
| 3 | Операционная система | Debian GNU/Linux 13.8, x86-64 |
| 4 | Процессор | Intel Core i5-8365U, 1,60 ГГц, 8 потоков |
| 5 | Оперативная память | 15,29 ГиБ доступны операционной системе |
| 6 | Накопитель | SSD Samsung NVMe, 512 ГБ (476,9 ГиБ) |

## 4. Информация о браузере

Страницы открыты в Google Chrome 159.0.8154.112 для Linux. Сведения о сборке доступны по внутреннему адресу chrome://version/. На рисунке показана верхняя часть страницы с версией и платформой.

![Рисунок 1 – Версия Google Chrome и операционная система](screenshots/version.png)

## 5. Локальное подключение Vue.js

Для всех трёх страниц я использовал одну глобальную сборку Vue 3.5.47 с компилятором шаблонов. Копию библиотеки и её лицензию перенёс из задания 03 в каталог vendor. Шаблоны находятся прямо в HTML, поэтому браузер компилирует их при монтировании.

```html
<script src="vendor/vue.global.prod.js"></script>
```

Чтобы запустить пример, нужно открыть один из HTML-файлов в каталоге task04. Относительные пути ведут к локальным файлам Vue и style.css. Верхнее меню позволяет переходить между примерами. Для запуска достаточно браузера, установка Node.js и npm не требуется.

### Порядок проверки

В первом примере сравниваю значение и журнал после скрытия, возврата и размонтирования. Во втором добавляю категорию и вид транспорта, затем пробую отменить ввод. В третьем отправляю две реплики быстрее чем за 1,5 с и проверяю, сколько ответов появится.

Сборка Vue 3.5.47 — https://cdn.jsdelivr.net/npm/vue@3.5.47/dist/vue.global.prod.js

## 6. Схемы жизненного цикла

### 6.1. Жизненный цикл компонента Vue 3

На схеме приведены названия хуков Options API. В Vue 3 перед удалением экземпляра вызывается beforeUnmount, после удаления — unmounted. В лекции 08 для Vue 2 этим этапам соответствуют beforeDestroy и destroyed.

![Рисунок 2 – Жизненный цикл компонента Vue 3. Перевод и адаптация схемы Vue.js](diagrams/lifecycle-ru.png)

Источник — https://vuejs.org/guide/essentials/lifecycle.html#lifecycle-diagram

#### 6.2. Жизненный цикл как технологический процесс

Сеть описывает один экземпляр компонента. Пока он смонтирован, изменение реактивных данных может вызвать обновление. Решение родителя удалить компонент запускает размонтирование.

![Рисунок 3 – Полная сеть Петри жизненного цикла](diagrams/lifecycle-petri.png)

#### Потоки данных жизненного цикла

Для построения представления Vue использует шаблон и реактивные данные компонента. При изменении зависимостей фреймворк сопоставляет новое представление с предыдущим и обновляет DOM.

![Рисунок 4 – DFD жизненного цикла компонента](diagrams/lifecycle-dfd.png)

#### Взаимодействие при работе компонента

При первом показе Vue создаёт и монтирует экземпляр. Следующие изменения приводят к повторному рендерингу. После размонтирования обновления этого экземпляра прекращаются.

![Рисунок 5 – BPMN жизненного цикла компонента](diagrams/lifecycle-bpmn.png)

## 7. Соответствие переменных и методов

| № | Назначение | Имя в программе | Тип |
| --- | --- | --- | --- |
| 1 | Значение счётчика | count | number |
| 2 | Наличие контейнера KeepAlive и видимость счётчика | running, visible | boolean |
| 3 | История вызовов и словарь пояснений | events, descriptions | string[], object |
| 4 | Запись события в начало журнала | record(name) | function |
| 5 | Скрытие и возврат экземпляра | toggle() | function |
| 6 | Удаление или создание контейнера | switchMount() | function |
| 7 | Категории с названиями и списками видов | categories | object[] |
| 8 | Сообщение о результате ввода | notice | string |
| 9 | Ввод через prompt и проверка названия | askName() | function |
| 10 | Добавление категории и вида транспорта | addCategory(), addItem() | function |
| 11 | Наличие компонента чата | open | boolean |
| 12 | Лента и вводимая строка | messages, draft | object[], string |
| 13 | Идентификатор таймера и признак набора ответа | timer, typing | number / null, boolean |
| 14 | Отправка текста и ответ на последнюю реплику | send(), reply() | function |
| 15 | Сброс отложенного ответа | cancelReply() | function |
| 16 | Наблюдаемая длина ленты | messages.length | number |
| 17 | Область прокрутки после обновления DOM | $refs.feed | HTMLElement |

## 8. Содержательная часть

### 8.1. Активация и деактивация счётчика

Компонент Counter передаёт названия хуков родителю событием hook. Журнал расположен вне KeepAlive, поэтому в нём остаётся запись об удалении счётчика. Самая новая запись отображается сверху.

При первом открытии журнал содержит beforeCreate, created, beforeMount, mounted и activated. Нажатие «+1» меняет count и вызывает beforeUpdate и updated. После нажатия «Скрыть» компонент покидает видимую часть страницы, но его состояние остаётся в кэше.

![Рисунок 6 – Скрытый счётчик и событие deactivated](screenshots/hooks-hidden.png)

Описание KeepAlive — https://vuejs.org/guide/built-ins/keep-alive.html#lifecycle-of-cached-instance

#### Возврат и удаление экземпляра

При возврате сработал activated, счётчик сохранил значение 1. При удалении активного экземпляра вызваны beforeUnmount, deactivated и unmounted. После команды «Создать» значение снова равно нулю.

![Рисунок 7 – Значение счётчика после возврата из кэша](screenshots/hooks-active.png)

![Рисунок 8 – Размонтирование компонента и освобождение кэша](screenshots/hooks-unmounted.png)

#### index-hooks_Tumasyan_T_A.html

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Жизненный цикл компонента · Практикум Vue</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <div class="bar">
      <strong class="brand">Практикум Vue</strong>
      <nav aria-label="Задачи">
        <a href="index-hooks_Tumasyan_T_A.html" aria-current="page">4.1 Хуки</a>
        <a href="index-v-for_Tumasyan_T_A.html">4.2 Списки</a>
        <a href="index-watches_Tumasyan_T_A.html">4.3 Наблюдатели</a>
      </nav>
    </div>
  </header>
  <main id="app" v-cloak>
    <p class="label">Вариант 7 / KeepAlive</p>
    <h1>Жизненный цикл компонента</h1>
    <p>Увеличьте счётчик, скройте его и верните. Сравните результат с повторным созданием.</p>

    <div class="columns">
      <section>
        <div class="row">
          <h2>Счётчик</h2>
          <span class="status" :class="{ idle: !visible || !running }">
            {{ !running ? 'Размонтирован' : visible ? 'Активен' : 'В кэше' }}
          </span>
        </div>
        <keep-alive v-if="running">
          <counter v-if="visible" @hook="record"></counter>
        </keep-alive>
        <div class="placeholder" v-if="!running || !visible">
          <strong>{{ running ? 'Счётчик скрыт' : 'Кэш очищен' }}</strong>
          <p>{{ running ? 'KeepAlive сохраняет экземпляр и его значение.' : 'Новый счётчик начнёт с нуля.' }}</p>
        </div>
        <div class="controls">
          <button :disabled="!running" @click="toggle">{{ visible ? 'Скрыть' : 'Вернуть' }}</button>
          <button @click="switchMount">{{ running ? 'Размонтировать' : 'Создать' }}</button>
        </div>
      </section>
      <section class="journal">
        <div class="row">
          <h2>Журнал хуков</h2>
          <button class="link" @click="events = []" :disabled="!events.length">Очистить журнал</button>
        </div>
        <ol v-if="events.length" reversed>
          <li v-for="(name, index) in events" :key="events.length - index">
            <small>{{ events.length - index }}</small>
            <code>{{ name }}</code>
            <span>{{ descriptions[name] }}</span>
          </li>
        </ol>
        <p v-else>Здесь появятся следующие вызовы хуков.</p>
      </section>
    </div>
  </main>

  <template id="counter">
    <div class="counter">
      <output>{{ count }}</output>
      <button class="primary" @click="count++" aria-label="Увеличить на один">+1</button>
    </div>
  </template>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    const Counter = {
      template: '#counter',
      emits: ['hook'],
      data() {
        return { count: 0 };
      },
      beforeCreate() { this.$emit('hook', 'beforeCreate'); },
      created() { this.$emit('hook', 'created'); },
      beforeMount() { this.$emit('hook', 'beforeMount'); },
      mounted() { this.$emit('hook', 'mounted'); },
      activated() { this.$emit('hook', 'activated'); },
      deactivated() { this.$emit('hook', 'deactivated'); },
      beforeUpdate() { this.$emit('hook', 'beforeUpdate'); },
      updated() { this.$emit('hook', 'updated'); },
      beforeUnmount() { this.$emit('hook', 'beforeUnmount'); },
      unmounted() { this.$emit('hook', 'unmounted'); }
    };

    Vue.createApp({
      components: { Counter },
      data() {
        return {
          running: true,
          visible: true,
          events: [],
          descriptions: {
            beforeCreate: 'До создания',
            created: 'Создан',
            beforeMount: 'До монтажа',
            mounted: 'Смонтирован',
            activated: 'Активирован',
            deactivated: 'Деактивирован',
            beforeUpdate: 'До обновления',
            updated: 'Обновлён',
            beforeUnmount: 'До размонтирования',
            unmounted: 'Размонтирован'
          }
        };
      },
      methods: {
        record(name) {
          this.events.unshift(name);
        },
        toggle() {
          this.visible = !this.visible;
        },
        switchMount() {
          this.running = !this.running;
          this.visible = true;
        }
      }
    }).mount('#app');
  </script>
</body>
</html>
```

#### Сеть Петри счётчика

Скрытие и возврат относятся к одному экземпляру. Удаление контейнера завершает его жизненный цикл. Повторное создание открывает новый цикл.

![Рисунок 9 – Полная сеть Петри управления счётчиком](diagrams/hooks-petri.png)

#### DFD счётчика

Значение счётчика принадлежит дочернему компоненту, а журнал вызовов хранит родитель. По имени события родитель подбирает русское пояснение.

![Рисунок 10 – Потоки данных счётчика и журнала](diagrams/hooks-dfd.png)

#### BPMN счётчика

Пользователь выбирает действие с компонентом. Vue обновляет значение, меняет активность сохранённого экземпляра либо освобождает его при удалении контейнера.

![Рисунок 11 – Взаимодействие пользователя с демонстрацией KeepAlive](diagrams/hooks-bpmn.png)

### 8.2. Двухуровневый список транспорта

Внешний цикл строит список категорий с круглыми маркерами. Внутренний цикл выводит виды транспорта с квадратными маркерами. Общая кнопка добавляет категорию. Кнопка внутри категории передаёт выбранный объект методу addItem.

Я добавил категорию «Космический» и вид транспорта «Ракета». Сравнение названий игнорирует регистр и пробелы по краям. Отмена prompt сохраняет исходный список. Проверка повторов для видов действует в пределах выбранной категории.

![Рисунок 12 – Список после добавления категории и вида транспорта](screenshots/transport.png)

#### index-v-for_Tumasyan_T_A.html

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Транспорт · Практикум Vue</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <div class="bar">
      <strong class="brand">Практикум Vue</strong>
      <nav aria-label="Задачи">
        <a href="index-hooks_Tumasyan_T_A.html">4.1 Хуки</a>
        <a href="index-v-for_Tumasyan_T_A.html" aria-current="page">4.2 Списки</a>
        <a href="index-watches_Tumasyan_T_A.html">4.3 Наблюдатели</a>
      </nav>
    </div>
  </header>
  <main id="app" v-cloak>
    <p class="label">Вариант 7 / v-for</p>
    <div class="row">
      <h1>Транспорт</h1>
      <button class="primary" @click="addCategory">+ Добавить категорию</button>
    </div>
    <p>Создайте категорию или добавьте вид транспорта в одну из существующих.</p>
    <p v-if="notice" role="status">{{ notice }}</p>

    <ul class="categories">
      <li v-for="category in categories" :key="category.name">
        <h2>{{ category.name }}</h2>
        <ul>
          <li v-for="item in category.items" :key="item">{{ item }}</li>
        </ul>
        <p v-if="!category.items.length">Пока нет видов транспорта.</p>
        <button class="link" @click="addItem(category)"
                :aria-label="'Добавить вид транспорта в категорию «' + category.name + '»'">
          + Добавить вид
        </button>
      </li>
    </ul>
  </main>

  <script src="vendor/vue.global.prod.js"></script>
  <script>
    Vue.createApp({
      data() {
        return {
          categories: [
            { name: 'Водный', items: ['Лодка', 'Катер', 'Паром'] },
            { name: 'Железнодорожный', items: ['Дрезина', 'Электропоезд', 'Тепловоз'] },
            { name: 'Воздушный', items: ['Самолёт', 'Вертолёт', 'Дирижабль'] },
            { name: 'Автомобильный', items: ['Автобус', 'Легковой автомобиль', 'Грузовик'] },
            { name: 'Гужевой', items: ['Повозка', 'Карета', 'Сани'] }
          ],
          notice: ''
        };
      },
      methods: {
        askName(question, names) {
          this.notice = '';
          const answer = window.prompt(question);
          if (answer === null) return;
          const name = answer.trim();
          if (!name) {
            this.notice = 'Введите непустое название.';
          } else if (names.some(item => item.toLowerCase() === name.toLowerCase())) {
            this.notice = 'Такое название уже есть в этом списке.';
          } else {
            return name;
          }
        },
        addCategory() {
          const name = this.askName('Название категории', this.categories.map(c => c.name));
          if (name) this.categories.push({ name, items: [] });
        },
        addItem(category) {
          const item = this.askName('Вид транспорта в категории «' + category.name + '»', category.items);
          if (item) category.items.push(item);
        }
      }
    }).mount('#app');
  </script>
</body>
</html>
```

#### Сеть Петри пополнения списка

Из исходного состояния можно вызвать ввод на любом уровне. После подтверждения допустимого названия список изменяется. Отмена возвращает пользователя к списку.

![Рисунок 13 – Полная сеть Петри добавления элемента](diagrams/v-for-petri.png)

#### DFD списка транспорта

Для нового вида важны название и выбранная категория. Результатом проверки служит обновлённый список или сообщение об ошибке ввода.

![Рисунок 14 – Потоки данных списка транспорта](diagrams/v-for-dfd.png)

#### BPMN пополнения списка

Пользователь выбирает уровень и вводит название. Приложение проверяет его до изменения массива. При следующем обращении можно дополнить другую категорию.

![Рисунок 15 – Добавление категории или вида транспорта](diagrams/v-for-bpmn.png)

### 8.3. Наблюдатель длины переписки

Каждое непустое сообщение отменяет предыдущий таймер. Через 1,5 с после последнего ввода бот добавляет ответ и одновременно убирает индикатор. После изменения messages.length метод $nextTick ждёт обновления DOM. Только затем выполняется прокрутка к нижней границе.

![Рисунок 16 – Набор ответа после двух сообщений](screenshots/chat-typing.png)

![Рисунок 17 – Один ответ на последнюю реплику](screenshots/chat-reply.png)

#### index-watches_Tumasyan_T_A.html

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Чат с ботом · Практикум Vue</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header>
    <div class="bar">
      <strong class="brand">Практикум Vue</strong>
      <nav aria-label="Задачи">
        <a href="index-hooks_Tumasyan_T_A.html">4.1 Хуки</a>
        <a href="index-v-for_Tumasyan_T_A.html">4.2 Списки</a>
        <a href="index-watches_Tumasyan_T_A.html" aria-current="page">4.3 Наблюдатели</a>
      </nav>
    </div>
  </header>
  <main id="app" class="chat" v-cloak>
    <p class="label">Вариант 7 / watch</p>
    <div class="row">
      <h1>Чат с ботом</h1>
      <button @click="open = !open">{{ open ? 'Закрыть чат' : 'Открыть чат' }}</button>
    </div>
    <p>Ответ через 1,5 с после последней фразы. При закрытии чата история удаляется.</p>
    <chat-window v-if="open"></chat-window>
    <section v-else class="placeholder">Чат закрыт. Откройте его, чтобы начать новую беседу.</section>
  </main>

  <template id="chat-window">
    <section>
      <div class="feed" ref="feed" role="log" aria-label="Переписка">
        <p v-for="(message, index) in messages" :key="index" :class="message.author">
          <strong>{{ message.author === 'bot' ? 'Бот' : 'Вы' }}</strong>
          {{ message.text }}
        </p>
        <p v-if="typing" class="typing">Бот печатает…</p>
      </div>
      <form @submit.prevent="send">
        <input v-model="draft" aria-label="Сообщение" autocomplete="off"
               placeholder="Сообщение (Enter)">
        <button class="primary" :disabled="!draft.trim()">Отправить</button>
      </form>
    </section>
  </template>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    const ChatWindow = {
      template: '#chat-window',
      data() {
        return {
          messages: [{ author: 'bot', text: 'Привет! Я эхо-бот. Повторю вашу последнюю фразу.' }],
          draft: '',
          timer: null,
          typing: false
        };
      },
      watch: {
        'messages.length'() {
          this.$nextTick(() => {
            const feed = this.$refs.feed;
            if (feed) feed.scrollTop = feed.scrollHeight;
          });
        }
      },
      methods: {
        send() {
          const text = this.draft.trim();
          if (!text) return;
          this.cancelReply();
          this.messages.push({ author: 'user', text });
          this.draft = '';
          this.typing = true;
          this.timer = setTimeout(this.reply, 1500);
        },
        reply() {
          const last = this.messages[this.messages.length - 1];
          this.messages.push({ author: 'bot', text: 'Вы написали «' + last.text + '»' });
          this.typing = false;
          this.timer = null;
        },
        cancelReply() {
          clearTimeout(this.timer);
          this.timer = null;
          this.typing = false;
        }
      },
      beforeUnmount() {
        this.cancelReply();
      }
    };
    Vue.createApp({
      components: { ChatWindow },
      data() {
        return { open: true };
      }
    }).mount('#app');
  </script>
</body>
</html>
```

#### Сеть Петри диалога

Запуск таймера переводит чат в режим ожидания. Переход к ответу зависит от события срабатывания таймера. Повторная отправка отменяет прежний вызов и начинает новое ожидание.

![Рисунок 18 – Полная сеть Петри сеанса чата](diagrams/watches-petri.png)

#### DFD переписки

Компонент хранит сообщения, текст ввода и состояние ожидания ответа. Наблюдатель использует длину ленты, а бот формирует ответ по последнему сообщению.

![Рисунок 19 – Потоки данных чата](diagrams/watches-dfd.png)

#### BPMN диалога

Пока бот готовит ответ, пользователь может отправить новую реплику или закрыть чат. Вызов beforeUnmount отменяет запланированный ответ при удалении окна переписки.

![Рисунок 20 – Сеанс чата с отложенным ответом](diagrams/watches-bpmn.png)

## 9. Вывод

Счётчик сохранил значение при деактивации и начал с нуля после создания нового экземпляра. Вложенные циклы отобразили добавленные элементы на выбранных уровнях. В чате повторный ввод оставил один отложенный ответ, а прокрутка сработала после отрисовки сообщений.
