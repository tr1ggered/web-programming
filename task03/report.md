# Последовательный и разветвляющийся вычислительные процессы во Vue.js

Российский университет транспорта (МИИТ)

Институт железнодорожного транспорта

Отчёт по практическому заданию 03

Дисциплина «Web-программирование»

Вариант 7

Выполнил Тумасян Тигран Аршакович, группа ТКИ-541

Проверил Сафронов Антон Игоревич

Москва, 2026

<!-- pagebreak -->

## 1. Цель работы

Освоить параметрическую подстановку, обработку событий, связывание ввода и условную отрисовку во Vue.js. Описать каждое приложение как технологический процесс с помощью сети Петри, DFD и BPMN.

## 2. Формулировка задачи

По варианту № 7 я разработал четыре локальные страницы. На первой Vue подставляет логотип JavaScript, высоту 200 пикселей и рамку 5 пикселей. При наведении появляется имя файла.

На второй странице сочетание Ctrl+S в текстовом поле открывает Alert с подсказкой о сохранении через Ctrl+Click. На третьей символы, слова и предложения пересчитываются после ухода из многострочного поля.

На четвёртой странице три радиокнопки переключают карточки одного товара. В характеристиках есть кнопка расширенного режима, а в отзывах доступ к полю ввода зависит от флажка «Авторизован».

## 3. Локальное подключение Vue.js

Использовал глобальную сборку Vue 3.5.47 с компилятором шаблонов. Скачал файл `vue.global.prod.js` с CDN jsDelivr и поместил его в каталог `vendor`. Все четыре страницы подключают один и тот же файл через относительный адрес.

Адрес сборки для сохранения локальной копии — `https://cdn.jsdelivr.net/npm/vue@3.5.47/dist/vue.global.prod.js`.

Страницы открываются напрямую как локальные HTML-файлы. В браузере Vue обрабатывает разметку внутри `#app`. Для запуска достаточно сохранить файлы задания вместе. Проверил в Chrome с отключённой сетью. Во время проверки обращений к HTTP-ресурсам не было.

Сборка Vue и логотип из проекта logo.js распространяются по лицензии MIT. Тексты лицензий приложены в каталоге `vendor`.

<!-- pagebreak -->

## 4. Соответствие переменных и методов

| Страница | Переменная или метод | Назначение |
| --- | --- | --- |
| 01 | imageName | Имя файла логотипа и текст подписи. |
| 01 | imageHeight, imageBorder | Высота изображения и оформление рамки. |
| 01 | filenameVisible | Видимость имени файла при наведении. |
| 02 | draft, status | Текст поля и сообщение возле кнопки. |
| 02 | downloadUrl | Адрес с UTF-8 содержимым файла text.txt. |
| 02 | handleShortcut(event) | Отмена стандартного действия Ctrl+S и показ Alert. |
| 02 | saveText() | Запуск скачивания по Ctrl+Click. |
| 03 | text | Текст после фиксации значения директивой v-model.lazy. |
| 03 | counts | Вычисляемое число символов, слов и предложений. |
| 03 | characters, words, sentences | Объекты Intl.Segmenter для трёх видов подсчёта. |
| 04 | activeCard | Активный раздел карточки, выбранный радиокнопкой. |
| 04 | expanded, authorized | Признаки расширенного режима и условной авторизации. |
| 04 | reviewDraft | Черновик отзыва в памяти открытой страницы. |

<!-- pagebreak -->

## 5. Параметрическая подстановка v-bind

Параметры Vue задают путь, высоту и рамку изображения. Локальный файл `javascript.png` имеет размер 1052 × 1052 пикселя. При наведении Vue снимает атрибут `hidden` с подписи, а при уходе указателя возвращает его.

Файл [листинга](index01_tumasyan_t_a.html).

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Логотип JavaScript</title>
</head>
<body style="margin: 0; padding: 24px 12px; background: #edf2f7;
             color: #17243b; font-family: system-ui, sans-serif">
  <main id="app" style="max-width: 640px; margin: auto; padding: 24px;
                        background: white; border-radius: 12px">
    <h1 style="margin-top: 0">Логотип JavaScript</h1>
    <figure style="margin: 0">
      <img v-bind:src="imageName" v-bind:height="imageHeight"
           v-bind:style="{ border: imageBorder }"
           v-on:mouseenter="filenameVisible = true"
           v-on:mouseleave="filenameVisible = false"
           alt="Логотип JavaScript">
      <figcaption v-bind:hidden="!filenameVisible">{{ imageName }}</figcaption>
    </figure>
  </main>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    Vue.createApp({
      data() {
        return {
          imageName: 'javascript.png',
          imageHeight: 200,
          imageBorder: '5px solid #26354d',
          filenameVisible: false
        };
      }
    }).mount('#app');
  </script>
