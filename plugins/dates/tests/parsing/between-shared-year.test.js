import test from 'tape'
import nlp from '../_lib.js'

const today = [2027, 0, 1]
const context = { today, timezone: 'UTC' }

test('[dates/parsing/between-shared-year] ', t => {
  const cases = [
    ['between March 1 and March 5, 2024', '2024-03-01', '2024-03-04'],
    ['between 1 March and 5 March 2024', '2024-03-01', '2024-03-04'],
    ['between March 1 and 5, 2024', '2024-03-01', '2024-03-04'],
    ['between March 1 and April 5, 2024', '2024-03-01', '2024-04-04'],
    ['between February 29 and March 2, 2024', '2024-02-29', '2024-03-01'],
    ['between December 30 and January 2, 2025', '2024-12-30', '2025-01-01'],
    ['between March 1, 2024 and March 5, 2024', '2024-03-01', '2024-03-04'],
    ['between March 5 and March 1, 2024', '2024-03-01', '2024-03-04'],
    ['between March 1 and March 5, 2028', '2028-03-01', '2028-03-04'],
  ]
  cases.forEach(([input, start, end]) => {
    const found = nlp(input).dates(context).get()
    t.equal(found.length, 1, input)
    t.equal(found[0]?.start, start + 'T00:00:00.000Z', input + ' start')
    t.equal(found[0]?.end, end + 'T23:59:59.999Z', input + ' end')
  })
  t.end()
})
