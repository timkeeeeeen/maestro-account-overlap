import {compare,report} from './check.mjs'
const get = id => document.getElementById(id)
const body = document.querySelector('tbody')
let result
function reset() {
  result = undefined
  get('output').hidden = true
  get('message').textContent = ''
  get('counts').replaceChildren()
  body.replaceChildren()
}
function clear() {
  reset()
  get('sales').value = get('exclude').value = ''
}
function run() {
  reset()
  try {
    result = compare(get('sales').value, get('exclude').value)
  } catch (error) {
    get('message').textContent = error.message
    return
  }
  get('message').textContent = 'Duplicate rows removed from sales list (' + result.duplicates + ') and exclusions (' + result.repeatedExclusions + ').'
  for (const status of ['Exclude','Review','Unmatched']) {
    const label = document.createElement('div')
    const value = document.createElement('strong')
    value.textContent = result.rows.filter(r => r.status === status).length
    label.append(value, status)
    get('counts').append(label)
  }
  for (const row of result.rows.slice(0,100)) {
    const tr = body.insertRow()
    for (const text of [row.host,row.status,row.example || '—']) tr.insertCell().textContent = text
  }
  get('limit').textContent = result.rows.length > 100 ? 'Showing the first 100 domains. The CSV includes all results.' : ''
  get('output').hidden = false
}
get('sales').oninput = get('exclude').oninput = reset
get('clear').onclick = clear
get('run').onclick = run
get('demo').onclick = () => {
  if ((get('sales').value || get('exclude').value) && !confirm('Replace both lists with examples?')) return
  get('sales').value = 'www.north.example\nNorth.example\neast.example\nshop.west.example\nsouth.example'
  get('exclude').value = 'north.example\nwest.example\nuk.south.example'
  run()
}
get('download').onclick = () => {
  if (!result) return
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([report(result)],{type:'text/csv;charset=utf-8'}))
  a.download = 'account-review.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href),1000)
}
window.addEventListener('pagehide', clear)