</body>
</html>
```

<!-- pagebreak -->

### Проверка отображения логотипа

Проверил загрузку изображения, высоту 200 пикселей и рамку 5 пикселей. При наведении под изображением появляется имя файла, при уходе указателя подпись скрывается.

![Рисунок 1 — Логотип до наведения](screenshots/01-normal.png)

![Рисунок 2 — Имя файла при наведении](screenshots/01-hover.png)

<!-- pagebreak -->

### Модели процесса — отображение логотипа

Приложение подставляет параметры в разметку и выводит логотип. Движение указателя меняет видимость подписи без повторной загрузки источника.

![Рисунок 3 — Полная сеть Петри](diagrams/01-petri.png)

![Рисунок 4 — Диаграмма потоков данных DFD](diagrams/01-dfd.png)

<!-- pagebreak -->

### BPMN. Показ имени файла

Пользователь наводит указатель на логотип, читает имя файла и отводит указатель. Приложение обрабатывает два разных события, mouseenter и mouseleave. Первое открывает подпись, второе скрывает её.

![Рисунок 5 — Показ имени файла](diagrams/01-bpmn.png)

<!-- pagebreak -->

## 6. Методы и события v-on

Обработчик в текстовом поле проверяет клавишу S при нажатом Ctrl. Для этой команды он отменяет стандартное действие и показывает Alert. Для сохранения текста я добавил скачивание UTF-8 файла `text.txt` через Ctrl+Click по кнопке.

Файл [листинга](index02_tumasyan_t_a.html).

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Сохранение текста</title>
</head>
<body style="margin: 0; padding: 24px 12px; background: #edf2f7;
             color: #17243b; font-family: system-ui, sans-serif">
  <main id="app" style="max-width: 640px; margin: auto; padding: 24px;
                        background: white; border-radius: 12px">
    <h1 style="margin-top: 0">Сохранение текста</h1>
    <p>
      <label for="draft">Текст для сохранения</label><br>
      <input id="draft" type="text"
             v-on:input="draft = $event.target.value"
             v-on:keydown.ctrl.exact="handleShortcut"
             style="width: 100%; box-sizing: border-box; padding: 8px">
    </p>
    <button type="button" v-on:click.ctrl.exact="saveText">
      Сохранить текст
    </button>
    <a ref="download" v-bind:href="downloadUrl" download="text.txt" hidden></a>
    <p role="status">{{ status }}</p>
  </main>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    Vue.createApp({
      data() {
        return { draft: '', status: '' };
      },
      computed: {
        downloadUrl() {
          return 'data:text/plain;charset=utf-8,' + encodeURIComponent(this.draft);
        }
      },
      methods: {
        handleShortcut(event) {
          if (event.code !== 'KeyS') return;

          event.preventDefault();
          this.status = 'Для сохранения текста удерживайте Ctrl '
                      + 'и нажмите «Сохранить текст».';
          window.alert(this.status);
        },
        saveText() {
          this.$refs.download.click();
          this.status = 'Скачивание файла text.txt запущено.';
        }
      }
    }).mount('#app');
  </script>
</body>
</html>
```

<!-- pagebreak -->

### Проверка сочетаний клавиш

При Ctrl+S в поле браузер показал Alert с подсказкой, после закрытия она осталась возле кнопки. Обычный щелчок не запустил скачивание. При Ctrl+Click проверил имя скачанного файла и его содержимое.

![Рисунок 6 — Подсказка после закрытия Alert](screenshots/02-hint.png)

![Рисунок 7 — Подтверждение после Ctrl+Click](screenshots/02-saved.png)

<!-- pagebreak -->

### Модели процесса — сохранение текста

Пользователь вводит текст и либо открывает подсказку сочетанием Ctrl+S, либо запускает скачивание сочетанием Ctrl+Click. После ответа приложение ожидает следующего действия.

![Рисунок 8 — Полная сеть Петри](diagrams/02-petri.png)

![Рисунок 9 — Диаграмма потоков данных DFD](diagrams/02-dfd.png)

<!-- pagebreak -->

### BPMN. Выбор команды сохранения

Пользователь выбирает между подсказкой и скачиванием. После Ctrl+S можно закрыть подсказку и сразу нажать кнопку с зажатой клавишей Ctrl. Текст остаётся в поле.

![Рисунок 10 — Выбор команды сохранения](diagrams/02-bpmn.png)

<!-- pagebreak -->

## 7. Параметрическая связка v-model.lazy

