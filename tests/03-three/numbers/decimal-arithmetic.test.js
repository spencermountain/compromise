import test from 'tape'
import nlp from '../lib.js'
const here = '[three/numbers/decimal-arithmetic] '

test('adding to a decimal:', function (t) {
  const arr = [
    ['it costs 3.14 dollars', 'increment', undefined, 'it costs 4.14 dollars'],
    ['it weighs 2.2 kg', 'decrement', undefined, 'it weighs 1.2 kg'],
    ['up 1.1%', 'decrement', undefined, 'up 0.1%'],
    ['she ran 4.35 miles', 'add', 0.1, 'she ran 4.45 miles'],
    ['she ran 0.7 miles', 'subtract', 0.1, 'she ran 0.6 miles'],
    ['three point one four', 'increment', undefined, 'four point one four'],
    ['one point one', 'add', 0.1, 'one point two'],
    ['she ran 5 miles', 'add', 2, 'she ran 7 miles'],
    ['-0.3 degrees', 'add', 0.1, '-0.2 degrees'],
  ]
  arr.forEach(([str, method, n, want]) => {
    const doc = nlp(str)
    doc.numbers()[method](n)
    t.equal(doc.text(), want, here + str)
  })
  t.end()
})

test('decimal values stay exact:', function (t) {
  t.deepEqual(nlp('3.14 and 2.2').numbers().increment().get(), [4.14, 3.2], here + 'increment')
  t.end()
})
