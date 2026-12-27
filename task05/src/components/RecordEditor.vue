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
