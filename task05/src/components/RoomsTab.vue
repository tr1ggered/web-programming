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
