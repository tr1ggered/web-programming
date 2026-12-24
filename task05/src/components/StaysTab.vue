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
