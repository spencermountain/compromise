import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/bare-point] '

test(here + 'a spoken decimal with no leading zero', t => {
  const cases = [
    ['point five', 0.5],
    ['point five percent', 0.5],
    ['it is point five degrees', 0.5],
    ['prices rose point two five percent', 0.25],
    ['it costs point seven five dollars', 0.75],
    ['a point five percent rise', 0.5],
    ['it grew by point zero five', 0.05],
    ['it is minus point five', -0.5],
    ['it is negative point zero five degrees', -0.05],
  ]
  cases.forEach(([str, want]) => {
    t.deepEqual(nlp(str).numbers().get(), [want], here + str)
  })
  t.end()
})

test(here + 'toText() can be read again', t => {
  const nums = [0.5, 0.05, 0.25, 0.125, -0.5, -0.05]
  nums.forEach(num => {
    const doc = nlp(`it fell by ${num} percent`)
    doc.numbers().toText()
    t.deepEqual(nlp(doc.text()).numbers().get(), [num], here + doc.text())
  })
  t.end()
})

test(here + "'point' as a noun is not a decimal", t => {
  const cases = [
    ['at this point five percent of people left', 5],
    ['at some point seven dollars went missing', 7],
    ['we walked to a point five miles away', 5],
    ['a turning point two days later', 2],
    ['see point three of the list', 3],
    ['Point five, we need more staff.', 5],
    ['she won a three point game', 3],
  ]
  cases.forEach(([str, want]) => {
    t.deepEqual(nlp(str).numbers().get(), [want], here + str)
  })
  t.end()
})
