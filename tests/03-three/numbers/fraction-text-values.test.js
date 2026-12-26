import test from 'tape'
import nlp from '../lib.js'

test('spelling out slash fractions keeps their numeric values', t => {
  const cases = [
    ['1/2 of them', 0.5],
    ['-1/2', -0.5],
    ['-3/4', -0.75],
    ['0/2', 0],
    ['3/4', 0.75],
    ['1/0', null],
  ]
  cases.forEach(([input, expected]) => {
    const numbers = nlp(input).numbers()
    t.deepEqual(numbers.toText().get(), [expected], input)
  })
  t.end()
})
