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
