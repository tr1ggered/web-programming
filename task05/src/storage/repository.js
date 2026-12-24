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