Директива `v-model.lazy` сохраняет значение при событии `change`, которое для отредактированного поля поступает после потери фокуса. Вычисляемое свойство считает графемы, словоподобные сегменты и сегменты предложений, содержащие букву или цифру.

Файл [листинга](index03_tumasyan_t_a.html).

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Подсчёт символов, слов и предложений</title>
</head>
<body style="margin: 0; padding: 24px 12px; background: #edf2f7;
             color: #17243b; font-family: system-ui, sans-serif">
  <main id="app" style="max-width: 640px; margin: auto; padding: 24px;
                        background: white; border-radius: 12px">
    <h1 style="margin-top: 0">Подсчёт символов, слов и предложений</h1>
    <p>
      <label for="counted-text">Текст для подсчёта</label><br>
      <textarea id="counted-text" rows="4" v-model.lazy="text"
                aria-describedby="instruction"
                style="width: 100%; box-sizing: border-box; padding: 8px">
      </textarea>
    </p>
    <p id="instruction">Подсчёт обновится, когда поле потеряет фокус.</p>
    <p role="status" style="padding: 12px; background: #edf2f7">
      Символов {{ counts.characters }} · слов {{ counts.words }} ·
      предложений {{ counts.sentences }}
    </p>
  </main>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    const characters = new Intl.Segmenter('ru');
    const words = new Intl.Segmenter('ru', { granularity: 'word' });
    const sentences = new Intl.Segmenter('ru', { granularity: 'sentence' });

    Vue.createApp({
      data() {
        return { text: '' };
      },
      computed: {
        counts() {
          return {
            characters: Array.from(characters.segment(this.text)).length,
            words: Array.from(words.segment(this.text))
              .filter(part => part.isWordLike).length,
            sentences: Array.from(sentences.segment(this.text))
              .filter(part => /[\p{L}\p{N}]/u.test(part.segment)).length
          };
        }
      }
    }).mount('#app');
  </script>
</body>
</html>
```

<!-- pagebreak -->

### Проверка подсчёта

Во время ввода сохраняются предыдущие результаты. После переключения фокуса клавишей Tab для строки «Иван читает. Анна пишет!» получено 24 символа, 4 слова и 2 предложения. Пробелы и знаки препинания учитываются в количестве символов.

![Рисунок 11 — Ввод текста при активном поле](screenshots/03-edit.png)

![Рисунок 12 — Обновлённые результаты после ухода из поля](screenshots/03-result.png)

<!-- pagebreak -->

### Модели процесса — подсчёт текста

Текст передаётся на подсчёт после подтверждённого изменения поля. Приложение выводит три значения и ждёт очередного изменения.

![Рисунок 13 — Полная сеть Петри](diagrams/03-petri.png)

![Рисунок 14 — Диаграмма потоков данных DFD](diagrams/03-dfd.png)

<!-- pagebreak -->

### BPMN. Проверка результатов подсчёта

Пользователь редактирует текст и переводит фокус за пределы поля. Приложение получает событие change и пересчитывает показатели. Пользователь сверяет числа с текстом и при необходимости возвращается к редактированию.

![Рисунок 15 — Проверка результатов подсчёта](diagrams/03-bpmn.png)

<!-- pagebreak -->

## 8. Условная отрисовка v-if

Карточки настольной лампы разделены на три шаблона. Выбор радиокнопки определяет, какой шаблон будет вставлен в страницу. Дополнительные параметры и поле отзыва подчиняются отдельным условиям внутри своих шаблонов.

Файл [листинга](index04_tumasyan_t_a.html).

```html
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Настольная лампа «Линия»</title>
</head>
<body style="margin: 0; padding: 24px 12px; background: #edf2f7;
             color: #17243b; font-family: system-ui, sans-serif">
  <main id="app" style="max-width: 640px; margin: auto; padding: 24px;
                        background: white; border-radius: 12px">
    <h1 style="margin-top: 0">Настольная лампа «Линия»</h1>
    <fieldset style="border: 1px solid #bcc8d6">
      <legend>Раздел карточки</legend>
      <label>
        <input type="radio" name="card" value="brief" v-model="activeCard">
        Краткое описание
      </label><br>
      <label>
        <input type="radio" name="card" value="specs" v-model="activeCard">
        Подробные характеристики
      </label><br>
      <label>
        <input type="radio" name="card" value="reviews" v-model="activeCard">
        Отзывы
      </label>
    </fieldset>

    <template v-if="activeCard === 'brief'">
      <section>
        <h2>Краткое описание</h2>
        <p>Лампа с регулируемым наклоном для рабочего стола.</p>
      </section>
    </template>
    <template v-else-if="activeCard === 'specs'">
      <section>
        <h2>Подробные характеристики</h2>
        <ul>
          <li>Высота 36 см</li>
          <li>Питание USB-C, 5 В</li>
          <li>Цветовая температура 4000 К</li>
        </ul>
        <button type="button" v-bind:aria-pressed="expanded"
                v-on:click="expanded = !expanded">
          Расширенный режим
        </button>
        <section v-if="expanded">
          <h3>Скрытые параметры</h3>
          <ul>
            <li>Мощность 5 Вт</li>
            <li>Длина кабеля 1,5 м</li>
          </ul>
        </section>
      </section>
    </template>
    <template v-else>
      <section>
        <h2>Отзывы</h2>
        <p>Отзывов пока нет.</p>
        <label><input type="checkbox" v-model="authorized"> Авторизован</label>
        <section v-if="authorized">
          <h3>Написать отзыв</h3>
          <label for="review">Текст отзыва</label><br>
          <textarea id="review" rows="3" v-model="reviewDraft"
                    style="width: 100%; box-sizing: border-box"></textarea>
        </section>
      </section>
    </template>
  </main>
  <script src="vendor/vue.global.prod.js"></script>
  <script>
    Vue.createApp({
      data() {
        return {
          activeCard: 'brief',
          expanded: false,
          authorized: false,
          reviewDraft: ''
        };
      }
    }).mount('#app');
  </script>
