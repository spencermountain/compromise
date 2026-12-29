import test from 'tape'
import nlp from '../_lib.js'
const here = '[dates/times/half-past-ampm] '

test(here + 'past, after and to with am or pm', function (t) {
  const context = { today: '2026-12-16T10:00:00', timezone: 'UTC' }
  const arr = [
    ['quarter past 5pm', '2026-12-16T17:15'],
    ['quarter past 5 pm', '2026-12-16T17:15'],
    ['at half past 9am', '2026-12-16T09:30'],
    ['ten past 12am', '2026-12-16T00:10'],
    ['twenty after 12pm', '2026-12-16T12:20'],
    ['tomorrow at quarter to 5pm', '2026-12-17T16:45'],
    ['at five past 1am on friday', '2026-12-18T01:05'],
    ['at five past 1 pm on friday', '2026-12-18T13:05'],
    // still chosen for us, without am or pm
    ['at five past 1 on friday', '2026-12-18T13:05'],
    // still a range
    ['from ten to 6pm tomorrow', '2026-12-17T10:00'],
  ]
  arr.forEach(([str, want]) => {
    const start = nlp(str).dates(context).json()[0].dates.start || ''
    t.equal(start.slice(0, 16), want, here + str)
  })
  t.end()
})
