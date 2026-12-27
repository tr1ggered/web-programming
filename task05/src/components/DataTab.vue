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
