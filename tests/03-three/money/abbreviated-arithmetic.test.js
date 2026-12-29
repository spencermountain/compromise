import test from 'tape'
import nlp from '../lib.js'

test('money arithmetic keeps currency symbols without applying magnitudes twice', t => {
  const cases = [
    ['$1k', 'add', 1, '$1001', 1001],
    ['£2.5M', 'subtract', 0.25, '£2499999.75', 2499999.75],
    ['€3bn', 'set', 20, '€20', 20],
    ['-$2b', 'add', 1, '-$1999999999', -1999999999],
    ['$5.00CAD', 'add', 1, '$6.00CAD', 6],
    ['¢50', 'add', 0.01, '¢51', 0.51],
  ]
  cases.forEach(([input, method, by, expected, value]) => {
    const result = nlp(input).money()[method](by)
    t.equal(result.text(), expected, input + ' ' + method)
    t.deepEqual(nlp(result.text()).money().get(), [value], input + ' parsed again')
  })
  t.end()
})
