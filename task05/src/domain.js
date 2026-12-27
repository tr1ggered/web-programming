export const categories = ['Стандарт', 'Комфорт', 'Люкс']
export const amenities = { fridge: 'Холодильник', tv: 'Телевизор', bar: 'Бар' }
export const statuses = { booked: 'Бронь', occupied: 'Заселение' }
export const money = n => n.toLocaleString('ru-RU') + ' ₽'
export const shortDate = s => s.split('-').reverse().join('.')

export function day(offset = 0) {
  const d = new Date()
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset))
    .toISOString().slice(0, 10)
}

export function nights({ start, end }) {
  return (Date.parse(end) - Date.parse(start)) / 86400000
}

export function nightly(room) {
  return 1200 + 500 * room.capacity + 700 * (room.rooms - 1)
    + [0, 600, 1500][categories.indexOf(room.category)]
    + 200 * room.fridge + 150 * room.tv + 350 * room.bar
}

export function total(room, guest, stay) {
  const { adults, children } = stay
  const factor = (adults + 0.5 * children) / (adults + children)
  return Math.round(nightly(room) * nights(stay) * factor * (100 - guest.discount) / 100)
}

export const overlaps = (a, b) => a.start < b.end && b.start < a.end

function check(ok, field, message) {
  if (!ok) throw { field, message }
}
const integer = (n, min, max) => Number.isInteger(n) && n >= min && n <= max
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const validDate = s => typeof s === 'string' && /^[1-9]\d{3}-\d\d-\d\d$/.test(s)
  && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s)

export function validate(data) {
  const { rooms, guests, stays } = data
  for (const list of [rooms, guests, stays]) {
    check(Array.isArray(list), 'file', 'Отсутствует список номеров, гостей или размещений.')
    const ids = new Set()
    for (const row of list) {
      check(typeof row?.id === 'string' && uuid.test(row.id) && !ids.has(row.id),
        'id', 'Не указан UUID или найден дубликат.')
      ids.add(row.id)
    }
  }
  const numbers = new Set()
  for (const room of rooms) {
    check(integer(room.number, 1, 9999), 'number', 'Номер должен быть целым от 1 до 9999.')
    check(!numbers.has(room.number), 'number', 'Такой номер уже существует.')
    numbers.add(room.number)
    check(categories.includes(room.category), 'category', 'Выберите категорию номера.')
    check(integer(room.capacity, 1, 12), 'capacity', 'Число мест должно быть от 1 до 12.')
    check(integer(room.rooms, 1, 6), 'rooms', 'Число комнат должно быть от 1 до 6.')
    for (const key of Object.keys(amenities))
      check(typeof room[key] === 'boolean', key, 'Укажите наличие удобств.')
  }
  const names = new Set()
  for (const guest of guests) {
    check(typeof guest.name === 'string' && guest.name.trim() && guest.name.length <= 40,
      'name', 'Укажите псевдоним гостя длиной до 40 символов.')
    const name = guest.name.trim().toLowerCase()
    check(!names.has(name), 'name', 'Этот псевдоним уже используется.')
    names.add(name)
    check(integer(guest.discount, 0, 30), 'discount', 'Скидка должна быть целой от 0 до 30 %.')
  }
  const previous = []
  for (const s of stays) {
    const room = rooms.find(r => r.id === s.roomId)
    check(room, 'roomId', 'Выберите номер. Номер из размещения нельзя удалить.')
    check(guests.some(g => g.id === s.guestId), 'guestId',
      'Выберите гостя. Гостя из размещения нельзя удалить.')
    check(typeof s.status === 'string' && Object.hasOwn(statuses, s.status), 'status', 'Неизвестный статус.')
    check(validDate(s.start) && validDate(s.end) && s.start < s.end, 'end', 'Выезд должен быть позже заезда.')
    check(s.status !== 'occupied' || s.start <= day(), 'start', 'Для будущей даты оформите бронь.')
    check(integer(s.adults, 1, 12), 'adults', 'Нужен хотя бы один взрослый.')
    check(integer(s.children, 0, 11), 'children', 'Допустимо от 0 до 11 детей.')
    check(s.adults + s.children <= room.capacity, 'capacity', 'Для группы недостаточно мест в номере.')
    for (const p of previous) {
      if (!overlaps(s, p)) continue
      check(p.roomId !== s.roomId, 'roomId', 'Номер уже занят на эти даты.')
      check(p.guestId !== s.guestId, 'guestId', 'У гостя уже есть размещение на эти даты.')
    }
    previous.push(s)
  }
  return data
}
