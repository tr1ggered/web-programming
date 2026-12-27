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
