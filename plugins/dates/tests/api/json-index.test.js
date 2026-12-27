import test from 'tape'
import nlp from '../_lib.js'

const here = '[dates/api/json-index] '
const context = { today: '2026-01-01', timezone: 'Etc/UTC' }
const txt = 'We met June 5 at 3pm for 2 hours. We meet July 6 at 4pm for 3 days.'

const cases = [
  ['dates', () => nlp(txt).dates(context)],
  ['times', () => nlp(txt).times()],
  ['durations', () => nlp(txt).durations()],
]

cases.forEach(([name, select]) => {
  test(here + name + ' numeric index', function (t) {
    const found = select()
    const all = found.json()
    t.equal(all.length, 2, here + name + ' all rows')
    ;[0, 1].forEach(i => {
      let json = []
      t.doesNotThrow(() => {
        json = found.json(i)
      }, here + `${name} json(${i}) does not throw`)
      t.deepEqual(json, [all[i]], here + `${name} json(${i}) is that match`)
    })
    let none = null
    t.doesNotThrow(() => {
      none = found.json(5)
    }, here + name + ' out of range does not throw')
    t.deepEqual(none, [], here + name + ' out of range is empty')
    t.end()
  })
})
