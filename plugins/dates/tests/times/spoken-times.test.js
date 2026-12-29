import test from 'tape'
import nlp from '../_lib.js'
const here = '[dates/times/spoken-times] '

test(here + 'quarter-to times', (t) => {
  const context = {
    today: '2026-07-11', //saturday
    timezone: 'America/New_York',
  }
  const getStart = (str, ctx = context) => {
    const res = nlp(str).dates(ctx).get()[0]
    return res ? res.start : null
  }
  t.equal(getStart('quarter to five'), '2026-07-11T16:45:00.000-04:00', 'quarter to five')
  t.equal(getStart('at quarter to five'), '2026-07-11T16:45:00.000-04:00', 'at quarter to five')
  t.equal(getStart('at ten to 4'), '2026-07-11T15:50:00.000-04:00', 'at ten to 4')
  t.end()
})

test(here + 'times counted from noon and midnight', (t) => {
  const context = {
    today: '2026-07-11T09:00:00', //saturday
    timezone: 'America/New_York',
  }
  const tests = [
    ['half past noon', '12:30'],
    ['quarter past noon', '12:15'],
    ['quarter to noon', '11:45'],
    ['5 to noon', '11:55'],
    ['ten past midnight', '00:10'],
    ['quarter to midnight', '23:45'],
    ['half past midnight', '00:30'],
  ]
  tests.forEach(([str, time]) => {
    const res = nlp(str).dates(context).get()[0]
    t.equal(res && res.start, `2026-07-11T${time}:00.000-04:00`, str)
  })
  t.end()
})