</body>
</html>
```

<!-- pagebreak -->

### Проверка описания и характеристик

![Рисунок 16 — Начальная карточка с кратким описанием](screenshots/04-brief.png)

![Рисунок 17 — Характеристики до включения расширенного режима](screenshots/04-specs.png)

![Рисунок 18 — Дополнительные параметры после включения режима](screenshots/04-expanded.png)

<!-- pagebreak -->

### Проверка вкладки отзывов

Флажок «Авторизован» моделирует доступ к блоку ввода. Проверил, что блок появляется при установке флажка и исчезает при его снятии. Проверил возврат между разделами с сохранением выбранных признаков.

![Рисунок 19 — Отзывы до выбора флажка](screenshots/04-reviews.png)

![Рисунок 20 — Поле отзыва после выбора флажка](screenshots/04-authorized.png)

<!-- pagebreak -->

### Модели процесса — переключение карточек

Пользователь меняет раздел или доступный в нём параметр. Приложение обновляет состояние и по нему отрисовывает активный шаблон и его условные блоки.

![Рисунок 21 — Полная сеть Петри](diagrams/04-petri.png)

![Рисунок 22 — Диаграмма потоков данных DFD](diagrams/04-dfd.png)

<!-- pagebreak -->

### BPMN. Управление карточкой товара

Пользователь может сменить раздел. Кнопка режима доступна только в характеристиках, а флажок «Авторизован» только в отзывах. Приложение учитывает состояние выбранного элемента управления при показе раздела.

![Рисунок 23 — Управление карточкой товара](diagrams/04-bpmn.png)

<!-- pagebreak -->

## 9. Вывод

В четырёх приложениях я проверил, как выбор директивы Vue влияет на момент обновления страницы. Наиболее заметна разница между немедленной реакцией на событие и обновлением после окончания ввода.

На странице с логотипом директива v-bind связывает путь к изображению, высоту и рамку с данными приложения. При наведении меняется только признак видимости подписи. Когда я отвёл указатель, имя файла исчезло, а изображение сохранило размер и положение.

В редакторе обработчики v-on разделили две команды. Нажатие Ctrl+S в поле открыло подсказку, а нажатие кнопки с зажатой клавишей Ctrl запустило скачивание. Я открыл файл text.txt и сравнил его содержимое с введённой строкой. Кириллица и знаки препинания сохранились.

В счётчике директива v-model.lazy позволила отложить пересчёт до завершения правки. Пока я набирал строку «Иван читает. Анна пишет!», на экране оставались прежние значения. После нажатия Tab появились 24 символа, 4 слова и 2 предложения. Пробелы и знаки препинания вошли в число символов, но не увеличили число слов.

В карточке товара v-if определяет, какой раздел виден на странице. Я ввёл текст отзыва, перешёл к краткому описанию и вернулся. Поле появилось вновь с прежним текстом. Это возможно, потому что черновик хранится в данных приложения и сохраняется при удалении поля из разметки.

Таким образом, для подписи важна реакция на каждое движение указателя через границу изображения, для подсчёта важен законченный ввод, а для карточки важно сохранить данные между переключениями. Во всех четырёх случаях поведение удалось проверить без подключения к сети.
