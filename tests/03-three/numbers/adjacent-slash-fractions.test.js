import test from 'tape'
import nlp from '../lib.js'

test('separate consecutive slash fractions in numbers()', t => {
  const cases = [
    ['1/2 3/4', [0.5, 0.75]],
    ['1/2, 3/4, 1/8', [0.5, 0.75, 0.125]],
    ['1 1/2', [1.5]],
    ['1 1/2, 2 3/4', [1.5, 2.75]],
    ['1/2 million. Then 1/2 3/4', [500000, 0.5, 0.75]],
  ]
  cases.forEach(([input, expected]) => {
    t.deepEqual(nlp(input).numbers().get(), expected, input)
  })
  t.end()
})
