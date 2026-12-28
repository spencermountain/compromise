import test from 'tape'
import nlp from '../_lib.js'
const here = '[dates/api/repeating-times] '

const utc = {
  today: '2026-12-16T12:00:00', // wednesday
  timezone: 'UTC',
}

const get = (text, context = utc) => {
  return nlp(text).dates({ ...context }).get()[0]
}

test(here + 'moves time-only repeats to a matching weekday', (t) => {
  const issue = get('Gym every Monday 7am to 9am')
  t.equal(issue.start, '2026-12-21T07:00:00.000Z', 'issue start moves to monday')
  t.equal(issue.end, '2026-12-21T09:00:00.000Z', 'issue end moves with start')
  t.deepEqual(issue.repeat.filter.weekDays, { monday: true }, 'keeps weekday filter')

  const nearest = get('every monday and wednesday at 5pm', {
    today: '2026-12-17T12:00:00', // thursday
    timezone: 'UTC',
  })
  t.equal(nearest.start, '2026-12-21T17:00:00.000Z', 'uses nearest selected weekday')

  const weekday = get('every weekday at 9am', {
    today: '2026-12-19T12:00:00', // saturday
    timezone: 'UTC',
  })
  t.equal(weekday.start, '2026-12-21T09:00:00.000Z', 'weekdays skip the weekend')

  const any = get('any wednesday at noon', {
    today: '2026-12-17T12:00:00', // thursday
    timezone: 'UTC',
  })
  t.equal(any.start, '2026-12-23T12:00:00.000Z', 'supports any weekday')
  t.end()
})

test(here + 'moves duration repeats to a matching weekday', (t) => {
  const hours = get('every monday at 5pm for 2 hours')
  t.equal(hours.start, '2026-12-21T17:00:00.000Z', 'numeric hours start moves')
  t.equal(hours.end, '2026-12-21T19:00:00.000Z', 'numeric hours end moves')

  const words = get('every monday from 7am for two hours')
  t.equal(words.start, '2026-12-21T07:00:00.000Z', 'word hours start moves')
  t.equal(words.end, '2026-12-21T09:00:00.000Z', 'word hours end moves')

  const minutes = get('Gym every monday at 7am for 90 minutes')
  t.equal(minutes.start, '2026-12-21T07:00:00.000Z', 'minutes start moves')
  t.equal(minutes.end, '2026-12-21T08:30:00.000Z', 'minutes end moves')

  const short = get('every monday at 7am for 45 min')
  t.equal(short.start, '2026-12-21T07:00:00.000Z', 'short minutes start moves')
  t.equal(short.end, '2026-12-21T07:45:00.000Z', 'short minutes end moves')

  const hrs = get('every monday at 7am for 2 hrs')
  t.equal(hrs.start, '2026-12-21T07:00:00.000Z', 'short hours start moves')
  t.end()
})

test(here + 'keeps same-day and overnight time behavior', (t) => {
  const passed = get('every wednesday at 7am')
  t.equal(passed.start, '2026-12-16T07:00:00.000Z', 'past time stays on matching today')

  const overnight = get('every monday 10pm to 2am')
  t.equal(overnight.start, '2026-12-21T22:00:00.000Z', 'overnight start moves')
  t.equal(overnight.end, '2026-12-22T02:00:00.000Z', 'overnight end keeps next-day offset')
  t.deepEqual(overnight.duration, { years: 0, months: 0, days: 0, hours: 4, minutes: 0 }, 'keeps duration')

  // the clocks change between today and the matching weekday
  const dst = get('every sunday 9am to 11am', {
    today: '2026-03-12T12:00:00', // thursday
    timezone: 'America/New_York',
  })
  t.equal(dst.start, '2026-03-15T09:00:00.000-04:00', 'DST start keeps wall time')
  t.equal(dst.end, '2026-03-15T11:00:00.000-04:00', 'DST end keeps wall time')

  const skipped = get('every monday 10pm to 2am', {
    today: '2027-03-13T12:00:00', // saturday, 2am is skipped tonight
    timezone: 'America/New_York',
  })
  t.equal(skipped.end, '2027-03-16T02:00:00.000-04:00', 'uses the hours of the matching day')

  const before = get('every monday before 5pm')
  t.equal(before.start, '2026-12-21T00:00:00.000Z', 'before starts on the same day')
  t.equal(before.end, '2026-12-21T17:00:00.000Z', 'before ends on the same day')
  t.end()
})

test(here + 'does not move stated dates or bounds', (t) => {
  const rows = [
    ['weekends in july', '2027-07-01T00:00:00.000Z'],
    ['every weekday until February', '2026-12-16T00:00:00.000Z'],
    ['every monday from june to august', '2027-06-01T00:00:00.000Z'],
    ['any wednesday this week', '2026-12-14T00:00:00.000Z'],
    ['every monday at 7am until february 1', '2026-12-16T07:00:00.000Z'],
    ['every monday from 7am until tomorrow', '2026-12-16T07:00:00.000Z'],
    ['every monday from now until 5pm', '2026-12-16T12:00:00.000Z'],
    ['every tuesday in 3 hours', '2026-12-16T15:00:00.000Z'],
    ['every monday at 7am starting january 5', '2027-01-05T07:00:00.000Z'],
    ['every monday at 5pm in january', '2027-01-01T17:00:00.000Z'],
    ['every monday tomorrow at 5pm', '2026-12-17T17:00:00.000Z'],
    ['every monday starting 2027-01-06T07:00:00Z', '2027-01-06T07:00:00.000Z'],
    ['every monday starting now', '2026-12-16T12:00:00.000Z'],
    ['every week at 5pm', '2026-12-16T17:00:00.000Z'],
  ]
  rows.forEach(([text, start]) => {
    t.equal(get(text).start, start, text)
  })
  t.end()
})

test(here + 'keeps repeats without parsed times unchanged', (t) => {
  t.equal(get('every monday').start, null, 'weekday without time stays null')
  t.equal(get('mondays at 7am').start, null, 'plural weekday time stays null')
  t.equal(get('tuesdays and thursdays at 5pm').start, null, 'plural weekday list stays null')
  t.end()
})
