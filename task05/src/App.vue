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
