import test from 'tape'
import nlp from '../_lib.js'
import checkDate from '../_date-fixture.js'
const here = '[dates/times/ranges] '

test(here + 'time ranges and dayparts — today=2026-09-10T10:00:00, timezone=Etc/UTC', t => {
  const context = { today: '2026-09-10T10:00:00', timezone: 'Etc/UTC' }
  const rows = [
    // 'time ranges and dayparts'
    ['today from 2pm to 4pm', '2026-09-10T14:00:00', '2026-09-10T16:00:00'],
    ['today between 2pm and 4pm', '2026-09-10T14:00:00', '2026-09-10T16:00:00'],
    ['tomorrow 9–11am', '2026-09-11T09:00:00', '2026-09-11T11:00:00'],
    ['tomorrow 2-4pm', '2026-09-11T14:00:00', '2026-09-11T16:00:00'],
    ['tomorrow from 11am to 1pm', '2026-09-11T11:00:00', '2026-09-11T13:00:00'],
    ['tomorrow from 09:30 to 17:45', '2026-09-11T09:30:00', '2026-09-11T17:45:00'],
    ['tonight from 11pm to 1am', '2026-09-10T23:00:00', '2026-09-11T01:00:00'],
    // unambiguous times must not flip am/pm (#1487)
    ['today 8pm to midnight', '2026-09-10T20:00:00', '2026-09-11T00:00:00'],
    ['today 22:00 to 23:00', '2026-09-10T22:00:00', '2026-09-10T23:00:00'],
    ['22:00 to 03:00', '2026-09-10T22:00:00', '2026-09-11T03:00:00'],
    ['22:00 to 03:00 january 5th', '2027-01-05T22:00:00', '2027-01-06T03:00:00'],
    ['tomorrow from 22:00 to 03:00', '2026-09-11T22:00:00', '2026-09-12T03:00:00'],
    ['12:00 to 01:00', '2026-09-10T12:00:00', '2026-09-10T13:00:00'],
    ['09:00 to 05:00', '2026-09-10T09:00:00', '2026-09-10T17:00:00'],
    ['today from 00:30 to 01:30', '2026-09-10T00:30:00', '2026-09-10T01:30:00'],
  ]
  rows.forEach(row => checkDate(t, nlp, context, row))
  t.end()
})

test(here + 'overnight time-ranges cross midnight', (t) => {
  const context = {
    today: '2026-07-11', //saturday
    timezone: 'America/New_York',
  }
  const getStart = (str, ctx = context) => {
    const res = nlp(str).dates(ctx).get()[0]
    return res ? res.start : null
  }
  const getEnd = (str, ctx = context) => {
    const res = nlp(str).dates(ctx).get()[0]
    return res ? res.end : null
  }
  t.equal(getStart('from 10pm to 2am'), '2026-07-11T22:00:00.000-04:00', '10pm-2am start')
  t.equal(getEnd('from 10pm to 2am'), '2026-07-12T02:00:00.000-04:00', '10pm-2am end')
  // explicit 'am' should not become pm
  t.equal(getStart('11pm to 2am january 5th'), '2027-01-05T23:00:00.000-05:00', 'explicit-am start')
  t.equal(getEnd('11pm to 2am january 5th'), '2027-01-06T02:00:00.000-05:00', 'explicit-am end')
  t.end()
})

test(here + 'hours before a month and day', t => {
  const context = { today: '2026-09-10T10:00:00', timezone: 'Etc/UTC' }
  const rows = [
    ['3-4 on march 2nd, 2025', '2025-03-02T15:00:00', '2025-03-02T16:00:00'],
    ['3 to 4 on march 2nd, 2025', '2025-03-02T15:00:00', '2025-03-02T16:00:00'],
    ['10am-3pm July 5 2025', '2025-07-05T10:00:00', '2025-07-05T15:00:00'],
    // the day is not an hour
    ['9-5 July 4', '2027-07-04T09:00:00', '2027-07-04T17:00:00'],
    ['9 to 5 on July 4, 2025', '2025-07-04T09:00:00', '2025-07-04T17:00:00'],
  ]
  rows.forEach(row => checkDate(t, nlp, context, row))
  t.end()
})
